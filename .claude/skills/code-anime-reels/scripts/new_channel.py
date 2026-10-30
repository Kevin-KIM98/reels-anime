#!/usr/bin/env python3
"""새 코드 애니메이션 채널 저장소의 뼈대를 만든다 (code-anime-reels 스킬).

사용법: python3 new_channel.py <repo-dir> [--stage-host ig-stage.<proj>.pages.dev] [--fixed-tags "#a,#b,#c"] [--force]

복사: pipeline/, characters/world.js, .github/workflows/*.yml + actions/render-setup, tools/(ig_publish.py, ig_insights.py, ig_config.json, ig_queue/_log.md)
생성: config/channel.yaml(TODO), docs/season-1.md, docs/improvements.md, CLAUDE.md, data/posts.json, data/insights.csv,
      ideas/inbox.md, ideas/backlog.json, episodes/, site/, assets/fonts/(비어 있음 — Pretendard 넣기), .gitignore
이미 있는 파일은 --force 가 없으면 건너뛴다.
"""
import argparse
import json
import shutil
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
ASSETS, TEMPLATES = SKILL / "assets", SKILL / "references" / "templates"

GITIGNORE = """# code-anime-reels
tools/.ig_env
episodes/*/frames/
episodes/*/out/final.mp4
site/ig/*/
node_modules/
__pycache__/
.cache/
.DS_Store
"""
INSIGHTS_HEADER = "id,posted_at,checked_at,window,views,reach,likes,comments,saves,shares\n"


def put(dst: Path, content: str, force: bool, log):
    if dst.exists() and not force:
        log.append(f"skip  {dst}")
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(content, encoding="utf-8")
    log.append(f"write {dst}")


def copy(src: Path, dst: Path, force: bool, log):
    if dst.exists() and not force:
        log.append(f"skip  {dst}")
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    log.append(f"copy  {dst}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("repo")
    ap.add_argument("--stage-host", default="ig-stage.YOUR-PROJECT.pages.dev", help="site/ 를 공개하는 호스트(Cloudflare Pages 미리보기 등)")
    ap.add_argument("--fixed-tags", default="#TODO,#TODO,#TODO", help="고정 해시태그 3개, 쉼표 구분")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    repo = Path(a.repo).resolve()
    tags = [t.strip() for t in a.fixed_tags.split(",") if t.strip()]
    log = []

    for f in (ASSETS / "pipeline").iterdir():
        copy(f, repo / "pipeline" / f.name, a.force, log)
    copy(ASSETS / "characters" / "world.js", repo / "characters" / "world.js", a.force, log)
    (repo / "characters" / "sheets").mkdir(parents=True, exist_ok=True)
    for name in ("render.yml", "ig-post.yml", "insights.yml"):
        src = (ASSETS / "workflows" / name).read_text(encoding="utf-8").replace("__STAGE_HOST__", a.stage_host)
        put(repo / ".github" / "workflows" / name, src, a.force, log)
    copy(ASSETS / "workflows" / "actions" / "render-setup" / "action.yml", repo / ".github" / "actions" / "render-setup" / "action.yml", a.force, log)
    for name in ("ig_publish.py", "ig_insights.py"):
        copy(ASSETS / "tools" / name, repo / "tools" / name, a.force, log)
    cfg = (ASSETS / "tools" / "ig_config.json").read_text(encoding="utf-8").replace("__STAGE_HOST__", a.stage_host).replace("__FIXED_TAGS__", json.dumps(tags, ensure_ascii=False))
    put(repo / "tools" / "ig_config.json", cfg, a.force, log)
    put(repo / "tools" / "ig_queue" / "_log.md", "", a.force, log)

    put(repo / "config" / "channel.yaml", (TEMPLATES / "channel.yaml").read_text(encoding="utf-8"), a.force, log)
    put(repo / "docs" / "season-1.md", (TEMPLATES / "season.md").read_text(encoding="utf-8"), a.force, log)
    put(repo / "docs" / "improvements.md", (TEMPLATES / "improvements.md").read_text(encoding="utf-8"), a.force, log)
    put(repo / "CLAUDE.md", (TEMPLATES / "CLAUDE.md").read_text(encoding="utf-8"), a.force, log)
    put(repo / "data" / "posts.json", "[]\n", a.force, log)
    put(repo / "data" / "insights.csv", INSIGHTS_HEADER, a.force, log)
    put(repo / "ideas" / "inbox.md", (TEMPLATES / "inbox.md").read_text(encoding="utf-8"), a.force, log)
    put(repo / "ideas" / "backlog.json", "[]\n", a.force, log)
    put(repo / ".gitignore", GITIGNORE, a.force, log)
    for d in ("episodes", "site", "assets/fonts", "assets/music", "docs/reports"):
        (repo / d).mkdir(parents=True, exist_ok=True)
        put(repo / d / ".gitkeep", "", False, log)

    print("\n".join(log))
    print(f"\n다음: assets/fonts/ 에 Pretendard-Bold.otf·Pretendard-ExtraBold.otf 넣기, config/channel.yaml 의 TODO 채우기, "
          f"characters/<main>.js + 시트 승인, docs/season-1.md 작성·승인, kokoro-narration setup, instagram-graph-publish 연결.")


if __name__ == "__main__":
    sys.exit(main())
