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

  root.SubtitleLayer = { svg, cueAt, STYLE };
})(typeof window !== "undefined" ? window : globalThis);
