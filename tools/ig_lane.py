#!/usr/bin/env python3
"""게시 레인(시간대)별 자동 선택 — 여러 시리즈·하루 2편(2026-11-01 영주 결정).

  python3 tools/ig_lane.py lane-now            지금 시각(KST)의 레인: 09~17시 noon, 그 밖(밤·새벽) night
                                               (2026-11-02: GitHub 예약이 5시간 넘게 밀려 21:00 실행이 02:45 에 돌자 noon 으로 잘못 판단해 단편을 새벽에 올림 → 새벽은 night)
  python3 tools/ig_lane.py pick <lane>         그 레인에서 게시할 1편 id 를 출력(없으면 빈 출력)
                                               - 같은 레인에서 최근 16시간 안에 게시했으면 빈 출력(레인당 하루 1편)
                                               - '승인' 중 그 레인 시리즈의 가장 오래된(approved_at) 1편
                                                 (대장 항목에 "queue_first": true 가 있으면 그 편이 먼저, 영주가 순서를 바꿀 때 2026-11-01)
레인은 episodes/<id>/episode.json 의 series → config/series.json 의 lane. 시리즈가 없거나 모르면 default 시리즈의 레인.
"""
import datetime, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SC = json.loads((ROOT / "config/series.json").read_text(encoding="utf-8"))
KST = datetime.timezone(datetime.timedelta(hours=9))


def lane_of(pid):
    m = ROOT / "episodes" / pid / "episode.json"
    s = json.loads(m.read_text(encoding="utf-8")).get("series") if m.exists() else None
    return SC["series"].get(s or SC["default"], SC["series"][SC["default"]])["lane"]


def when(s):
    try:
        return datetime.datetime.strptime(str(s), "%Y-%m-%dT%H:%M:%S%z")
    except Exception:
        return None


def pick(lane):
    xs = json.loads((ROOT / "data/posts.json").read_text(encoding="utf-8"))
    now = datetime.datetime.now(datetime.timezone.utc)
    for x in xs:
        d = when(x.get("posted_at", ""))
        if d and (now - d).total_seconds() < 16 * 3600 and lane_of(x.get("id", "")) == lane:
            print(f"레인 {lane}: 최근 16시간 안에 게시함 — {x['id']}", file=sys.stderr)
            return ""
    ok = sorted((x for x in xs if x.get("status") == "승인" and lane_of(x.get("id", "")) == lane), key=lambda x: (not x.get("queue_first"), x.get("approved_at", "")))
    return ok[0]["id"] if ok else ""


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "lane-now":
        h = datetime.datetime.now(KST).hour
        print("noon" if 9 <= h < 17 else "night")
    elif cmd == "pick" and len(sys.argv) > 2:
        print(pick(sys.argv[2]))
    else:
        sys.exit(__doc__)
