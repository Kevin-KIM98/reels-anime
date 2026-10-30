#!/usr/bin/env python3
"""에피소드 제작 품질 수치 (code-anime-reels 스킬, 주간 리포트·육안 검수 보조).

사용법: python3 analyze_episode.py episodes/<id> [--json]
읽는 것: script.md, subtitles.json, audio/manifest.json, scenes/*.html, episode.json, caption.txt(있으면)
내는 것: 단어 수·초당 단어, 무음 합계, 반전(HOLD 가 있는 장면 다음 장면) 시점 %, 장면별 길이·배경 함수·scale·립싱크 사용,
        같은 배경 최장 연속, 처음 2.6초·끝 1.0초 글자 겹침 경고용 정보, 캡션 질문 여부.
"""
import json
import re
import sys
from pathlib import Path

SCALE_RE = re.compile(r"scale:\s*([0-9.]+)")
BG_RE = re.compile(r"W\.((?:room|field|night|sky|city|interior|street|forest|space|classroom|cafe|office|market|castle|lab)[0-9]*|[a-z]+Bg)\s*\(")
LIP_RE = re.compile(r"mouth:\s*W\.lip")
SVG_RE = re.compile(r"\.svg\(\{")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        sys.exit(__doc__)
    ep = Path(args[0])
    as_json = "--json" in sys.argv
    subs = json.loads((ep / "subtitles.json").read_text(encoding="utf-8"))
    man = json.loads((ep / "audio" / "manifest.json").read_text(encoding="utf-8"))
    files = man.get("files", man) if isinstance(man, dict) else man
    words = sum(len(c["en"].split()) for c in subs["cues"])
    audio = sum(float(f["seconds"]) for f in files)
    total = subs["total"] + 0.4  # render.py TAIL
    silence = total - audio
    script = (ep / "script.md").read_text(encoding="utf-8") if (ep / "script.md").exists() else ""
    holds = {}
    scene = None
    for line in script.splitlines():
        m = re.match(r"^## (S\d+)", line)
        if m:
            scene = m.group(1)
        elif line.startswith("HOLD:") and scene:
            holds[scene] = float(line[5:])
    scenes = []
    for sc in subs["scenes"]:
        html = (ep / "scenes" / f"{sc['id']}.html")
        src = html.read_text(encoding="utf-8") if html.exists() else ""
        scales = sorted({float(x) for x in SCALE_RE.findall(src)})
        bgs = sorted(set(BG_RE.findall(src)))
        n_svg, n_lip = len(SVG_RE.findall(src)), len(LIP_RE.findall(src))
        cues = [c for c in subs["cues"] if c["scene"] == sc["id"]]
        scenes.append({
            "id": sc["id"], "seconds": round(sc["end"] - sc["start"], 2), "words": sum(len(c["en"].split()) for c in cues),
            "hold": holds.get(sc["id"], 0.0), "bg": bgs, "scales": scales, "svg_calls": n_svg, "lip_calls": n_lip,
        })
    # 반전: HOLD 가 있는 장면(마지막 제외)의 다음 장면 시작
    twist = None
    ids = [s["id"] for s in scenes]
    for s in scenes[:-1]:
        if s["hold"] > 0:
            nxt = subs["scenes"][ids.index(s["id"]) + 1]
            twist = {"scene": nxt["id"], "at": nxt["start"], "pct": round(nxt["start"] / subs["total"] * 100)}
            break
    # 같은 배경 연속
    run, best = [], []
    for s in scenes:
        key = tuple(s["bg"])
        if run and run[-1][0] == key:
            run.append((key, s))
        else:
            run = [(key, s)]
        if sum(x[1]["seconds"] for x in run) > sum(x[1]["seconds"] for x in best):
            best = list(run)
    same_bg = {"bg": list(best[0][0]) if best else [], "scenes": [x[1]["id"] for x in best], "seconds": round(sum(x[1]["seconds"] for x in best), 2)}
    cap = (ep / "caption.txt").read_text(encoding="utf-8") if (ep / "caption.txt").exists() else ""
    meta = json.loads((ep / "episode.json").read_text(encoding="utf-8")) if (ep / "episode.json").exists() else {}
    out = {
        "episode": ep.name, "total_seconds": round(total, 2), "words": words, "words_per_second": round(words / total, 2),
        "silence_seconds": round(silence, 2), "lead": subs.get("lead", 0.0), "twist": twist, "longest_same_background": same_bg,
        "scales_used": sorted({v for s in scenes for v in s["scales"]}), "scenes": scenes,
        "scenes_without_lipsync": [s["id"] for s in scenes if s["words"] and s["svg_calls"] and not s["lip_calls"]],
        "has_next_banner": bool(meta.get("next")), "last_hold": scenes[-1]["hold"] if scenes else 0,
        "caption_has_question": "?" in cap,
        "flags": [],
    }
    f = out["flags"]
    if words > 75: f.append(f"단어 {words} > 75 (지침 2)")
    if silence < 4.0: f.append(f"무음 {silence:.1f}s < 4s (지침 2)")
    if same_bg["seconds"] > 6.0 and len(same_bg["scenes"]) > 2: f.append(f"같은 배경 {same_bg['scenes']} {same_bg['seconds']}s (지침 4)")
    if len(out["scales_used"]) > 3: f.append(f"scale 종류 {len(out['scales_used'])}개 {out['scales_used']} (지침 4: 1.2/1.6/2.4)")
    if out["lead"] <= 0: f.append("LEAD 없음 (지침 5)")
    if not out["has_next_banner"]: f.append("episode.json next 없음 (지침 5, 시즌 마지막 편이면 무시)")
    if out["last_hold"] < 1.0: f.append("마지막 HOLD < 1.0 (지침 5)")
    if out["scenes_without_lipsync"]: f.append(f"립싱크 없는 말하는 장면 {out['scenes_without_lipsync']}")
    if cap and not out["caption_has_question"]: f.append("캡션에 질문 없음 (지침 6)")
    if twist is None: f.append("반전 직전 HOLD 없음 (지침 1)")
    if as_json:
        print(json.dumps(out, ensure_ascii=False, indent=2))
    else:
        print(f"{out['episode']}: {total:.1f}s · {words}단어 ({out['words_per_second']}/s) · 무음 {silence:.1f}s · LEAD {out['lead']} · 반전 {twist}")
        print(f"같은 배경 최장: {same_bg} · scale {out['scales_used']}")
        for s in scenes:
            print(f"  {s['id']} {s['seconds']:>5}s {s['words']:>2}w hold {s['hold']} bg {s['bg']} scale {s['scales']} lip {s['lip_calls']}/{s['svg_calls']}")
        print("경고: " + ("; ".join(f) if f else "없음"))


if __name__ == "__main__":
    main()
