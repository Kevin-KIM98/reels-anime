#!/usr/bin/env python3
"""Instagram Graph API 게시 도구 (범용) — 발행 대장(ledger) 항목 → 공개 URL → 컨테이너 → 게시

명령
  check                         토큰·계정·24시간 게시 쿼터 확인
  stage <id> [--ratio 4:5]      파일을 공개 폴더(stage_dir/<id>/)에 JPG·MP4로 준비 → 커밋·푸시하면 공개 URL
  wait <id>                     공개 URL 이 열릴 때까지 대기(최대 20분)
  post <id> [--kind auto] [--yes]   게시 → 대장에 done_status + 링크 기록
  unstage <id> [--yes]          게시 끝난 공개 파일 삭제
  purge <id>                    게시 끝난 편의 원본 영상(.mp4) 삭제 — 저장소 용량 관리
  probe <id>                    게시된 릴스를 내려받아 오디오·음량 점검

설정: tools/ig_config.json  /  비밀: 환경변수 IG_ACCESS_TOKEN·IG_USER_ID 또는 tools/.ig_env(.gitignore)
"""
import argparse, json, os, shutil, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CFG = json.loads((HERE / "ig_config.json").read_text(encoding="utf-8"))
LEDGER = ROOT / CFG["ledger"]
STAGE = ROOT / CFG.get("stage_dir", "site/ig")
BASE = CFG["public_base"].rstrip("/")
API = "https://graph.facebook.com/" + CFG.get("api_version", "v26.0")
DONE = CFG.get("done_status", "발행완료")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"


def env():
    e = {}
    f = HERE / ".ig_env"
    if f.exists():
        for ln in f.read_text(encoding="utf-8").splitlines():
            if "=" in ln and not ln.strip().startswith("#"):
                k, v = ln.split("=", 1); e[k.strip()] = v.strip()
    tok = os.environ.get("IG_ACCESS_TOKEN") or e.get("IG_ACCESS_TOKEN")
    uid = os.environ.get("IG_USER_ID") or e.get("IG_USER_ID")
    if not tok or not uid:
        sys.exit("IG_ACCESS_TOKEN / IG_USER_ID 가 없습니다(환경변수 또는 tools/.ig_env).")
    return tok, uid


