#!/usr/bin/env python3
"""게시물 성과 수집 → data/insights.csv (작업지시서 9장).

발행완료 항목마다 게시 24시간·7일 뒤에 한 번씩 지표를 읽어 한 줄씩 추가한다.
사용법: python3 tools/ig_insights.py      (insights.yml 이 매일 23:00 KST 실행)
"""
import csv
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ig_publish as ig  # noqa: E402  (설정·토큰·대장 경로를 같이 쓴다)

CSV = ig.ROOT / "data" / "insights.csv"
FIELDS = ["id", "posted_at", "checked_at", "window", "views", "reach", "likes", "comments", "saves", "shares"]
WINDOWS = {"24h": timedelta(hours=24), "7d": timedelta(days=7)}
# 지표 이름은 API 버전마다 바뀔 수 있다. 안 되는 지표는 빼고 다시 시도한다.
METRICS = ["views", "reach", "likes", "comments", "saved", "shares"]


def fetch(media_id, tok):
    metrics = list(METRICS)
    while metrics:
        q = urllib.parse.urlencode({"metric": ",".join(metrics), "access_token": tok})
        try:
            with urllib.request.urlopen(f"{ig.API}/{media_id}/insights?{q}", timeout=60) as r:
                data = json.loads(r.read().decode())["data"]
            return {d["name"]: d["values"][0]["value"] for d in data}
        except urllib.error.HTTPError as ex:
            msg = ex.read().decode(errors="replace")
            bad = [m for m in metrics if m in msg]
            if ex.code != 400 or not bad:
                raise SystemExit(f"insights 오류 {ex.code} {media_id}: {msg}")
            print(f"  ! 지원 안 되는 지표 제외: {bad}")
            metrics = [m for m in metrics if m not in bad]
    return {}


def main():
    tok, _ = ig.env()
    rows = list(csv.DictReader(CSV.open(encoding="utf-8"))) if CSV.exists() and CSV.stat().st_size else []
    done = {(r["id"], r.get("window", "")) for r in rows}
    now = datetime.now().astimezone()
    added = 0
    for it in ig.items():
        if it.get("status") != ig.DONE or not it.get("media_id") or not it.get("posted_at"):
            continue
        posted = datetime.strptime(it["posted_at"], "%Y-%m-%dT%H:%M:%S%z")
        for name, delta in WINDOWS.items():
            if (it["id"], name) in done or now < posted + delta:
                continue
            m = fetch(it["media_id"], tok)
            rows.append({"id": it["id"], "posted_at": it["posted_at"], "checked_at": now.strftime("%Y-%m-%dT%H:%M:%S%z"), "window": name,
                         "views": m.get("views", ""), "reach": m.get("reach", ""), "likes": m.get("likes", ""),
                         "comments": m.get("comments", ""), "saves": m.get("saved", ""), "shares": m.get("shares", "")})
            added += 1
            print(f"{it['id']} {name}: {m}")
    with CSV.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)
    print(f"추가 {added}줄")


if __name__ == "__main__":
    main()
