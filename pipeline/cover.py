"""시리즈 커버(out/cover.jpg) — 2026-11-01 영주 승인. 6화부터 게시 때 cover_url 로 함께 올린다.

프로필 격자가 몇 화인지 알아볼 수 있도록 모든 편이 같은 틀을 쓴다:
  맨 위 `SEASON N · <시리즈 label>`(단편은 `POCKET SHORTS · <label>`, 금색) → 노란 `EP.N`(단편 `No.N`) 알약 → 영어 제목(흰 글자, 최대 2줄) + 둥근 테두리.
테두리 색은 config/series.json 의 cover_color(2026-11-01 영주 승인: 연재 노랑, Cozy Critters 분홍·Wuxia Tales 빨강·Tiny Fables 초록 — 프로필 격자에서 시리즈 구분).
인스타 프로필 격자는 세로 영상의 가운데 3:4(1080x1440, y 240~1680)만 보이므로 글자와 테두리는 모두 그 안에 둔다.

장면 고르기: episode.json 에 "cover_at"(초)이 있으면 그 프레임, 없으면 후보 시각 중
  '글자 자리(위쪽)는 한산하고 가운데(캐릭터 자리)는 그림이 많은' 프레임을 자동으로 고른다.

사용법(단독): python3 pipeline/cover.py episodes/<id> frame1.jpg [frame2.jpg ...]  → out/cover.jpg
render.py 가 후보 프레임을 뽑아 make() 를 부른다.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "assets/fonts/Pretendard-ExtraBold.otf"
NAVY, GOLD, WHITE = (34, 34, 59), (255, 209, 102), (255, 255, 255)
SERIES_CFG = ROOT / "config/series.json"


def series_of(meta):
    """episode.json → config/series.json 의 시리즈(없으면 default). 여러 장르 채널(2026-11-01)."""
    try:
        cfg = json.loads(SERIES_CFG.read_text(encoding="utf-8"))
        return cfg["series"][meta.get("series") or cfg["default"]]
    except Exception:
        return {"label": "THE REBORN KID ARCHMAGE", "kind": "serial"}
TOP, BOT = 240, 1680          # 프로필 격자(3:4)에 보이는 세로 범위
TEXT_ZONE = (120, TOP + 30, 960, TOP + 440)    # 시즌 줄·EP 알약·제목 자리
SUBJECT_ZONE = (140, TOP + 460, 940, BOT - 120)  # 캐릭터가 있으면 좋은 자리
CANDIDATES = [2.2, 3.0, 4.0, 5.0, 6.0, 1.2]
SEASON_MAXW = 640   # 2026-11-01: 1~5화 격자에서 시즌 줄 끝이 ▶ 아이콘에 가려짐 → 폭 제한


def _detail(im, box):
    edges = im.crop(box).convert("L").filter(ImageFilter.FIND_EDGES)
    return ImageStat.Stat(edges).mean[0]


def score(path):
    """높을수록 커버에 알맞다: 가운데 그림이 많고(캐릭터) 위쪽 글자 자리가 한산할수록."""
    im = Image.open(path)
    return _detail(im, SUBJECT_ZONE) - 1.5 * _detail(im, TEXT_ZONE)


def _w(d, s, f):
    return d.textbbox((0, 0), s, font=f)[2]


def _wrap(d, s, f, maxw):
    if _w(d, s, f) <= maxw:
        return [s]
    ws = s.split()
    if len(ws) < 2:
        return [s]
    k = min(range(1, len(ws)), key=lambda i: abs(_w(d, " ".join(ws[:i]), f) - _w(d, " ".join(ws[i:]), f)))
    return [" ".join(ws[:k]), " ".join(ws[k:])]


def compose(frame, meta, out):
    im = Image.open(frame).convert("RGBA").resize((1080, 1920))
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(TOP, TOP + 540):   # 위쪽을 어둡게(글자 대비)
        a = int(170 * (1 - (y - TOP) / 540) ** 1.3)
        d.line([(0, y), (1080, y)], fill=(20, 20, 40, a))
    im = Image.alpha_composite(im, ov)
    d = ImageDraw.Draw(im)
    f_ep, f_t = (ImageFont.truetype(str(FONT), n) for n in (120, 68))
    # 시즌 줄: 프로필 격자 오른쪽 위의 릴스 ▶ 아이콘(격자 칸 x 약 82% 이후)에 가리지 않게 폭 640px 이하(가운데 x 220~860)
    sr = series_of(meta)
    anth = sr.get("kind") == "anthology"
    season = f"POCKET SHORTS  ·  {sr['label']}" if anth else f"SEASON {meta.get('season', 1)}  ·  {sr['label']}"
    size = 40
    while size > 26 and _w(d, season, ImageFont.truetype(str(FONT), size)) > SEASON_MAXW:
        size -= 1
    d.text((540, TOP + 74), season, font=ImageFont.truetype(str(FONT), size), fill=GOLD, anchor="mm", stroke_width=6, stroke_fill=NAVY)
    ep = f"No.{meta['number']}" if anth else f"EP.{meta['number']}"
    w = _w(d, ep, f_ep)
    x0 = (1080 - w) // 2 - 44
    d.rounded_rectangle([x0, TOP + 118, x0 + w + 88, TOP + 268], radius=75, fill=GOLD, outline=NAVY, width=8)
    d.text((540, TOP + 194), ep, font=f_ep, fill=NAVY, anchor="mm")
    for i, line in enumerate(_wrap(d, meta["title"], f_t, 900)[:2]):
        d.text((540, TOP + 343 + i * 84), line, font=f_t, fill=WHITE, anchor="mm", stroke_width=10, stroke_fill=NAVY)
    border = sr.get("cover_color", "#FFD166").lstrip("#")
    d.rounded_rectangle([20, TOP + 20, 1060, BOT - 20], radius=36, outline=tuple(int(border[i:i + 2], 16) for i in (0, 2, 4)), width=14)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.convert("RGB").save(out, quality=84, optimize=True, progressive=True)


def make(ep, frames, out=None):
    """frames: [(t, path)] 후보. episode.json 이 없으면 첫 프레임을 그대로 커버로 쓴다(시리즈 틀 없이)."""
    ep = Path(ep)
    out = Path(out or ep / "out/cover.jpg")
    mpath = ep / "episode.json"
    best_t, best = max(frames, key=lambda tf: score(tf[1])) if len(frames) > 1 else frames[0]
    if not mpath.exists():
        Image.open(best).convert("RGB").save(out, quality=84, optimize=True, progressive=True)
        return best_t
    compose(best, json.loads(mpath.read_text(encoding="utf-8")), out)
    return best_t


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    t = make(sys.argv[1], [(i, p) for i, p in enumerate(sys.argv[2:])])
    print(f"{Path(sys.argv[1]) / 'out/cover.jpg'} (frame #{t})")
