"""렌더 직후 자동 검수 → episodes/<id>/qa.json (작업지시서 7장).

사용법: python3 pipeline/qa.py episodes/<id>
대표 프레임(장면별 중간)은 episodes/<id>/frames/qa-<scene>.png로 뽑아 Claude가 직접 연다.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
from subtitles import parse  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
LENGTH_TOLERANCE = 2.0  # 설정 길이 ± 초
LUFS_TARGET, LUFS_TOL, TRUE_PEAK_MAX = -14.0, 1.0, -1.0
KO_MAX_CHARS, KO_MAX_LINES = 16, 2
BLANK_VARIANCE = 20.0  # 이보다 낮으면 빈 화면


def probe(mp4):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(mp4)], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def loudness(mp4):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    summary = r.stderr[r.stderr.rindex("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1))
    tp = float(re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summary).group(1))
    return i, tp


def frame_variances(mp4, fps=2, w=108, h=192):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(mp4), "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    n = w * h
    out = []
    for k in range(len(raw) // n):
        px = raw[k * n:(k + 1) * n]
        mean = sum(px) / n
        out.append(sum((p - mean) ** 2 for p in px) / n)
    return out


def main(ep):
    cfg = yaml.safe_load((ROOT / "config/channel.yaml").read_text(encoding="utf-8"))
    mp4 = ep / "out" / "final.mp4"
    subs = json.loads((ep / "subtitles.json").read_text(encoding="utf-8"))
    manifest = json.loads((ep / "audio" / "manifest.json").read_text(encoding="utf-8"))
    checks = []

    def check(name, ok, detail):
        checks.append({"check": name, "pass": bool(ok), "detail": detail})

    info = probe(mp4)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = [s for s in info["streams"] if s["codec_type"] == "audio"]
    num, den = map(int, v["r_frame_rate"].split("/"))
    dur = float(info["format"]["duration"])
    want = cfg["video"]["length_seconds"]
    check("resolution", (v["width"], v["height"]) == (cfg["video"]["width"], cfg["video"]["height"]), f"{v['width']}x{v['height']}")
    check("fps", abs(num / den - cfg["video"]["fps"]) < 0.01, f"{num / den:.2f}")
    check("codec", v["codec_name"] == "h264" and a and a[0]["codec_name"] == "aac", f"{v['codec_name']} + {a[0]['codec_name'] if a else 'none'}")
    check("length", abs(dur - want) <= LENGTH_TOLERANCE, f"{dur:.2f}s (설정 {want}±{LENGTH_TOLERANCE})")

    if a:
        i, tp = loudness(mp4)
        check("loudness", abs(i - LUFS_TARGET) <= LUFS_TOL, f"{i:.1f} LUFS")
        check("no_clipping", tp <= TRUE_PEAK_MAX, f"true peak {tp:.1f} dBFS")
    else:
        check("audio_track", False, "no audio stream")

    sentences = parse(ep / "script.md")
    bad = [f"{c['id']}: {line!r}" for c in subs["cues"] for line in c["ko"] if not line or len(line) > KO_MAX_CHARS]
    bad += [f"{c['id']}: {len(c['ko'])} lines" for c in subs["cues"] if len(c["ko"]) > KO_MAX_LINES]
    check("subtitle_lines", not bad, "; ".join(bad) or f"{len(subs['cues'])} cues OK")
    missing = sorted({s["id"] for s in sentences} - {c["id"] for c in subs["cues"]})
    check("subtitle_coverage", not missing, f"missing {missing}" if missing else "every VO has KO")

    cue_sum = sum(c["end"] - c["start"] for c in subs["cues"])
    audio_sum = sum(f["seconds"] for f in manifest["files"])
    check("subtitle_timing", abs(cue_sum - audio_sum) <= 0.1, f"subs {cue_sum:.2f}s vs audio {audio_sum:.2f}s")

    var = frame_variances(mp4)
    blank = [f"{k / 2:.1f}s" for k, x in enumerate(var) if x < BLANK_VARIANCE]
    check("no_blank_frames", not blank, f"blank at {blank}" if blank else f"{len(var)} samples, min variance {min(var):.0f}")

    # 장면별 대표 프레임 (Claude가 직접 확인)
    frames = ep / "frames"
    frames.mkdir(exist_ok=True)
    for sc in subs["scenes"]:
        t = (sc["start"] + sc["end"]) / 2
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1", str(frames / f"qa-{sc['id']}.png")], check=True)

    ok = all(c["pass"] for c in checks)
    (ep / "qa.json").write_text(json.dumps({"pass": ok, "checks": checks, "manual": []}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for c in checks:
        print(("PASS " if c["pass"] else "FAIL ") + f"{c['check']}: {c['detail']}")
    print("QA", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(Path(sys.argv[1])))
