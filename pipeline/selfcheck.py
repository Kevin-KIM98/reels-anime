"""제작 후 자체 점검 → episodes/<id>/selfcheck.json + frames/selfcheck-grid.png (2026-10-31 영주 결정: 승인 절차 없이 자동 게시).

사용법: python3 pipeline/selfcheck.py episodes/<id>
       python3 pipeline/selfcheck.py episodes/<id> --script   ← 대본 단계(음성 만들기 전) 점검만: VO 12단어·KO 16자 2줄·영어 줄 폭 880px·단어 수·예상 길이
                                                               (2026-49 주간 리포트, 지침 2: 줄 길이 FAIL 로 음성을 다시 만드는 일을 없앤다)
전제: render.py 와 qa.py 를 먼저 돌렸다(out/final.mp4, qa.json).

1) 자동 항목(실패 = 게시 금지): qa.json 통과, VO 12단어 이하, KO 한 줄 16자·2줄 이하, 캡션(영어 훅·한국어·질문 줄), 해시태그 ≤ 5,
   episode.json(연재 season·number·title / 단편 series·number·title), 대장 항목·주제 해시태그 2개, 영상 파일 미커밋
2) 품질 경고(지침 위반 가능 — 고치거나 qa.json manual 에 이유를 적는다): 단어 수 > 75, 무음 < 4초, LEAD 없음, 마지막 HOLD < 1.0,
   next 없음, 반전 직전 HOLD 없음, scale 종류 > 3, 립싱크 없는 말하는 장면, 캡션 질문 없음, 블룸 없는 장면(11-07 이후 편)
3) 육안 점검용 격자: 첫 0.2·1.0초, 장면별 가운데, 반전 직전·직후, 마지막 0.5초 프레임을 시각과 함께 한 장으로.
   Claude 는 이 PNG 를 직접 열어 CLAUDE.md '자체 점검 체크리스트'를 확인하고 qa.json manual 에 기록한다.
종료 코드 0 = 자동 항목 통과(경고는 있을 수 있음), 1 = 자동 항목 실패(게시 금지).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "assets/fonts/Pretendard-Bold.otf"
BG_RE = re.compile(r"W\.defs2\(\)\s*\+?\s*;?\s*(?:s \+= )?W\.([a-zA-Z0-9]+)\(")   # 장면 첫 배경 함수(지침 4)
EDGE_RE = re.compile(r"\b(Adam|Lina|Mochi|Oren|Cedric|Yun|Gu|Tofu|Bean|Clover|Moss|Nutmeg)\.svg\(\{[^}]*?\bx: (\d+(?:\.\d+)?)\b[^}]*?\bscale: (\d+(?:\.\d+)?)")
SCALE_RE = re.compile(r"scale:\s*([0-9.]+)")
LIP_RE = re.compile(r"mouth:\s*W\.lip")
SVG_RE = re.compile(r"\.svg\(\{")
BG3_RE = re.compile(r"//\s*BG:\s*([A-Za-z0-9_-]+)")   # 3D 장면(2026-11-25~): 배경(장소)은 맨 위 주석 `// BG: 이름` 으로 적는다(지침 4)


def script_info(path):
    vo, ko, holds, lead, scene = [], [], {}, 0.0, None
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^## (S\d+)", line)
        if m:
            scene = m.group(1)
        elif line.startswith("LEAD:") and scene is None:
            lead = float(line[5:])
        elif line.startswith("VO:"):
            vo.append((scene, line[3:].strip()))
        elif line.startswith("KO:"):
            ko.append((scene, [x.strip() for x in line[3:].split(" / ")]))
        elif line.startswith("HOLD:") and scene:
            holds[scene] = float(line[5:])
    return vo, ko, holds, lead


def main(ep):
    eid = ep.name
    auto, warn = [], []

    def a(name, ok, detail):
        auto.append({"check": name, "pass": bool(ok), "detail": detail})

    qa = json.loads((ep / "qa.json").read_text(encoding="utf-8")) if (ep / "qa.json").exists() else {"pass": False, "checks": []}
    failed = [c["check"] for c in qa.get("checks", []) if not c["pass"]]
    a("qa_py", qa.get("pass"), "qa.py 통과" if qa.get("pass") else f"실패: {failed or 'qa.json 없음'}")

    vo, ko, holds, lead = script_info(ep / "script.md")
    long_vo = [f"{s}: {len(t.split())}w" for s, t in vo if len(t.split()) > 12]
    a("vo_12_words", not long_vo, "; ".join(long_vo) or f"{len(vo)}문장 모두 12단어 이하")
    bad_ko = [f"{s}: {ln!r}" for s, ls in ko for ln in ls if len(ln) > 16] + [f"{s}: {len(ls)}줄" for s, ls in ko if len(ls) > 2]
    a("ko_lines", not bad_ko, "; ".join(bad_ko) or "한 줄 16자·2줄 이하")
    # 영어 자막 줄 폭(2026-11-01): 자막 가운데 x 470, 36px → 폭 880px 넘으면 왼쪽이 잘리거나 오른쪽 안전 영역(x>918)에 걸린다
    try:
        from PIL import ImageFont
        fnt = ImageFont.truetype(str(FONT), 36)
        width = lambda txt: fnt.getlength(txt)
    except Exception:
        width = lambda txt: len(txt) * 17.5
    wide = [f"{s}: {width(t):.0f}px" for s, t in vo if width(t) > 880]
    a("en_line_width", not wide, "; ".join(wide) or "영어 자막 줄 모두 880px 이하")

    cap_path = ep / "caption.txt"
    cap = cap_path.read_text(encoding="utf-8").strip() if cap_path.exists() else ""
    lines = [ln for ln in cap.splitlines() if ln.strip()]
    tags = re.findall(r"#\S+", cap)
    body = [ln for ln in lines if not ln.startswith("#")]
    a("caption_lines", len(body) >= 2 and re.search(r"[A-Za-z]", body[0] if body else "") and re.search(r"[가-힣]", body[1] if len(body) > 1 else ""),
      f"본문 {len(body)}줄(영어 훅 + 한국어)" if body else "caption.txt 없음")
    a("hashtags_max5", 0 < len(tags) <= 5, f"{len(tags)}개 {tags}")

    meta = json.loads((ep / "episode.json").read_text(encoding="utf-8")) if (ep / "episode.json").exists() else {}
    # 여러 시리즈(2026-11-01): 연재(serial)는 season·number·title, 단편(anthology)은 series·number·title
    try:
        scfg = json.loads((ROOT / "config/series.json").read_text(encoding="utf-8"))
        sr = scfg["series"].get(meta.get("series") or scfg["default"])
    except Exception:
        sr = {"kind": "serial", "status": "active"}
    anth = bool(sr) and sr.get("kind") == "anthology"
    need = ("series", "number", "title") if anth else ("season", "number", "title")
    a("episode_json", sr is not None and all(k in meta for k in need), json.dumps(meta, ensure_ascii=False) + ("" if sr else " — config/series.json 에 없는 series"))

    posts = json.loads((ROOT / "data/posts.json").read_text(encoding="utf-8"))
    entry = next((x for x in posts if x.get("id") == eid), None)
    topic = re.findall(r"#\S+", entry.get("hashtags", "")) if entry else []
    a("ledger_entry", entry is not None and entry.get("caption") and len(topic) == 2 and entry.get("kind") == "reel",
      f"status={entry.get('status')} 주제태그={topic}" if entry else "posts.json 에 항목 없음")

    # 시리즈 커버(2026-11-01 영주 승인): 게시 때 cover_url 로 올라가므로 out/cover.jpg 가 1080x1920 이어야 한다
    cov = ep / "out/cover.jpg"
    try:
        from PIL import Image
        csz = Image.open(cov).size if cov.exists() else None
    except Exception:
        csz = None
    a("series_cover", csz == (1080, 1920), f"out/cover.jpg {csz}" if csz else "out/cover.jpg 없음(render.py 가 만든다)")

    # 교훈 카드(2026-11-01 영주 승인): 단편은 episode.json "lesson" 필수, 카드 안 2줄(한 줄 30자 안팎) 이내
    if anth:
        les = meta.get("lesson", "")
        words, lines_, cur = les.split(), [], ""
        for w in words:
            if cur and len(cur + " " + w) > 30: lines_.append(cur); cur = w
            else: cur = (cur + " " + w).strip()
        if cur: lines_.append(cur)
        a("lesson_card", bool(les) and len(lines_) <= 2, f"{len(lines_)}줄: {les!r}" if les else "episode.json 에 lesson 없음(단편은 교훈 카드 필수)")

    tracked = subprocess.run(["git", "ls-files", str(ep.relative_to(ROOT))], cwd=ROOT, capture_output=True, text=True).stdout
    a("no_video_committed", ".mp4" not in tracked, "mp4 미커밋" if ".mp4" not in tracked else "mp4 가 저장소에 있음")

    # ---- 품질 경고 ----
    subs = json.loads((ep / "subtitles.json").read_text(encoding="utf-8"))
    man = json.loads((ep / "audio/manifest.json").read_text(encoding="utf-8"))
    words = sum(len(t.split()) for _, t in vo)
    audio = sum(float(f["seconds"]) for f in man.get("files", man))
    total = subs["total"] + 0.4
    silence = total - audio
    scenes = subs["scenes"]
    ids = [s["id"] for s in scenes]
    twist = next((scenes[ids.index(s) + 1] for s in ids[:-1] if holds.get(s, 0) >= 0.5), None)   # 반전 직전 정지는 0.5초 이상(짧은 쉼표용 HOLD 와 구별)
    scales, mute, nobloom, bgs, edge = set(), [], [], [], []
    for sc in scenes:
        src = (ep / "scenes" / f"{sc['id']}.html").read_text(encoding="utf-8")
        is3d = "three.min.js" in src   # 3D(three.js) 장면: code-anime-reels 3D 스킬
        # 배경 이름: `// BG: 이름` 주석이 있으면 그것(3D 필수, SVG 도 공용 배경 도우미를 쓸 때 장면별 자리 이름을 적는다 — 2026-48 주간 리포트).
        # SVG 에 주석이 없으면 window.seek 본문의 첫 배경 함수(머리의 도우미 정의 줄을 배경으로 잘못 읽던 오탐, Cozy No.9 S01~).
        m = BG3_RE.search(src)
        if not m and not is3d:
            seek_src = src[src.find("window.seek"):] if "window.seek" in src else src
            m = BG_RE.search(seek_src)
        bgs.append(m.group(1) if m else "?")
        scales |= {float(x) for x in SCALE_RE.findall(src)}
        for who, x, sc_ in EDGE_RE.findall(src):   # 오른쪽 15% 안전 영역: 발 위치 x 가 918 − 80·scale 을 넘으면 얼굴이 걸칠 수 있다(2026-46 주간 리포트)
            if float(x) > 918 - 80 * float(sc_):
                edge.append(f"{sc['id']} {who} x{x}@{sc_}")
        if not (("UnrealBloomPass" in src or "W3.stage(" in src) if is3d else "W.bloom(" in src):   # 3D: W3.stage 가 블룸을 넣는다
            nobloom.append(sc["id"])
        speaks = any(c["scene"] == sc["id"] for c in subs["cues"])
        common = (ep / "scenes" / "common.js").read_text(encoding="utf-8") if (ep / "scenes" / "common.js").exists() else ""
        via_common = "EP.mouth(" in src and "CTX.mouth" in common   # 2026-51 주간 리포트: common.js 도우미가 CTX.mouth 를 읽으면 립싱크로 본다(20261220-suspect-list 오탐 WARN 으로 재렌더)
        if is3d and ".setMouth(" in src and "CTX.mouth" not in src and not via_common and speaks:   # 3D 립싱크: window.CTX.mouth 로 입 메시를 고른다
            mute.append(sc["id"])
        elif not is3d and SVG_RE.search(src) and not LIP_RE.search(src) and speaks:
            mute.append(sc["id"])
    if words > 75: warn.append(f"단어 {words} > 75 (지침 2)")
    if silence < 3.95: warn.append(f"무음 {silence:.1f}s < 4s (지침 2)")
    if total < 29.0: warn.append(f"길이 {total:.2f}s < 29.0s (지침 2: qa 하한 28초에 여유, HOLD 를 늘리거나 문장을 보탠다)")
    if lead <= 0: warn.append("LEAD 없음 (지침 5)")
    if holds.get(ids[-1], 0) < 1.0: warn.append("마지막 HOLD < 1.0 (지침 5)")
    if not anth and not meta.get("next"): warn.append("episode.json next 없음 (시즌 마지막 편이면 무시)")
    if twist is None: warn.append("반전 직전 HOLD 없음 (지침 1)")
    if len(scales) > 3: warn.append(f"scale {len(scales)}종 {sorted(scales)} (지침 4: 1.2/1.6/2.4)")
    if mute: warn.append(f"립싱크 없는 말하는 장면 {mute}")
    if body and not any("?" in ln for ln in body): warn.append("캡션에 질문 없음 (CLAUDE.md 6번 캡션 형식)")
    if eid[:8] >= "20261228" and body and not any("📌" in ln and "저장" in ln for ln in body): warn.append("캡션에 저장 유도 줄(📌 … 저장 …) 없음 (CLAUDE.md 6번, 2026-12-27 영주 결정 시험)")
    run, runs = 1, []
    for i in range(1, len(bgs)):
        run = run + 1 if bgs[i] == bgs[i - 1] and bgs[i] != "?" else 1
        if run == 3: runs.append(f"{ids[i - 2]}~ {bgs[i]}")
    if runs and eid[:8] >= "20261109": warn.append(f"같은 배경 함수 3장면 이상 연속 {runs} (지침 4)")   # 2026-11-08 주간 리포트(2026-45)
    if edge and eid[:8] >= "20261116": warn.append(f"오른쪽 15% 안전 영역에 얼굴이 걸칠 수 있는 캐릭터 위치 {edge} (지침 5: x ≤ 918 − 80·scale)")
    if nobloom and eid[:8] >= "20261107": warn.append(f"후광 블룸 없는 장면 {nobloom} (지침 9: W.stage(W.bloom(...)))")   # 2026-11-07 이전 편은 블룸 없이 승인됨

    # ---- 육안 점검용 격자 ----
    mp4 = ep / "out/final.mp4"
    grid = ep / "frames/selfcheck-grid.png"
    times = [("first 0.2s", 0.2), ("first 1.0s", 1.0)] + [(f"{s['id']} mid", round((s["start"] + s["end"]) / 2, 2)) for s in scenes]
    if twist:
        times += [("before twist", round(twist["start"] - 0.25, 2)), ("after twist", round(twist["start"] + 0.35, 2))]
    times += [("last 0.5s", round(total - 0.5, 2))]
    if mp4.exists():
        fdir = ep / "frames/selfcheck"
        fdir.mkdir(parents=True, exist_ok=True)
        for f in fdir.glob("*.png"):
            f.unlink()
        for k, (label, t) in enumerate(times):
            txt = f"{label} {t:.2f}s".replace(":", "\\:")
            r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1", "-vf",
                                f"scale=360:640,drawtext=fontfile={FONT}:text='{txt}':fontsize=22:fontcolor=white:borderw=3:bordercolor=black:x=8:y=8",
                                str(fdir / f"{k:02d}.png")], capture_output=True)
            if r.returncode:  # drawtext 가 없는 ffmpeg(일부 CI) → 글자 없이
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1", "-vf", "scale=360:640",
                                str(fdir / f"{k:02d}.png")], check=True)
        cols = 6
        rows = -(-len(times) // cols)
        if subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-pattern_type", "glob", "-i", str(fdir / "*.png"), "-filter_complex",
                           f"tile={cols}x{rows}:padding=4:color=white", str(grid)], capture_output=True).returncode:
            warn.append("격자 PNG 생성 실패(개별 프레임은 frames/selfcheck/ 에 있음)")
    else:
        a("final_mp4", False, "out/final.mp4 없음 — render.py 먼저")

    ok = all(c["pass"] for c in auto)
    out = {"episode": eid, "auto_pass": ok, "auto": auto, "warnings": warn,
           "metrics": {"seconds": round(total, 2), "words": words, "silence": round(silence, 2), "lead": lead,
                       "twist": {"scene": twist["id"], "pct": round(twist["start"] / subs["total"] * 100)} if twist else None,
                       "scales": sorted(scales)},
           "grid": str(grid.relative_to(ROOT)) if grid.exists() else None, "grid_times": times}
    (ep / "selfcheck.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for c in auto:
        print(("PASS " if c["pass"] else "FAIL ") + f"{c['check']}: {c['detail']}")
    for w in warn:
        print("WARN " + w)
    print("SELFCHECK", "PASS" if ok else "FAIL", "— 이제 격자를 직접 열어 체크리스트 확인:", out["grid"])
    return 0 if ok else 1


def script_only(ep):
    """대본 단계 점검(2026-12-06): script.md 만 읽는다. selfcheck.json 은 쓰지 않는다."""
    vo, ko, holds, lead = script_info(ep / "script.md")
    bad = []
    long_vo = [f"{s}: {len(t.split())}w" for s, t in vo if len(t.split()) > 12]
    bad_ko = [f"{s}: {ln!r} {len(ln)}자" for s, ls in ko for ln in ls if len(ln) > 16] + [f"{s}: {len(ls)}줄" for s, ls in ko if len(ls) > 2]
    try:
        from PIL import ImageFont
        fnt = ImageFont.truetype(str(FONT), 36)
        width = lambda txt: fnt.getlength(txt)
    except Exception:
        width = lambda txt: len(txt) * 17.5
    wide = [f"{s}: {width(t):.0f}px" for s, t in vo if width(t) > 880]
    for name, items, okmsg in (("vo_12_words", long_vo, "12단어 이하"), ("ko_lines", bad_ko, "한 줄 16자·2줄 이하"),
                               ("en_line_width", wide, "영어 줄 880px 이하")):
        print(("FAIL " if items else "PASS ") + f"{name}: " + ("; ".join(items) or okmsg))
        bad += items
    words = sum(len(t.split()) for _, t in vo)
    silence = lead + 0.15 * max(len(vo) - 1, 0) + sum(holds.values()) + 0.4
    # 말 속도 2.3~2.8 단어/초(2026-11-20~12-06 21편 실측 2.08~2.84, 숫자가 많으면 느림)
    lo, hi = words / 2.8 + silence, words / 2.3 + silence
    print(f"INFO 단어 {words} · 무음(리드인+간격+HOLD+꼬리) {silence:.2f}s · 예상 길이 {lo:.1f}~{hi:.1f}s")
    if words > 75: print(f"WARN 단어 {words} > 75 (지침 2)")
    if lo > 32.0: print(f"WARN 예상 길이 {lo:.1f}s 이상 — 32초를 넘기 쉽다. 문장을 줄인 뒤 음성을 만든다")
    if hi < 28.0: print(f"WARN 예상 길이 {hi:.1f}s 이하 — 28초보다 짧기 쉽다")
    print("SCRIPT", "FAIL" if bad else "PASS")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[2] == "--script":
        sys.exit(script_only(Path(sys.argv[1]).resolve()))
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(Path(sys.argv[1]).resolve()))
