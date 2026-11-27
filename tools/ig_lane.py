#!/usr/bin/env python3
"""게시 레인(시간대)별 자동 선택 — 여러 시리즈·하루 2편(2026-11-01 영주 결정).

  python3 tools/ig_lane.py due                 지금 게시해야 할 편 id 를 레인마다 1줄씩 출력(슬롯 이른 순, 없으면 빈 출력)
                                               — 예약·자동 실행은 이것만 쓴다(2026-11-03)
  python3 tools/ig_lane.py pick <lane>         그 레인에서 게시할 1편 id(이번 슬롯에 이미 게시했으면 빈 출력, 시간 창 무시)
  python3 tools/ig_lane.py lane-now            (예전 호환) 지금 시각의 레인: 09~17시 noon, 그 밖 night
  python3 tools/ig_lane.py status              레인별 슬롯·게시 여부·대기 편 요약(점검용)
  python3 tools/ig_lane.py today               오늘(KST) 제작·게시하는 레인 이름(번갈아 운영 때 1개, 아니면 모든 레인을 줄마다)

슬롯 기준(2026-11-03): GitHub 예약 실행이 8~9시간씩 늦게 돌아(12:30 noon 실행이 20:15 에 도착) '지금 시각'으로
레인을 정하면 noon 실행이 night 로 잘못 판단돼 단편이 11/2·11/3 이틀 게시되지 않았다. 그래서 실행 시각이 아니라
레인마다 '가장 최근 슬롯'(config/series.json lanes.time_kst)을 보고 판단한다.
  - 레인이 due = 가장 최근 슬롯이 지난 지 WINDOW_H 시간 이내 + 그 슬롯(슬롯 - EARLY_H 부터) 이후 그 레인 게시 없음
                 + 그 레인 '승인' 편 있음.
  - 시간 창을 넘긴 슬롯은 건너뛴다(예: 새벽 3시에 단편을 올리지 않는다, #48). 다음 슬롯에 그대로 올라간다.
  - 같은 레인 '승인' 중 가장 오래된(approved_at) 1편. 대장 항목에 "queue_first": true 면 그 편이 먼저.
번갈아 운영(2026-11-27 영주 결정: 하루 1편, 연재·단편 하루씩 번갈아): config/series.json 의 "rotation"
{"start": "YYYY-MM-DD", "order": ["noon", "night"]} 이 있으면 날짜(KST)마다 order[(날짜 - start) % len] 레인만 슬롯이 있다.
그 레인의 '가장 최근 슬롯'은 그 레인 차례인 날의 슬롯만 센다(다른 레인 날에는 게시하지 않는다).
레인은 episodes/<id>/episode.json 의 series → config/series.json 의 lane. 시리즈가 없거나 모르면 default 시리즈의 레인.
"""
import datetime, json, os, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SC = json.loads((ROOT / "config/series.json").read_text(encoding="utf-8"))
KST = datetime.timezone(datetime.timedelta(hours=9))
WINDOW_H = 12   # 슬롯 뒤 이 시간 안에서만 늦은 게시를 허용(12:30 → 00:30, 21:00 → 09:00)
EARLY_H = 3     # 슬롯보다 이만큼 일찍 게시한 것(수동 실행 등)도 그 슬롯 게시로 친다


def lane_of(pid):
    m = ROOT / "episodes" / pid / "episode.json"
    s = json.loads(m.read_text(encoding="utf-8")).get("series") if m.exists() else None
    return SC["series"].get(s or SC["default"], SC["series"][SC["default"]])["lane"]


def when(s):
    for f in ("%Y-%m-%dT%H:%M:%S%z", "%Y-%m-%dT%H:%M%z"):
        try:
            return datetime.datetime.strptime(str(s), f)
        except Exception:
            pass
    return None


def now_kst():
    o = os.environ.get("IG_LANE_NOW")   # 시험용: 2026-11-03T20:15+09:00
    return when(o).astimezone(KST) if o else datetime.datetime.now(KST)


def lane_on(day):
    """그 날짜(KST date)에 슬롯이 있는 레인 목록. rotation 이 없으면 모든 레인."""
    r = SC.get("rotation")
    if not r:
        return list(SC["lanes"])
    start = datetime.date.fromisoformat(r["start"])
    order = r["order"]
    return [order[(day - start).days % len(order)]]


def last_slot(lane, now):
    h, m = map(int, SC["lanes"][lane]["time_kst"].split(":"))
    s = now.replace(hour=h, minute=m, second=0, microsecond=0)
    if s > now:
        s -= datetime.timedelta(days=1)
    for _ in range(14):          # 그 레인 차례인 가장 최근 날의 슬롯
        if lane in lane_on(s.date()):
            return s
        s -= datetime.timedelta(days=1)
    return s


def ledger():
    return json.loads((ROOT / "data/posts.json").read_text(encoding="utf-8"))


def posted_since(xs, lane, t):
    for x in xs:
        d = when(x.get("posted_at", ""))
        if d and d >= t and lane_of(x.get("id", "")) == lane:
            return x["id"]
    return ""


def oldest_approved(xs, lane):
    ok = sorted((x for x in xs if x.get("status") == "승인" and lane_of(x.get("id", "")) == lane),
                key=lambda x: (not x.get("queue_first"), x.get("approved_at", "")))
    return ok[0]["id"] if ok else ""


def lane_state(xs, lane, now):
    slot = last_slot(lane, now)
    done = posted_since(xs, lane, slot - datetime.timedelta(hours=EARLY_H))
    late = (now - slot).total_seconds() / 3600
    return slot, done, late, oldest_approved(xs, lane)


def pick(lane, now=None):
    now = now or now_kst()
    slot, done, _, nxt = lane_state(ledger(), lane, now)
    if done:
        print(f"레인 {lane}: {slot:%m-%d %H:%M} 슬롯은 이미 게시함 — {done}", file=sys.stderr)
        return ""
    return nxt


def due(now=None):
    now = now or now_kst()
    xs, out = ledger(), []
    for lane in sorted(SC["lanes"], key=lambda l: last_slot(l, now)):
        slot, done, late, nxt = lane_state(xs, lane, now)
        why = ("이미 게시 " + done) if done else (f"슬롯 {late:.1f}시간 지남(창 {WINDOW_H}h 밖)" if late > WINDOW_H
                                                  else ("승인 편 없음" if not nxt else "게시 → " + nxt))
        print(f"레인 {lane}: 슬롯 {slot:%m-%d %H:%M} · {why}", file=sys.stderr)
        if not done and late <= WINDOW_H and nxt:
            out.append(nxt)
    return out


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "lane-now":
        h = now_kst().hour
        print("noon" if 9 <= h < 17 else "night")
    elif cmd == "pick" and len(sys.argv) > 2:
        print(pick(sys.argv[2]))
    elif cmd == "due":
        print("\n".join(due()))
    elif cmd == "status":
        due()
    elif cmd == "today":
        print("\n".join(lane_on(now_kst().date())))
    else:
        sys.exit(__doc__)