def api(method, path, tok, **p):
    p["access_token"] = tok
    q = urllib.parse.urlencode(p)
    url = f"{API}/{path}" + (f"?{q}" if method == "GET" else "")
    req = urllib.request.Request(url, data=None if method == "GET" else q.encode(), method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as ex:
        sys.exit(f"API 오류 {ex.code} {path}: {ex.read().decode(errors='replace')}")


def items():
    return json.loads(LEDGER.read_text(encoding="utf-8"))


def save(xs):
    LEDGER.write_text(json.dumps(xs, ensure_ascii=False, indent=CFG.get("ledger_indent", 1)) + "\n", encoding="utf-8")


def find(xs, pid):
    for x in xs:
        if x.get("id") == pid:
            return x
    sys.exit(f"대장에 id '{pid}' 가 없습니다: {LEDGER}")


def series_info(it):
    """대장 항목 → (episode.json, config/series.json 의 시리즈). 여러 시리즈 채널(2026-11-01). 없으면 ({}, {})."""
    m = ROOT / "episodes" / it.get("id", "") / "episode.json"
    e = json.loads(m.read_text(encoding="utf-8")) if m.exists() else {}
    f = ROOT / CFG.get("series_config", "config/series.json")
    if not f.exists():
        return e, {}
    sc = json.loads(f.read_text(encoding="utf-8"))
    return e, (sc["series"].get(e.get("series") or sc["default"], {}) if e else {})


def ep_line(it):
    """캡션 첫 줄 회차 표시(2026-11-01 영주 승인, 6화부터): 연재 'EP.6 · 제목'(시즌 2부터 'S2 EP.1 · 제목'), 단편 'Cozy Critters No.3 · 제목'."""
    if not CFG.get("caption_episode_line"):
        return ""
    e, sr = series_info(it)
    if not e:
        return ""
    if sr.get("kind") == "anthology":
        return f"{sr.get('name', '')} No.{e['number']} · {e['title']}".strip()
    s = int(e.get("season", 1))
    return (f"S{s} " if s > 1 else "") + f"EP.{e['number']} · {e['title']}"


def prev_line(it):
    """이어 보기 줄(2026-12-27 영주 요청 시험): 캡션 본문 끝에
    연재 '⏮ 지난 화 S2 EP.4 · Roommates — 프로필에서 이어 보기'(같은 시즌 number-1, 1화면 앞 시즌의 마지막 화),
    단편 '⏮ 지난 편 Cozy Critters No.12 · Rainy Day Walk — 프로필에서 이어 보기'(같은 시리즈 number-1, 2026-12-27 영주 요청).
    지난 화 없음·ig_config caption_prev_line 꺼짐이면 ""."""
    if not CFG.get("caption_prev_line"):
        return ""
    e, sr = series_info(it)
    if not e or "number" not in e:
        return ""
    anth = sr.get("kind") == "anthology"
    s, n = int(e.get("season", 1)), int(e["number"])
    eps = []
    for m in (ROOT / "episodes").glob("*/episode.json"):
        try:
            x = json.loads(m.read_text(encoding="utf-8"))
        except Exception:
            continue
        if "number" not in x:
            continue
        eps.append((x.get("series"), int(x.get("season", 1)), int(x["number"]), x.get("title", "")))
    if anth:
        cand = [x for x in eps if x[0] == e.get("series") and x[2] == n - 1]
        return f"⏮ 지난 편 {sr.get('name', '')} No.{n - 1} · {cand[0][3]} — 프로필에서 이어 보기" if cand else ""
    ser = [x for x in eps if not x[0]]
    cand = [x for x in ser if x[1] == s and x[2] == n - 1] or \
           sorted([x for x in ser if x[1] == s - 1 and n == 1], key=lambda x: x[2])[-1:]
    if not cand:
        return ""
    _, ps, pn, pt = cand[0]
    return "⏮ 지난 화 " + (f"S{ps} " if ps > 1 else "") + f"EP.{pn} · {pt} — 프로필에서 이어 보기"


def caption(it):
    cap = (it.get("caption") or "").strip()
    head = ep_line(it)
    if head and not cap.startswith(head):
        cap = head + "\n" + cap
    prev = prev_line(it)
    if prev and prev not in cap:
        cap += "\n" + prev
    tags, seen = [], set()
    fixed = series_info(it)[1].get("fixed_tags") or CFG.get("fixed_tags", [])   # 시리즈별 고정 태그(없으면 ig_config)
    for t in fixed + (it.get("hashtags") or "").split():
        if t.startswith("#") and t.lower() not in seen:
            seen.add(t.lower()); tags.append(t)
    mx = CFG.get("max_tags", 5)
    if len(tags) > mx:
        print(f"  ! 해시태그 {len(tags)}개 → {mx}개로 자름: {' '.join(tags[mx:])} 제외"); tags = tags[:mx]
    suf = CFG.get("caption_suffix", "")
    if suf and suf not in cap:
        cap += "\n\n" + suf
    return (cap + ("\n\n" + " ".join(tags) if tags else "")).strip()


def stage(pid, ratio):
    it = find(items(), pid)
    d = STAGE / pid
    if d.exists(): shutil.rmtree(d)
    d.mkdir(parents=True)
    for i, rel in enumerate(it.get("files") or [], 1):
        src = ROOT / rel
        if not src.exists(): sys.exit(f"파일 없음: {rel}")
        ext = src.suffix.lower()
        if ext in (".png", ".jpg", ".jpeg", ".webp"):
            from PIL import Image
            im = Image.open(src).convert("RGB")       # Instagram 은 JPEG 만 받는다
            if ratio:
                rw, rh = map(int, ratio.split(":")); w, h = im.size
                if w / h > rw / rh:
                    nw = int(h * rw / rh); x0 = (w - nw) // 2; im = im.crop((x0, 0, x0 + nw, h))
                else:
                    nh = int(w * rh / rw); y0 = (h - nh) // 2; im = im.crop((0, y0, w, y0 + nh))
            if im.width > 1440: im = im.resize((1440, int(im.height * 1440 / im.width)))
            dst = d / f"{i:02d}.jpg"; im.save(dst, "JPEG", quality=92)
        elif ext in (".mp4", ".mov"):
            dst = d / f"{i:02d}.mp4"
            if shutil.which("ffmpeg"):   # H.264 + AAC + faststart (오디오 트랙 유지)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                                "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", str(dst)], check=True)
            else:
                shutil.copy(src, dst)
        else:
            sys.exit(f"지원하지 않는 형식: {rel}")
        print(f"  {rel} → {BASE}/{pid}/{dst.name}")
        cov = src.parent / "cover.jpg"   # 릴스 커버(시리즈 커버, 2026-11-01): 영상 옆 cover.jpg 를 9:16 그대로
        if ext in (".mp4", ".mov") and cov.exists() and CFG.get("reel_cover", True):
            from PIL import Image
            Image.open(cov).convert("RGB").save(d / "cover.jpg", "JPEG", quality=92)
            print(f"  {cov.relative_to(ROOT)} → {BASE}/{pid}/cover.jpg (cover_url)")
    print("다음: 커밋·푸시 → wait → post")


def urls(pid):
    d = STAGE / pid
    fs = sorted(p.name for p in d.glob("*") if p.suffix in (".jpg", ".mp4") and p.name != "cover.jpg") if d.exists() else []
    if not fs: sys.exit("stage 된 파일이 없습니다. stage → 커밋·푸시 먼저.")
    return [f"{BASE}/{pid}/{n}" for n in fs]


def cover_url(pid):
    return f"{BASE}/{pid}/cover.jpg" if (STAGE / pid / "cover.jpg").exists() else ""


def public_ok(u):
    try:   # 기본 UA(Python-urllib)는 Cloudflare 등이 봇으로 막는다 → 브라우저 UA
        with urllib.request.urlopen(urllib.request.Request(u, method="HEAD", headers={"User-Agent": UA}), timeout=30) as r:
            ct = r.headers.get("content-type", "")
            return r.status == 200 and (ct.startswith("image/") or ct.startswith("video/"))
    except Exception:
        return False


def wait(pid, limit=1200):
    us, t0 = urls(pid) + ([cover_url(pid)] if cover_url(pid) else []), time.time()
    while time.time() - t0 < limit:
        if all(public_ok(u) for u in us):
            print(f"공개 확인 {int(time.time() - t0)}초"); return
        time.sleep(30)
    sys.exit("배포 대기 시간 초과(20분)")


def ready(cid, tok):
    for _ in range(60):
        r = api("GET", cid, tok, fields="status_code,status")
        if r.get("status_code") == "FINISHED": return
        if r.get("status_code") in ("ERROR", "EXPIRED"): sys.exit(f"컨테이너 처리 실패: {r}")
        time.sleep(5)
    sys.exit("컨테이너 처리 시간 초과(5분)")


def remote_done(pid):
    """원격 main 의 대장에서 이미 게시됐는지(2026-11-08 중복 게시 방지). 확인 못 하면 None."""
    try:
        ref = os.environ.get("GITHUB_REF_NAME") or "main"
        subprocess.run(["git", "fetch", "-q", "origin", ref], cwd=ROOT, check=True, capture_output=True, timeout=60)
        xs = json.loads(subprocess.run(["git", "show", f"origin/{ref}:data/posts.json"], cwd=ROOT, check=True,
                                       capture_output=True, text=True).stdout)
        it = next((x for x in xs if x.get("id") == pid), {})
        return it.get("url") if it.get("status") == DONE else ""
    except Exception as ex:
        print(f"(원격 대장 확인 생략: {ex})")
        return None


def already_on_ig(cap, tok, uid):
    """인스타 계정 최근 게시물 중 캡션 첫 줄(EP.N · 제목 / 시리즈 No.N · 제목)이 같은 것이 있으면 (media_id, permalink)."""
    first = cap.strip().split("\n")[0].strip()
    r = api("GET", f"{uid}/media", tok, fields="id,caption,permalink,timestamp", limit="25")
    for m in r.get("data", []):
        if (m.get("caption") or "").strip().split("\n")[0].strip() == first:
            return m.get("id"), m.get("permalink", "")
    return None


def mark_done(pid, mid, link, why):
    xs = items(); it = find(xs, pid)
    it["status"], it["url"] = DONE, link
    if mid: it["media_id"] = mid
    it.setdefault("posted_at", time.strftime("%Y-%m-%dT%H:%M:%S%z"))
    it["memo"] = (it.get("memo", "") + f" / {why} {time.strftime('%Y-%m-%d %H:%M')}").strip(" /")
    save(xs)


def post(pid, kind, yes):
    tok, uid = env()
    xs = items(); it = find(xs, pid)
    if it.get("status") == DONE: sys.exit(f"이미 게시됨: {it.get('url')}")
    # 중복 게시 방지(2026-11-08: 늦게 도착한 예약 실행과 보조 점검 실행이 3초 차로 겹쳐, 뒤 실행이 옛 커밋의
    # '승인' 상태를 보고 EP.10 을 한 번 더 게시함). 게시 직전에 ① 원격 대장 ② 인스타 계정 자체를 확인한다.
    rd = remote_done(pid)
    if rd:
        print(f"중복 방지: 원격 대장에 이미 게시됨 — 건너뜀: {rd}"); return
    dup = already_on_ig(caption(it), tok, uid)
    if dup:
        mark_done(pid, dup[0], dup[1], "중복 방지: 인스타에 같은 편이 이미 있어 게시 건너뜀")
        print(f"중복 방지: 인스타에 이미 있음 — 건너뜀: {dup[1]}"); return
    us = urls(pid)
    for u in us:
        if not public_ok(u): sys.exit(f"공개 URL 이 아직 안 열림: {u}")
    cap = caption(it)
    kind = it.get("kind", kind) if kind == "auto" else kind
    if kind == "auto":
        kind = "carousel" if len(us) > 1 else ("reel" if us[0].endswith(".mp4") else "image")
    print(f"종류 {kind} · 파일 {len(us)}개\n--- 캡션 ---\n{cap}\n-----------")
    if not yes and input("게시할까요? (yes/no) ").strip().lower() != "yes":   # --yes 는 사람이 승인한 게시에만
        sys.exit("취소")
    if kind == "image":
        c = api("POST", f"{uid}/media", tok, image_url=us[0], caption=cap)
    elif kind == "reel":
        cu = cover_url(pid)
        if cu and not public_ok(cu): sys.exit(f"커버 URL 이 아직 안 열림: {cu}")
        c = api("POST", f"{uid}/media", tok, media_type="REELS", video_url=us[0], caption=cap, share_to_feed="true",
                **({"cover_url": cu} if cu else {}))
    elif kind == "story":
        k = "video_url" if us[0].endswith(".mp4") else "image_url"
        c = api("POST", f"{uid}/media", tok, media_type="STORIES", **{k: us[0]})
    elif kind == "carousel":
        ch = []
        for u in us[:10]:
            cc = api("POST", f"{uid}/media", tok, is_carousel_item="true",
                     **({"media_type": "VIDEO", "video_url": u} if u.endswith(".mp4") else {"image_url": u}))
            ready(cc["id"], tok); ch.append(cc["id"])
        c = api("POST", f"{uid}/media", tok, media_type="CAROUSEL", children=",".join(ch), caption=cap)
    else:
        sys.exit("kind: auto/image/reel/story/carousel")
    ready(c["id"], tok)
    mid = api("POST", f"{uid}/media_publish", tok, creation_id=c["id"])["id"]
    link = api("GET", mid, tok, fields="permalink").get("permalink", "")
    xs = items(); it = find(xs, pid)
    it["status"], it["url"] = DONE, link
    it["media_id"], it["posted_at"] = mid, time.strftime("%Y-%m-%dT%H:%M:%S%z")  # 성과 수집(ig_insights.py)용
    it["memo"] = (it.get("memo", "") + f" / API 게시 {time.strftime('%Y-%m-%d %H:%M')} media_id {mid}").strip(" /")
    save(xs)
    print(f"게시 완료: {link}\n→ 앱에서 게시물 ⋯ → 수정 → AI 레이블(필요 시) 켜기")


def unstage(pid, yes):
    d = STAGE / pid
    if d.exists() and (yes or input(f"{d} 삭제? (yes/no) ").strip().lower() == "yes"):
        shutil.rmtree(d); print("삭제함 — 커밋·푸시")


def purge(pid):
    """게시 끝난 편의 영상 파일(.mp4·.mov)을 저장소에서 지운다 (2026-10-30 영주 결정: 게시 후 영상 보관 안 함)."""
    xs = items(); it = find(xs, pid)
    if it.get("status") != DONE:
        sys.exit(f"아직 게시 전이라 지우지 않음: {pid} ({it.get('status')})")
    gone = []
    for rel in it.get("files") or []:
        f = ROOT / rel
        if f.suffix.lower() in (".mp4", ".mov") and f.exists():
            f.unlink(); gone.append(rel)
    if gone:
        it["purged_at"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
        save(xs)
    print("삭제함: " + (", ".join(gone) if gone else "없음") + " — 커밋·푸시")


def probe(pid):
    """게시된 릴스를 인스타가 처리한 그대로 내려받아 오디오·영상 스트림과 음량을 확인한다(점검용)."""
    tok, _ = env()
    it = find(items(), pid)
    if not it.get("media_id"):
        sys.exit(f"media_id 없음: {pid}")
    m = api("GET", it["media_id"], tok, fields="media_type,media_product_type,media_url,permalink")
    print(f"{pid} · {m.get('media_product_type')} · {m.get('permalink')}")
    if not m.get("media_url"):
        sys.exit("media_url 없음")
    tmp = Path("/tmp") / f"probe-{pid}.mp4"
    with urllib.request.urlopen(urllib.request.Request(m["media_url"], headers={"User-Agent": UA}), timeout=120) as r:
        tmp.write_bytes(r.read())
    if not shutil.which("ffprobe"):
        sys.exit("ffprobe 없음")
    pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,channels,sample_rate,duration", "-of", "compact", str(tmp)], capture_output=True, text=True)
    vd = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(tmp), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
    vol = [ln.split("] ")[-1] for ln in vd.stderr.splitlines() if "mean_volume" in ln or "max_volume" in ln]
    print(f"size {tmp.stat().st_size} bytes")
    print(pr.stdout.strip() or "(스트림 없음)")
    print(" / ".join(vol) if vol else "오디오 없음(volumedetect 결과 없음)")


def check():
    tok, uid = env()
    print(json.dumps(api("GET", uid, tok, fields="id,username,media_count"), ensure_ascii=False))
    print("24h 쿼터:", json.dumps(api("GET", f"{uid}/content_publishing_limit", tok, fields="quota_usage,config").get("data"), ensure_ascii=False))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest="c", required=True)
    sp.add_parser("check")
    s = sp.add_parser("stage"); s.add_argument("id"); s.add_argument("--ratio", default=CFG.get("default_ratio", "4:5"))
    w = sp.add_parser("wait"); w.add_argument("id")
    p = sp.add_parser("post"); p.add_argument("id"); p.add_argument("--kind", default="auto"); p.add_argument("--yes", action="store_true")
    u = sp.add_parser("unstage"); u.add_argument("id"); u.add_argument("--yes", action="store_true")
    g = sp.add_parser("purge"); g.add_argument("id")
    pb = sp.add_parser("probe"); pb.add_argument("id")
    a = ap.parse_args()
    {"check": check, "stage": lambda: stage(a.id, None if a.ratio == "none" else a.ratio), "wait": lambda: wait(a.id),
     "post": lambda: post(a.id, a.kind, a.yes), "unstage": lambda: unstage(a.id, a.yes), "purge": lambda: purge(a.id), "probe": lambda: probe(a.id)}[a.c]()
