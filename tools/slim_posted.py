"""게시 끝난 편의 큰 파일(문장 음성 mp3·커버 jpg)을 저장소 현재 파일에서 뺀다(2026-12-18 저장소 용량 정리).

- 대상: data/posts.json 에서 status '발행완료' 이고 posted_at 이 --days(기본 14)일보다 오래된 편.
  최근 2주 편은 주간 리포트 재렌더·14일 중복 점검 때문에 남긴다.
- 빼는 것: episodes/<id>/audio/*.mp3, episodes/<id>/out/cover.jpg. 대본·장면 코드·json·md(작고 기록용)는 그대로.
- git 기록에는 남으므로 다시 렌더해야 하면 되살릴 수 있다:
    git checkout <지우기 전 커밋> -- episodes/<id>/audio episodes/<id>/out/cover.jpg
- 현재 파일이 줄어 Actions checkout(기본 깊이 1)·새 clone 이 가벼워진다. .git 기록 크기는 줄지 않는다(기록 다시 쓰기는 안 함).

사용법:
  python3 tools/slim_posted.py            # 미리보기(무엇을 얼마나 빼는지)
  python3 tools/slim_posted.py --apply    # git rm 까지(커밋은 따로)
"""
import argparse
import datetime as dt
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def tracked(paths):
    if not paths:
        return []
    out = subprocess.run(["git", "ls-files", "--", *paths], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return [l for l in out.splitlines() if l]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=14)
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    now = dt.datetime.now(dt.timezone(dt.timedelta(hours=9)))
    posts = json.loads((ROOT / "data/posts.json").read_text(encoding="utf-8"))
    files, eps = [], []
    for p in posts:
        if p.get("status") != "발행완료" or not p.get("posted_at"):
            continue
        try:
            t = dt.datetime.strptime(p["posted_at"][:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=now.tzinfo)
        except ValueError:
            continue
        if (now - t).days < a.days:
            continue
        ep = f"episodes/{p['id']}"
        f = tracked([f"{ep}/audio/*.mp3", f"{ep}/out/cover.jpg"])
        if f:
            eps.append(p["id"])
            files += f
    size = sum((ROOT / f).stat().st_size for f in files if (ROOT / f).exists())
    print(f"대상 {len(eps)}편 · 파일 {len(files)}개 · {size / 1048576:.1f}MB (게시 {a.days}일 지난 편)")
    if a.apply and files:
        for i in range(0, len(files), 200):
            subprocess.run(["git", "rm", "-q", "--", *files[i:i + 200]], cwd=ROOT, check=True)
        print("git rm 완료 — 커밋하세요")


if __name__ == "__main__":
    main()
