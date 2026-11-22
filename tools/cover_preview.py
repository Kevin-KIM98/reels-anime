"""커버 미리보기(2026-47 주간 리포트, 지침 5 보강): 영상을 다시 렌더하지 않고 지정한 시각의 장면 프레임(자막 없음)으로
시리즈 커버를 만들어 본다. 제목이 얼굴을 가리면 다른 시각을 골라 episode.json 의 cover_at 에 적는다.

사용법: python3 tools/cover_preview.py episodes/<id> <초> [--write]
  기본: frames/cover-preview-<초>.jpg 로 저장(커밋하지 않는 frames/ 폴더).
  --write: out/cover.jpg 를 그 프레임으로 다시 만든다(최종 렌더 뒤 커버만 고칠 때, episode.json cover_at 도 같은 값으로 맞출 것).
"""
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipeline"))
import cover  # noqa: E402
import render  # noqa: E402


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    ep = Path(sys.argv[1]).resolve()
    t = float(sys.argv[2])
    write = "--write" in sys.argv[3:]
    httpd = render.serve()
    try:
        url = f"http://127.0.0.1:{httpd.server_port}/pipeline/host.html?ep={ep.name}"
        with tempfile.TemporaryDirectory() as tmp:
            still = Path(tmp) / "still.jpg"
            subprocess.run(["node", str(ROOT / "pipeline/frames.js"), url, "still", str(t), str(still), "0", "0"], check=True)
            if write:
                out = ep / "out" / "cover.jpg"
                out.parent.mkdir(exist_ok=True)
            else:
                (ep / "frames").mkdir(exist_ok=True)
                out = ep / "frames" / f"cover-preview-{t:05.2f}.jpg"
            cover.make(ep, [(t, still)], out)
            print(out)
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
