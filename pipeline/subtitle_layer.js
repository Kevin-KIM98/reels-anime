// 자막 레이어 — subtitles.json을 받아 전역 시각 t의 자막을 그린다. 작업지시서 5장.
// 한글: Pretendard Bold 56px, 흰 글자 + 검은 외곽선 6px, 화면 높이 62~72% 안.
// 영어 줄(show_english_line_in_subtitle): 한글 위 36px.
(function (root) {
  const STYLE = { ko: 56, en: 36, koLine: 70, enY: 1222, koY: 1292, cx: 470, outline: 6 };

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // 각 자막은 다음 자막 시작까지 유지한다(문장 사이 0.15초 깜빡임 방지).
  function cueAt(subs, t) {
    const cues = subs.cues;
    for (let i = cues.length - 1; i >= 0; i--) if (t >= cues[i].start) return cues[i];
    return null;
  }

  function line(y, text, size, sw) {
    return `<text x="${STYLE.cx}" y="${y}" font-family="Pretendard" font-weight="700" font-size="${size}" fill="#FFFFFF" text-anchor="middle" ` +
      `stroke="#000000" stroke-width="${sw * 2}" stroke-linejoin="round" paint-order="stroke">${esc(text)}</text>`;
  }

  function svg(subs, t, showEnglish) {
    const c = cueAt(subs, t);
    if (!c) return "";
    let s = showEnglish ? line(STYLE.enY, c.en, STYLE.en, 4) : "";
    c.ko.forEach((k, i) => { s += line(STYLE.koY + i * STYLE.koLine, k, STYLE.ko, STYLE.outline); });
    return s;
  }

  // 회차·제목 띠: 훅 장면 위에 처음 2.6초만 겹친다(별도 타이틀 화면을 두면 2초 훅이 늦어지므로).
  // episode.json {"season": 1, "number": 1, "title": "..."} 이 있을 때만(season 없으면 1). 화면 속 글자라 영어(channel.yaml on_screen_text_language).
  const TITLE = { y: 212, cx: 470, show: 2.6, fadeIn: 0.25, fadeOut: 0.35 };
  function title(meta, t) {
    if (!meta || !meta.title || t > TITLE.show) return "";
    const a = Math.min(1, t / TITLE.fadeIn, (TITLE.show - t) / TITLE.fadeOut);
    const dy = (1 - Math.min(1, t / TITLE.fadeIn)) * -16;
    const ep = meta.kicker || `SEASON ${meta.season || 1} · EP.${meta.number}`;   // kicker: 단편 시리즈(host.html 이 series.json 으로 채움)
    const pw = 48 + ep.length * 22;
    return `<g opacity="${Math.max(0, a).toFixed(3)}" transform="translate(0 ${dy.toFixed(1)})">` +
      `<rect x="${TITLE.cx - pw / 2}" y="${TITLE.y - 50}" width="${pw}" height="58" rx="29" fill="#FFD166" stroke="#22223B" stroke-width="5"/>` +
      `<text x="${TITLE.cx}" y="${TITLE.y - 8}" font-family="Pretendard" font-weight="800" font-size="36" fill="#22223B" text-anchor="middle">${esc(ep)}</text>` +
      `<text x="${TITLE.cx}" y="${TITLE.y + 66}" font-family="Pretendard" font-weight="800" font-size="52" fill="#FFFFFF" text-anchor="middle" ` +
      `stroke="#22223B" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${esc(meta.title)}</text></g>`;
  }

  // 다음 편 예고 띠: episode.json 에 "next": "<다음 편 영어 제목>" 이 있을 때만, 영상 끝 1.0초(+끝 여유) 동안 제목 띠 자리에
  // `NEXT · EP.N+1` + 제목을 띄운다(2026-10-30 1화 분석 → 매일 연재 팔로우 유도). 마지막 문장에 HOLD: 1.0 을 두어 말과 겹치지 않게 한다.
  const NEXT = { show: 1.0, fadeIn: 0.25 };
  function next(meta, t, total) {
    if (!meta || !meta.next || total - t > NEXT.show) return "";
    const a = Math.min(1, (NEXT.show - (total - t)) / NEXT.fadeIn);
    const dy = (1 - a) * -16;
    const ep = `NEXT · EP.${(meta.number || 0) + 1}`;
    const pw = 48 + ep.length * 22;
    return `<g opacity="${Math.max(0, a).toFixed(3)}" transform="translate(0 ${dy.toFixed(1)})">` +
      `<rect x="${TITLE.cx - pw / 2}" y="${TITLE.y - 50}" width="${pw}" height="58" rx="29" fill="#FFD166" stroke="#22223B" stroke-width="5"/>` +
      `<text x="${TITLE.cx}" y="${TITLE.y - 8}" font-family="Pretendard" font-weight="800" font-size="36" fill="#22223B" text-anchor="middle">${esc(ep)}</text>` +
      `<text x="${TITLE.cx}" y="${TITLE.y + 66}" font-family="Pretendard" font-weight="800" font-size="52" fill="#FFFFFF" text-anchor="middle" ` +
      `stroke="#22223B" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${esc(meta.next)}</text></g>`;
  }

  // 교훈 카드(2026-11-01 영주 승인, 단편 교훈+코미디): episode.json 에 "lesson": "<영어 한 줄>" 이 있으면 영상 끝 2.4초 동안
  // 화면 위쪽(y 약 430~690)에 `TODAY'S LESSON` 알약 + 교훈 글(최대 2줄)이 든 크림색 카드를 띄운다. 마지막 문장(교훈 내레이션)과 함께 나오고 HOLD 1.0 동안 남는다.
  // 장면은 마지막 2.4초 동안 y 420~700 에 얼굴·중요 글자를 두지 않는다. 연재의 NEXT 띠(y 약 160~280)와는 자리가 겹치지 않는다.
  const LESSON = { show: 2.4, fadeIn: 0.3, top: 440, cx: 470, w: 820, size: 46, lineH: 58, maxChars: 30 };
  function wrapWords(str, max) {
    const out = [];
    let cur = "";
    str.split(/\s+/).forEach((w) => { if (cur && (cur + " " + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; });
    if (cur) out.push(cur);
    return out.slice(0, 2);
  }
  function lesson(meta, t, total) {
    if (!meta || !meta.lesson || total - t > LESSON.show) return "";
    const k = Math.min(1, (LESSON.show - (total - t)) / LESSON.fadeIn);
    const sc = 0.9 + 0.1 * (1 - Math.pow(1 - k, 3));
    const lines = wrapWords(meta.lesson, LESSON.maxChars);
    const h = 96 + lines.length * LESSON.lineH, x = LESSON.cx - LESSON.w / 2, y = LESSON.top;
    let s = `<g opacity="${k.toFixed(3)}" transform="translate(${LESSON.cx} ${y + h / 2}) scale(${sc.toFixed(3)}) translate(${-LESSON.cx} ${-(y + h / 2)})">` +
      `<rect x="${x}" y="${y}" width="${LESSON.w}" height="${h}" rx="34" fill="#FFF8EC" opacity="0.95" stroke="#22223B" stroke-width="6"/>` +
      `<rect x="${LESSON.cx - 170}" y="${y - 30}" width="340" height="58" rx="29" fill="#FFD166" stroke="#22223B" stroke-width="5"/>` +
      `<text x="${LESSON.cx}" y="${y + 10}" font-family="Pretendard" font-weight="800" font-size="32" fill="#22223B" text-anchor="middle">TODAY'S LESSON</text>`;
    lines.forEach((ln, i) => {
      s += `<text x="${LESSON.cx}" y="${y + 84 + i * LESSON.lineH}" font-family="Pretendard" font-weight="800" font-size="${LESSON.size}" fill="#22223B" text-anchor="middle">${esc(ln)}</text>`;
    });
    return s + `</g>`;
  }


  // 레터박스 레이아웃(episode.json "layout": "letterbox", 2026-11-11 영주 시험 승인 — 참고 릴스 분석 docs/reviews/20261111-letterbox-reference.md):
  // 위 칸(y 0~560)에 영상 내내 제목 묶음(노란 알약 lb_pill + 큰 한글 줄 lb_ko + 영어 제목), 끝에는 같은 칸에 NEXT 띠 또는 교훈 카드.
  // 자막은 아래 흐린 칸(y 1360~1920)으로 subDy 만큼 내린다. 장면은 가운데 칸(y 560~1360)에 scene y lb_crop~lb_crop+800 이 보인다.
  const LB = { subDy: 270, cx: 540, pillY: 150, koY: 300, enY: 380 };
  function letterbox(meta, t, total) {
    if (!meta) return "";
    const lessonOn = meta.lesson && total - t <= LESSON.show, nextOn = meta.next && total - t <= NEXT.show;
    if (lessonOn) {
      const k = Math.min(1, (LESSON.show - (total - t)) / LESSON.fadeIn), lines = wrapWords(meta.lesson, LESSON.maxChars), h = 96 + lines.length * LESSON.lineH, y = 560 / 2 - h / 2 + 10;
      let s = `<g opacity="${k.toFixed(3)}"><rect x="${LB.cx - 450}" y="${y}" width="900" height="${h}" rx="34" fill="#FFF8EC" stroke="#22223B" stroke-width="6"/>` +
        `<rect x="${LB.cx - 170}" y="${y - 30}" width="340" height="58" rx="29" fill="#FFD166" stroke="#22223B" stroke-width="5"/>` +
        `<text x="${LB.cx}" y="${y + 10}" font-family="Pretendard" font-weight="800" font-size="32" fill="#22223B" text-anchor="middle">TODAY'S LESSON</text>`;
      lines.forEach((ln, i) => { s += `<text x="${LB.cx}" y="${y + 84 + i * LESSON.lineH}" font-family="Pretendard" font-weight="800" font-size="${LESSON.size}" fill="#22223B" text-anchor="middle">${esc(ln)}</text>`; });
      return s + `</g>`;
    }
    const kicker = nextOn ? `NEXT · EP.${(meta.number || 0) + 1}` : (meta.kicker || `SEASON ${meta.season || 1} · EP.${meta.number}`);
    const big = nextOn ? meta.next : (meta.lb_ko || meta.title), small = nextOn ? "" : (meta.lb_ko ? meta.title : "");
    const pill = nextOn ? kicker : (meta.lb_pill || kicker);
    const pw = 60 + [...pill].reduce((a, c) => a + (c.charCodeAt(0) > 0x2fff ? 44 : 24), 0);
    const bigSize = [...big].length > 16 ? 66 : 80;
    let s = `<rect x="${LB.cx - pw / 2}" y="${LB.pillY - 52}" width="${pw}" height="72" rx="36" fill="#FFD166" stroke="#22223B" stroke-width="5"/>` +
      `<text x="${LB.cx}" y="${LB.pillY + 2}" font-family="Pretendard" font-weight="800" font-size="44" fill="#22223B" text-anchor="middle">${esc(pill)}</text>` +
      `<text x="${LB.cx}" y="${LB.koY}" font-family="Pretendard" font-weight="800" font-size="${bigSize}" fill="#FFFFFF" text-anchor="middle" stroke="#22223B" stroke-width="10" stroke-linejoin="round" paint-order="stroke">${esc(big)}</text>`;
    if (small) s += `<text x="${LB.cx}" y="${LB.enY}" font-family="Pretendard" font-weight="700" font-size="40" fill="#E8E4FF" text-anchor="middle">${esc(small)}</text>`;
    if (meta.lb_pill && !nextOn) s += `<text x="${LB.cx}" y="${LB.enY + 70}" font-family="Pretendard" font-weight="700" font-size="32" fill="#FFD166" text-anchor="middle">${esc(kicker)}</text>`;
    return s;
  }

  root.SubtitleLayer = { svg, cueAt, title, next, lesson, letterbox, STYLE, TITLE, NEXT, LESSON, LB };
})(typeof window !== "undefined" ? window : globalThis);
