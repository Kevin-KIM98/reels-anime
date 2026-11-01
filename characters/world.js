// 배경·소품·연출 도우미 — 모든 장면이 공유한다. 전부 순수 함수(시계·난수 없음).
// 좌표는 1080×1920 화면 기준. 안전 영역: 위 8%(154), 아래 20%(1536~), 오른쪽 15%(918~).
(function (root) {
  const A = root.Adam, C = A.COLORS;
  const P = {
    nightTop: "#26244F", nightBottom: "#5E54A8", hill: "#2F2D5E", hillFar: "#3E3A78",
    wood: "#C9A27E", woodDark: "#A9805C", floor: "#8C6A50", straw: "#E8C66A",
    warTop: "#2A1430", warBottom: "#7A2E4A", demon: "#141226", demonEye: "#FF4D6D",
    gold: "#FFD166", white: "#FFFFFF", glow: "#FFF3C4",
  };
  const W = {};
  W.P = P;
  W.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  W.lerp = (a, b, k) => a + (b - a) * k;
  W.seg = (t, a, b) => W.clamp((t - a) / (b - a)); // t를 [a,b] 구간 0~1로
  W.easeOut = (k) => 1 - Math.pow(1 - k, 3);
  W.easeIn = (k) => k * k * k;
  W.easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  W.pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)); // 살짝 튀는 등장

  // 호스트(pipeline/host.html)가 넣는 값: mouth(립싱크 0~2), dur, cues(장면 기준 시각)
  W.ctx = () => Object.assign({ mouth: 0, dur: 3, cues: [] }, root.CTX || {});
  W.lip = (fallback = null) => { const m = W.ctx().mouth; return m > 0 ? m : fallback; };
  W.cueStart = (i, dflt) => { const c = W.ctx().cues[i]; return c ? c.start : dflt; };

  W.stage = (svg) => { document.getElementById("stage").innerHTML = svg; };
  W.camera = (inner, zoom = 1, cx = 540, cy = 960, dx = 0, dy = 0) =>
    `<g transform="translate(${cx + dx} ${cy + dy}) scale(${zoom}) translate(${-cx} ${-cy})">${inner}</g>`;
  W.text = (x, y, str, size, fill = P.white, o = {}) =>
    `<text x="${x}" y="${y}" font-family="Pretendard" font-weight="800" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || "middle"}" ` +
    `stroke="${o.stroke || C.line}" stroke-width="${o.sw === undefined ? size * 0.16 : o.sw}" paint-order="stroke" stroke-linejoin="round" ` +
    `${o.opacity !== undefined ? `opacity="${o.opacity}"` : ""} ${o.transform ? `transform="${o.transform}"` : ""}>${str}</text>`;

  W.sky = (id, top, bottom) =>
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>` +
    `<rect width="1080" height="1920" fill="url(#${id})"/>`;

  const STARS = [[90,260,4],[210,180,3],[330,330,5],[470,220,3],[610,300,4],[760,200,3],[880,340,4],[1000,250,3],
    [150,480,3],[400,520,4],[690,470,3],[940,560,3],[60,700,3],[280,760,4],[560,690,3],[820,760,4],[1020,860,3]];
  W.stars = (t, opacity = 1, maxY = 2000) => STARS.filter((s) => s[1] < maxY).map(([x, y, r], i) => {
    const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7);
    return `<g transform="translate(${x} ${y}) scale(${r / 4})" opacity="${(tw * opacity).toFixed(3)}"><path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z" fill="${P.gold}"/></g>`;
  }).join("");

  W.night = (t) => W.sky("night", P.nightTop, P.nightBottom) + W.stars(t);

  // 시골 집 방: 나무 벽, 창문, 짚 침대, 바닥
  W.room = (t, o = {}) => {
    let s = `<rect width="1080" height="1920" fill="${P.wood}"/>`;
    for (let x = 0; x < 1080; x += 135) s += `<rect x="${x}" y="0" width="135" height="1920" fill="${(x / 135) % 2 ? P.wood : "#C29A75"}"/><line x1="${x}" y1="0" x2="${x}" y2="1920" stroke="${P.woodDark}" stroke-width="6"/>`;
    // 창문
    const wx = o.windowX === undefined ? 600 : o.windowX, wy = 330;
    s += `<rect x="${wx}" y="${wy}" width="300" height="340" rx="16" fill="${P.nightTop}" stroke="${C.line}" stroke-width="10"/>`;
    s += `<g><clipPath id="win"><rect x="${wx}" y="${wy}" width="300" height="340" rx="16"/></clipPath><g clip-path="url(#win)">` +
      `<rect x="${wx}" y="${wy}" width="300" height="340" fill="url(#roomsky)"/>` + (o.windowInner || `<circle cx="${wx + 200}" cy="${wy + 100}" r="44" fill="${P.glow}"/><circle cx="${wx + 220}" cy="${wy + 88}" r="38" fill="${P.nightTop}"/>`) + `</g></g>`;
    s = `<defs><linearGradient id="roomsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.nightTop}"/><stop offset="1" stop-color="${P.nightBottom}"/></linearGradient></defs>` + s;
    s += `<path d="M${wx + 150} ${wy} V${wy + 340} M${wx} ${wy + 170} H${wx + 300}" stroke="${C.line}" stroke-width="10"/>`;
    // 바닥
    s += `<rect x="0" y="1150" width="1080" height="770" fill="${P.floor}"/><line x1="0" y1="1150" x2="1080" y2="1150" stroke="${C.line}" stroke-width="8"/>`;
    if (o.bed !== false) {
      s += `<rect x="40" y="1010" width="360" height="120" rx="20" fill="${P.straw}" stroke="${C.line}" stroke-width="8"/>` +
        `<rect x="40" y="1110" width="360" height="40" rx="8" fill="${P.woodDark}" stroke="${C.line}" stroke-width="8"/>` +
        `<path d="M70 1040 l30 -14 M150 1050 l34 -16 M250 1036 l30 -12 M330 1052 l28 -14" stroke="#C9A24A" stroke-width="6" stroke-linecap="round"/>`;
    }
    return s;
  };

  // 밤 들판
  W.field = (t, o = {}) => {
    let s = W.sky("fieldsky", o.top || P.nightTop, o.bottom || P.nightBottom) + W.stars(t, 1, 1000);
    s += `<path d="M0 1040 Q270 940 560 1010 T1080 980 V1920 H0 Z" fill="${P.hillFar}"/>`;
    s += `<path d="M0 1120 Q300 1060 600 1110 T1080 1090 V1920 H0 Z" fill="${P.hill}" stroke="${C.line}" stroke-width="8"/>`;
    [[120, 1150], [380, 1180], [700, 1160], [900, 1210]].forEach(([x, y]) => {
      s += `<path d="M${x} ${y} l10 -30 l8 30 l10 -24 l8 24" fill="none" stroke="#4E4A8A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    return s;
  };

  // 마왕 실루엣 (창작 디자인: 망토 + 굽은 뿔 두 개 + 붉은 눈). crumble 0~1로 부서진다.
  const SHARDS = [[-160,-300,-1.3,-1.6],[140,-320,1.2,-1.8],[-220,-80,-1.8,-0.6],[230,-60,1.9,-0.4],[-120,120,-1.1,0.9],[150,140,1.3,1.1],[0,-420,0.2,-2.2],[-260,180,-2.0,1.2],[270,200,2.1,1.3],[0,60,0.1,1.6]];
  W.demonKing = (x, y, s, crumble = 0, eye = 1) => {
    const body = `<path d="M-260 260 Q-220 -120 -110 -260 Q0 -330 110 -260 Q220 -120 260 260 Z" fill="${P.demon}"/>` +
      `<path d="M-90 -270 Q-200 -360 -170 -470 Q-150 -380 -60 -320 Z" fill="${P.demon}"/>` +
      `<path d="M90 -270 Q200 -360 170 -470 Q150 -380 60 -320 Z" fill="${P.demon}"/>` +
      `<path d="M-70 -170 L-25 -150 L-70 -135 Z M70 -170 L25 -150 L70 -135 Z" fill="${P.demonEye}" opacity="${eye}"/>`;
    if (crumble <= 0) return `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
    const k = W.easeOut(crumble);
    let out = `<g transform="translate(${x} ${y}) scale(${s})"><g opacity="${1 - k}">${body}</g>`;
    SHARDS.forEach(([sx, sy, vx, vy], i) => {
      const d = 380 * k;
      out += `<rect x="${sx + vx * d - 26}" y="${sy + vy * d - 26}" width="52" height="52" fill="${P.demon}" opacity="${1 - k}" transform="rotate(${k * 200 * (i % 2 ? 1 : -1)} ${sx + vx * d} ${sy + vy * d})"/>`;
    });
    return out + `</g>`;
  };

  W.burst = (x, y, r, color = P.gold, opacity = 1, rays = 12, rot = 0) => {
    let d = "";
    for (let i = 0; i < rays * 2; i++) {
      const a = (Math.PI * i) / rays + (rot * Math.PI) / 180, rr = i % 2 ? r * 0.45 : r;
      d += `${i ? "L" : "M"}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)} `;
    }
    return `<path d="${d}Z" fill="${color}" opacity="${opacity}"/>`;
  };

  // 마법진: 동심원 + 별 + 룬 눈금. squash<1이면 바닥에 누운 원.
  W.magicCircle = (x, y, r, rot, alpha = 1, squash = 1, color = P.gold) => {
    let g = `<circle r="${r}" fill="none" stroke="${color}" stroke-width="10"/><circle r="${r * 0.78}" fill="none" stroke="${color}" stroke-width="5"/>`;
    let star = "";
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      star += `${i ? "L" : "M"}${(Math.cos(a) * r * 0.76).toFixed(1)} ${(Math.sin(a) * r * 0.76).toFixed(1)} `;
    }
    g += `<path d="${star}Z" fill="none" stroke="${color}" stroke-width="6" stroke-linejoin="round"/>`;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      g += `<line x1="${(Math.cos(a) * r * 0.82).toFixed(1)}" y1="${(Math.sin(a) * r * 0.82).toFixed(1)}" x2="${(Math.cos(a) * r * 0.95).toFixed(1)}" y2="${(Math.sin(a) * r * 0.95).toFixed(1)}" stroke="${color}" stroke-width="6"/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(1 ${squash}) rotate(${rot})" opacity="${alpha}">${g}</g>`;
  };

  W.acorn = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    `<path d="M-26 -4 Q-28 36 0 48 Q28 36 26 -4 Z" fill="#C27C3E" stroke="${C.line}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M-32 -2 Q-30 -30 0 -32 Q30 -30 32 -2 Q0 8 -32 -2 Z" fill="#7A5230" stroke="${C.line}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M0 -32 q4 -12 12 -16" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>` +
    `<ellipse cx="-10" cy="16" rx="5" ry="10" fill="#E3A56A"/></g>`;

  W.candle = (x, y, s, t) => {
    const f = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3);
    return `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<rect x="-14" y="-40" width="28" height="40" rx="4" fill="#F1E6D0" stroke="${C.line}" stroke-width="5"/>` +
      `<path d="M0 -44 Q-10 ${-58 * f} 0 ${-76 * f} Q10 ${-58 * f} 0 -44 Z" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/></g>`;
  };

  // 마나 게이지
  W.gauge = (x, y, w, level, label, color = P.gold) =>
    `<rect x="${x}" y="${y}" width="${w}" height="56" rx="28" fill="${C.line}" opacity="0.85"/>` +
    `<rect x="${x + 8}" y="${y + 8}" width="${Math.max(18, (w - 16) * level)}" height="40" rx="20" fill="${color}"/>` +
    W.text(x, y - 18, label, 40, P.white, { anchor: "start" });

  W.tears = (x, y, s, t) => {
    const k = (t * 1.6) % 1;
    return `<path transform="translate(${x} ${y + k * 60 * s}) scale(${s})" d="M0 0 q-8 14 0 18 q8 -4 0 -18 Z" fill="#8FD3FF" stroke="${C.line}" stroke-width="3" opacity="${1 - k}"/>`;
  };

  // 머리 위를 도는 작은 별 (얼얼함)
  W.dizzy = (x, y, r, t) => [0, 1, 2].map((i) => {
    const a = t * 5 + (i * Math.PI * 2) / 3;
    return `<g transform="translate(${x + Math.cos(a) * r} ${y + Math.sin(a) * r * 0.35}) scale(1.6)"><path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z" fill="${P.gold}" stroke="${C.line}" stroke-width="2"/></g>`;
  }).join("");

  W.flash = (opacity, color = P.white) => (opacity > 0 ? `<rect width="1080" height="1920" fill="${color}" opacity="${W.clamp(opacity).toFixed(3)}"/>` : "");

  root.W = W;
})(typeof window !== "undefined" ? window : globalThis);
// ===== 연출 도우미 v2 (2026-10-30 영주 승인, improvements.md 7번): 빛·질감·깊이. 전부 순수 함수. =====
// defs2()를 장면 맨 앞에 넣어야 blur·vig·wood2 가 동작한다. field2/room2 가 field/room 을 대체한다(옛것은 호환용으로 남김).
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B" };
  // 공통 defs: 흐림 필터, 비네트, 나무결 패턴. 장면 맨 앞에 한 번 넣는다.
  W.defs2 = (wood = "#C9A27E", woodDark = "#A9805C") =>
    `<defs>` +
    `<filter id="blur6" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>` +
    `<filter id="blur18" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="18"/></filter>` +
    `<filter id="blur40" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="40"/></filter>` +
    `<radialGradient id="vig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></radialGradient>` +
    `<pattern id="wood2" width="135" height="420" patternUnits="userSpaceOnUse">` +
      `<rect width="135" height="420" fill="${wood}"/>` +
      `<path d="M18 0 q6 90 -4 200 q-8 110 6 220 M64 0 q-8 120 4 230 q10 100 -6 190 M108 0 q8 80 -2 190 q-10 120 4 230" fill="none" stroke="${woodDark}" stroke-width="3" opacity="0.55"/>` +
      `<ellipse cx="40" cy="300" rx="9" ry="14" fill="none" stroke="${woodDark}" stroke-width="3" opacity="0.6"/><ellipse cx="40" cy="300" rx="4" ry="7" fill="${woodDark}" opacity="0.5"/>` +
      `<line x1="0" y1="0" x2="0" y2="420" stroke="${woodDark}" stroke-width="7"/>` +
    `</pattern>` +
    `</defs>`;
  W.vignette = (o = 1) => `<rect width="1080" height="1920" fill="url(#vig)" opacity="${o}"/>`;
  // 발광 점: 흐린 원 두 겹
  W.glow = (x, y, r, color = P.glow, o = 0.8) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${(o * 0.5).toFixed(3)}" filter="url(#blur40)"/>` +
    `<circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="${color}" opacity="${(o * 0.7).toFixed(3)}" filter="url(#blur18)"/>`;
  // 광륜 있는 별
  W.stars2 = (t, opacity = 1, maxY = 1000) => {
    const S = [[90,260,4],[210,180,3],[330,330,5],[470,220,3],[610,300,4],[760,200,3],[880,340,4],[1000,250,3],[150,480,3],[400,520,4],[690,470,3],[940,560,3],[60,700,3],[280,760,4],[560,690,3],[820,760,4],[1020,860,3],[130,900,2],[720,880,2],[360,620,2],[900,120,2]];
    return S.filter((s) => s[1] < maxY).map(([x, y, r], i) => {
      const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7), o = (tw * opacity).toFixed(3);
      return `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="${P.glow}" opacity="${(tw * opacity * 0.35).toFixed(3)}" filter="url(#blur6)"/>` +
        `<g transform="translate(${x} ${y}) scale(${r / 4})" opacity="${o}"><path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z" fill="${P.glow}"/></g>`;
    }).join("");
  };
  // 깊이 있는 밤 들판: 하늘 그라데이션 + 달 + 먼 산 3겹(대기 원근) + 풀·꽃 + 전경 풀 실루엣. k = 금빛 정도(0~1)
  W.field2 = (t, k = 0, o = {}) => {
    const top = o.top || "#1B1A3F", mid = o.mid || "#3A3478", bottom = o.bottom || "#6A5FB8";
    let s = `<defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>` +
      `<linearGradient id="gold2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC94D" stop-opacity="${(0.9 * k).toFixed(3)}"/><stop offset="0.6" stop-color="#FFE9A8" stop-opacity="${(0.5 * k).toFixed(3)}"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#sky2)"/>`;
    s += W.stars2(t, 1 - 0.6 * k, 1000);
    s += `<rect width="1080" height="1920" fill="url(#gold2)"/>`;
    // 먼 산 (멀수록 밝고 푸르게)
    s += `<path d="M0 1010 Q180 900 360 980 T720 960 T1080 940 V1920 H0 Z" fill="#5A52A8" opacity="0.9"/>`;
    s += `<path d="M0 1060 Q250 960 520 1040 T1080 1010 V1920 H0 Z" fill="#453E8E"/>`;
    s += `<path d="M0 1120 Q300 1060 600 1110 T1080 1090 V1920 H0 Z" fill="${o.hill || "#2F2D5E"}" stroke="${C.line}" stroke-width="8"/>`;
    // 풀·꽃
    const TUFT = [[120,1150],[380,1180],[700,1160],[900,1210],[240,1230],[560,1250],[820,1300],[60,1320]];
    TUFT.forEach(([x, y]) => { s += `<path d="M${x} ${y} l10 -30 l8 30 l10 -24 l8 24" fill="none" stroke="#4E4A8A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; });
    [[180,1200],[640,1215],[960,1260],[420,1290]].forEach(([x, y], i) => {
      s += `<g transform="translate(${x} ${y})"><circle r="9" fill="#FFF3DC"/><circle r="4" fill="#FFD166"/></g>`;
    });
    // 전경 풀 실루엣(아래쪽 비우지 않기)
    s += `<path d="M0 1700 q60 -90 110 0 q40 -120 90 0 q50 -70 100 0 q60 -140 120 0 q40 -80 90 0 q60 -110 120 0 q50 -70 100 0 q60 -130 120 0 q40 -90 100 0 q30 -60 60 0 V1920 H0 Z" fill="#1E1C44" opacity="0.9"/>`;
    return s;
  };
  // 질감 있는 방: 나무결 벽 + 창문 + 랜턴 빛 + 선반·책 + 러그 + 바닥 널
  W.room2 = (t, o = {}) => {
    const wx = o.windowX === undefined ? 640 : o.windowX, wy = 330;
    let s = `<rect width="1080" height="1920" fill="url(#wood2)"/>`;
    // 벽 윗쪽 어두운 그라데이션(천장 그림자)
    s += `<defs><linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="roomsky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1A3F"/><stop offset="1" stop-color="#5E54A8"/></linearGradient></defs>` +
      `<rect width="1080" height="420" fill="url(#ceil)"/>`;
    // 창문
    if (wx < 1080) {
      s += `<rect x="${wx - 14}" y="${wy - 14}" width="328" height="368" rx="20" fill="#8C6A50" stroke="${C.line}" stroke-width="8"/>`;
      s += `<rect x="${wx}" y="${wy}" width="300" height="340" rx="12" fill="url(#roomsky2)" stroke="${C.line}" stroke-width="8"/>`;
      s += `<circle cx="${wx + 210}" cy="${wy + 90}" r="48" fill="${P.glow}" opacity="0.5" filter="url(#blur18)"/><circle cx="${wx + 200}" cy="${wy + 100}" r="40" fill="${P.glow}"/><circle cx="${wx + 220}" cy="${wy + 88}" r="34" fill="#1B1A3F"/>`;
      [[wx + 40, wy + 60], [wx + 90, wy + 250], [wx + 250, wy + 290], [wx + 150, wy + 40]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="3" fill="${P.glow}"/>`; });
      s += `<path d="M${wx + 150} ${wy} V${wy + 340} M${wx} ${wy + 170} H${wx + 300}" stroke="${C.line}" stroke-width="10"/>`;
    }
    // 선반 + 책·병
    const sx = o.shelfX === undefined ? 90 : o.shelfX, sy = 560;
    s += `<rect x="${sx}" y="${sy}" width="300" height="22" rx="6" fill="#7A5230" stroke="${C.line}" stroke-width="6"/>`;
    [["#7B5CD6", 34, 92], ["#E8613C", 26, 70], ["#2A9D8F", 30, 84], ["#FFD166", 24, 60]].forEach(([c, w, h], i) => {
      const x = sx + 20 + i * 44; s += `<rect x="${x}" y="${sy - h}" width="${w}" height="${h}" rx="4" fill="${c}" stroke="${C.line}" stroke-width="5"/>`;
    });
    s += `<path d="M${sx + 230} ${sy} v-60 q0 -22 18 -22 q18 0 18 22 v60 Z" fill="#8FD3FF" stroke="${C.line}" stroke-width="5" opacity="0.9"/>`;
    // 랜턴(줄에 매달림) + 따뜻한 빛
    const lx = o.lanternX === undefined ? 930 : o.lanternX, ly = 520, f = 1 + 0.05 * Math.sin(t * 9);
    s += W.glow(lx, ly + 30, 260 * f, "#FFB347", 0.55);
    s += `<line x1="${lx}" y1="0" x2="${lx}" y2="${ly - 60}" stroke="${C.line}" stroke-width="6"/>`;
    s += `<path d="M${lx - 30} ${ly - 60} h60 l10 20 h-80 Z" fill="#4A3B2A" stroke="${C.line}" stroke-width="5"/>`;
    s += `<rect x="${lx - 26}" y="${ly - 40}" width="52" height="80" rx="8" fill="#FFD166" stroke="${C.line}" stroke-width="5"/>`;
    s += `<path d="M${lx} ${ly + 20} q-10 -16 0 -34 q10 18 0 34 Z" fill="#FFF3C4"/>`;
    s += `<rect x="${lx - 32}" y="${ly + 40}" width="64" height="14" rx="4" fill="#4A3B2A" stroke="${C.line}" stroke-width="5"/>`;
    // 바닥
    s += `<rect x="0" y="1150" width="1080" height="770" fill="#8C6A50"/><line x1="0" y1="1150" x2="1080" y2="1150" stroke="${C.line}" stroke-width="8"/>`;
    for (let y = 1230; y < 1920; y += 90) s += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="#6E5240" stroke-width="4"/>`;
    s += `<rect x="0" y="1150" width="1080" height="770" fill="#000" opacity="0.12"/>`;
    // 러그
    s += `<ellipse cx="540" cy="1560" rx="380" ry="120" fill="#7B5CD6" opacity="0.55" stroke="${C.line}" stroke-width="6"/><ellipse cx="540" cy="1560" rx="280" ry="80" fill="none" stroke="#FFD166" stroke-width="6" opacity="0.7"/>`;
    return s;
  };
  // 발광 글자: 흐린 금빛 뒤판 + 본체 + 밝은 윗선
  W.textGlow = (x, y, str, size, fill = P.gold, o = {}) =>
    `<text x="${x}" y="${y}" font-family="Pretendard" font-weight="800" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || "middle"}" opacity="${o.glow === undefined ? 0.85 : o.glow}" filter="url(#blur18)" ${o.transform ? `transform="${o.transform}"` : ""}>${str}</text>` +
    W.text(x, y, str, size, fill, o) +
    `<text x="${x}" y="${y - 3}" font-family="Pretendard" font-weight="800" font-size="${size}" fill="#FFF8DC" text-anchor="${o.anchor || "middle"}" opacity="${(0.35 * (o.opacity === undefined ? 1 : o.opacity)).toFixed(3)}" ${o.transform ? `transform="${o.transform}"` : ""}>${str}</text>`;
  // 빛 기둥
  W.lightColumn = (x, yTop, yBot, wTop, wBot, color = P.glow, o = 0.35) =>
    `<path d="M${x - wTop} ${yTop} L${x + wTop} ${yTop} L${x + wBot} ${yBot} L${x - wBot} ${yBot} Z" fill="${color}" opacity="${o}" filter="url(#blur18)"/>`;
  // 떠오르는 반짝이 입자(결정적)
  W.sparks = (t, cx, cy, n = 14, spread = 420, color = P.gold) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const ph = (t * 0.35 + i * 0.173) % 1, x = cx + Math.sin(i * 2.4) * spread + Math.sin(t * 2 + i) * 12, y = cy - ph * 700, r = 4 + (i % 3) * 3;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}" opacity="${(1 - ph).toFixed(2)}"/>`;
    }
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== 2화 소품 (학당): 교실·칠판·선생님 손·옆자리 아이 실루엣·성냥·시험지·공책. 전부 순수 함수. defs2() 필요. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B" };
  // 교실: 회벽 + 창문(낮) + 칠판 + 책상 줄 + 바닥. o.board=false 면 칠판 없음, o.boards=3 이면 칠판 3개
  W.classroom = (t, o = {}) => {
    let s = `<defs><linearGradient id="wallc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9D3C4"/><stop offset="1" stop-color="#EDE7D8"/></linearGradient>` +
      `<linearGradient id="dayc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset="1" stop-color="#D6F0FF"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#wallc)"/>`;
    s += `<rect width="1080" height="360" fill="#000" opacity="0.08"/>`;
    // 창문(왼쪽 위) + 햇빛
    if (o.window !== false) {
      s += `<rect x="60" y="400" width="250" height="300" rx="14" fill="url(#dayc)" stroke="${C.line}" stroke-width="10"/>` +
        `<path d="M185 400 V700 M60 550 H310" stroke="${C.line}" stroke-width="8"/>` +
        `<circle cx="120" cy="470" r="30" fill="#FFF3C4" opacity="0.9"/>` +
        W.glow(185, 560, 220, "#FFF3C4", 0.35);
    }
    // 칠판
    const boards = o.boards || (o.board === false ? 0 : 1);
    for (let i = 0; i < boards; i++) {
      const bx = boards === 1 ? 380 : 40 + i * 345, bw = boards === 1 ? 640 : 320, by = o.boardY || 380, bh = o.boardH || 520;
      s += `<rect x="${bx - 14}" y="${by - 14}" width="${bw + 28}" height="${bh + 28}" rx="14" fill="#8C6A50" stroke="${C.line}" stroke-width="8"/>` +
        `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="#2F4F3F"/>` +
        `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="#000" opacity="0.12"/>` +
        `<rect x="${bx + 20}" y="${by + bh - 8}" width="${bw - 40}" height="16" rx="6" fill="#A9805C" stroke="${C.line}" stroke-width="5"/>`;
    }
    if (o.tint) s += `<rect width="1080" height="1920" fill="${o.tint}" opacity="${o.tintOpacity === undefined ? 0.18 : o.tintOpacity}"/>`;
    // 책상 줄(뒤쪽 두 줄, 작게) + 바닥
    s += `<rect x="0" y="1150" width="1080" height="770" fill="#B08D6A"/><line x1="0" y1="1150" x2="1080" y2="1150" stroke="${C.line}" stroke-width="8"/>`;
    for (let y = 1230; y < 1920; y += 90) s += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="#8C6A50" stroke-width="4" opacity="0.7"/>`;
    [[120, 1000], [760, 1000]].forEach(([x, y]) => {
      if (o.deskBack === false) return;
      s += `<rect x="${x}" y="${y}" width="220" height="40" rx="8" fill="#C9A27E" stroke="${C.line}" stroke-width="7"/>` +
        `<rect x="${x + 16}" y="${y + 40}" width="18" height="110" fill="#A9805C" stroke="${C.line}" stroke-width="5"/><rect x="${x + 186}" y="${y + 40}" width="18" height="110" fill="#A9805C" stroke="${C.line}" stroke-width="5"/>`;
    });
    return s;
  };
  // 책상(앞쪽, 큰 것). x,y = 상판 왼쪽 위
  W.desk = (x, y, w = 640, h = 48) =>
    `<rect x="${x}" y="${y + h}" width="${w}" height="400" fill="#A9805C" opacity="0.35"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#C9A27E" stroke="${C.line}" stroke-width="8"/>` +
    `<rect x="${x + 24}" y="${y + h}" width="26" height="${1150 - y - h}" fill="#A9805C" stroke="${C.line}" stroke-width="6"/><rect x="${x + w - 50}" y="${y + h}" width="26" height="${1150 - y - h}" fill="#A9805C" stroke="${C.line}" stroke-width="6"/>`;
  // 칠판 글씨(분필): 흰색, 외곽선 없음, 살짝 기울임. lines = [[text, size], ...], n = 보이는 글자 수(전체 문자열 기준)
  W.chalk = (x, y, lines, n = 1e9, color = "#F4F1E8") => {
    let s = "", used = 0;
    lines.forEach(([txt, size], i) => {
      const take = Math.max(0, Math.min(txt.length, n - used)); used += txt.length;
      if (take > 0) s += `<text x="${x}" y="${y + i * size * 1.45}" font-family="Pretendard" font-weight="700" font-size="${size}" fill="${color}" opacity="0.92" transform="rotate(-1.5 ${x} ${y})">${txt.slice(0, take)}</text>`;
    });
    return s;
  };
  // 선생님 손(오른쪽 프레임 밖에서 들어옴): 소매 + 손, item = 'candle' | 'pointer' | 'stamp' | null. k = 들어온 정도 0~1
  W.teacherHand = (x, y, k = 1, item = null, t = 0) => {
    const dx = (1 - k) * 420;
    let s = `<g transform="translate(${dx} 0)">` +
      `<path d="M${x + 60} ${y - 70} L1200 ${y - 110} L1200 ${y + 30} L${x + 60} ${y + 40} Z" fill="#6B7FA6" stroke="${C.line}" stroke-width="8" stroke-linejoin="round"/>` +
      `<ellipse cx="${x}" cy="${y}" rx="64" ry="50" fill="#FFE0C7" stroke="${C.line}" stroke-width="8"/>` +
      `<path d="M${x - 50} ${y - 30} q-30 -10 -24 14 M${x - 54} ${y + 2} q-30 -4 -22 16" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
    if (item === "candle") s += W.candle(x - 40, y + 60, 2.2, t);
    if (item === "pointer") s += `<line x1="${x - 40}" y1="${y - 10}" x2="${x - 330}" y2="${y + 120}" stroke="${C.line}" stroke-width="18" stroke-linecap="round"/><line x1="${x - 40}" y1="${y - 10}" x2="${x - 330}" y2="${y + 120}" stroke="#8C5A3C" stroke-width="9" stroke-linecap="round"/>`;
    if (item === "stamp") s += `<rect x="${x - 36}" y="${y + 30}" width="72" height="60" rx="8" fill="#8C5A3C" stroke="${C.line}" stroke-width="7"/><rect x="${x - 46}" y="${y + 86}" width="92" height="22" rx="4" fill="#E85D75" stroke="${C.line}" stroke-width="6"/>`;
    return s + `</g>`;
  };
  // 옆자리 아이 뒷모습 실루엣(시트 불필요): 갈색 더벅머리 + 초록 셔츠, 책상 앞. x,y = 발 사이 바닥
  W.classmateBack = (x, y, s = 1, armUp = 0) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<rect x="-20" y="-70" width="40" height="70" rx="8" fill="#3A3A5C" stroke="${C.line}" stroke-width="7"/>` +
    `<path d="M-64 -70 L64 -70 L54 -200 Q0 -214 -54 -200 Z" fill="#3E8A65" stroke="${C.line}" stroke-width="8" stroke-linejoin="round"/>` +
    `<g transform="rotate(${-70 * armUp} 46 -190)"><path d="M46 -190 L92 -120" stroke="${C.line}" stroke-width="30" stroke-linecap="round"/><path d="M46 -190 L92 -120" stroke="#3E8A65" stroke-width="16" stroke-linecap="round"/><circle cx="94" cy="-118" r="14" fill="#FFE0C7" stroke="${C.line}" stroke-width="6"/></g>` +
    `<circle cx="0" cy="-262" r="68" fill="#FFE0C7" stroke="${C.line}" stroke-width="8"/>` +
    `<path d="M-74 -262 C-80 -352 80 -352 74 -262 L70 -230 Q40 -246 20 -226 Q0 -250 -20 -226 Q-40 -246 -70 -230 Z" fill="#7A5230" stroke="${C.line}" stroke-width="8" stroke-linejoin="round"/>` +
    `</g>`;
  // 성냥: 막대 + 머리, flame 0~1 (불꽃 크기), 큰 클로즈업용
  W.match = (x, y, s = 1, flame = 0, t = 0) => {
    const f = flame * (1 + 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 9.5));
    let out = `<g transform="translate(${x} ${y}) scale(${s})">`;
    if (flame > 0) out += `<ellipse cx="0" cy="${-120 * f}" rx="${90 * f}" ry="${150 * f}" fill="#FFB347" opacity="0.5" filter="url(#blur40)"/>`;
    out += `<rect x="-14" y="0" width="28" height="260" rx="6" fill="#E3C9A8" stroke="${C.line}" stroke-width="7"/>` +
      `<ellipse cx="0" cy="0" rx="26" ry="34" fill="#C0392B" stroke="${C.line}" stroke-width="7"/>`;
    if (flame > 0) out += `<path d="M0 -10 Q-${70 * f} -${110 * f} 0 -${230 * f} Q${70 * f} -${110 * f} 0 -10 Z" fill="#FFB347" stroke="${C.line}" stroke-width="6" stroke-linejoin="round"/>` +
      `<path d="M0 -20 Q-${34 * f} -${80 * f} 0 -${150 * f} Q${34 * f} -${80 * f} 0 -20 Z" fill="#FFE9A8"/>`;
    return out + `</g>`;
  };
  // 시험지: 종이 + 줄 + 제목, stamp 0~1 (0점 도장), note = 선생님 메모
  W.testPaper = (x, y, w, h, stamp = 0, note = "", tilt = -3) =>
    `<g transform="rotate(${tilt} ${x + w / 2} ${y + h / 2})">` +
    `<rect x="${x + 10}" y="${y + 12}" width="${w}" height="${h}" rx="6" fill="#000" opacity="0.18"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#FFF8E7" stroke="${C.line}" stroke-width="8"/>` +
    [1, 2, 3, 4, 5, 6].map((i) => `<line x1="${x + 40}" y1="${y + 120 + i * 58}" x2="${x + w - 40}" y2="${y + 120 + i * 58}" stroke="#C9C0B0" stroke-width="3"/>`).join("") +
    `<text x="${x + 40}" y="${y + 90}" font-family="Pretendard" font-weight="800" font-size="40" fill="${C.line}">TEST: LIGHT A CANDLE</text>` +
    (stamp > 0 ? `<g transform="translate(${x + w - 170} ${y + 230}) rotate(-14) scale(${stamp})"><circle r="110" fill="none" stroke="#E85D75" stroke-width="14"/><text y="46" font-family="Pretendard" font-weight="800" font-size="150" fill="#E85D75" text-anchor="middle">0</text></g>` : "") +
    (note ? `<text x="${x + 40}" y="${y + h - 50}" font-family="Pretendard" font-weight="700" font-size="46" fill="#E85D75" transform="rotate(-2 ${x + 40} ${y + h - 50})">${note}</text>` : "") +
    `</g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== 3화 소품 (마나 수련): 모여드는 마나 입자·클로즈업 손·초시계. 전부 순수 함수. defs2() 필요. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B" };
  // 주변에서 중심으로 빨려 드는 마나 입자(들숨). k = 세기 0~1
  W.manaInflow = (t, cx, cy, k = 1, n = 18, R = 420, color = "#B9A9F5") => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const ph = (t * 0.55 + i / n) % 1, a = i * 2.39996, r = R * (1 - ph);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.75, rr = 5 + (i % 3) * 3;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr * 2.2}" fill="${color}" opacity="${(0.25 * k * ph).toFixed(3)}" filter="url(#blur6)"/>` +
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}" fill="${color}" opacity="${(0.85 * k * ph).toFixed(3)}"/>`;
    }
    return s;
  };
  // 클로즈업 벙어리장갑 손(아래에서 올라옴) + 손끝 위 작은 빛. x,y = 손끝, light 0~1, sc = 크기
  W.bigHand = (x, y, sc = 1, light = 0, t = 0, robe = "#7B5CD6", star = "#FFD166", skin = "#FFE0C7") => {
    const f = 1 + 0.06 * Math.sin(t * 7);
    let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
    // 소매(아래로 넓어짐) + 별빛 소맷단
    s += `<path d="M-130 900 L-110 190 L120 190 L170 900 Z" fill="${robe}" stroke="${C.line}" stroke-width="12" stroke-linejoin="round"/>`;
    s += `<path d="M-118 200 Q5 230 128 200" fill="none" stroke="${star}" stroke-width="16" stroke-linecap="round"/>`;
    s += `<path d="M-40 300 Q-50 520 -60 820 M60 300 Q76 520 96 820" fill="none" stroke="#5E45B5" stroke-width="6" stroke-linecap="round"/>`;
    // 세운 검지(주먹 뒤에서 위로)
    s += `<rect x="-6" y="-150" width="58" height="190" rx="29" fill="${skin}" stroke="${C.line}" stroke-width="12"/>`;
    s += `<path d="M8 -112 q14 -6 26 0" fill="none" stroke="#F4A7A0" stroke-width="6" stroke-linecap="round"/>`;
    // 주먹 + 접힌 손가락 마디 + 엄지
    s += `<path d="M-96 60 Q-104 -6 -50 -14 L54 -14 Q104 -10 104 60 Q106 170 4 182 Q-98 176 -96 60 Z" fill="${skin}" stroke="${C.line}" stroke-width="12" stroke-linejoin="round"/>`;
    s += `<path d="M-84 30 Q-60 18 -40 30 M-40 30 Q-16 18 4 30" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="M-92 90 Q-40 66 22 92 Q40 104 22 118 Q-30 126 -90 118" fill="${skin}" stroke="${C.line}" stroke-width="10" stroke-linejoin="round"/>`;
    s += `<ellipse cx="60" cy="120" rx="18" ry="10" fill="#F4A7A0" opacity="0.6"/>`;
    s += `</g>`;
    if (light > 0) {
      const L = light * f, lx = x + 23 * sc, ly = y - 200 * sc;   // 검지 끝 위
      s += W.glow(lx, ly, 260 * L * sc, "#FFF3C4", 0.9 * light) +
        `<circle cx="${lx}" cy="${ly}" r="${46 * L * sc}" fill="#FFF3C4" opacity="${(0.95 * light).toFixed(3)}"/>` +
        `<circle cx="${lx}" cy="${ly}" r="${22 * L * sc}" fill="#FFFFFF" opacity="${light.toFixed(3)}"/>`;
      for (let i = 0; i < 4; i++) {
        const a = t * 1.3 + i * 1.57, r = 110 * sc * L;
        s += `<g transform="translate(${(lx + Math.cos(a) * r).toFixed(1)} ${(ly + Math.sin(a) * r * 0.7).toFixed(1)}) scale(${(0.9 * sc).toFixed(2)})" opacity="${(0.8 * light).toFixed(2)}"><path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z" fill="${P.gold}"/></g>`;
      }
    }
    return s;
  };
  // 초시계: 둥근 몸통 + 단추 + 숫자(textGlow)
  W.stopwatch = (x, y, r, label, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">` + W.glow(0, 0, r * 1.5, "#FFF3C4", 0.25) +
    `<rect x="-22" y="${-r - 46}" width="44" height="34" rx="8" fill="#B9A9F5" stroke="${C.line}" stroke-width="9"/>` +
    `<circle r="${r}" fill="#FFF8E7" stroke="${C.line}" stroke-width="12"/><circle r="${r * 0.86}" fill="none" stroke="#B9A9F5" stroke-width="6"/>` +
    `<path d="M0 0 L0 ${-r * 0.7}" stroke="#E85D75" stroke-width="10" stroke-linecap="round" transform="rotate(18)"/><circle r="12" fill="${C.line}"/></g>` +
    W.textGlow(x, y + r + 130, label, 120, P.gold, { glow: 0.7 * k, opacity: k });
})(typeof window !== "undefined" ? window : globalThis);

// ===== 4화 소품 (마을·수확·폭풍): 옥수수밭·마을 집·마을 사람 뒷모습(시트 불필요)·비·번개·오두막 문·옥수수 바구니. 순수 함수. defs2() 필요. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B" };
  // 옥수수 한 대: 줄기·잎·옥수수. h = 높이, cob 0~1(열매 보임)
  const stalk = (x, y, h, sway, cob = 1, dark = 0) => {
    const g = dark ? "#3E6B3A" : "#5E9A4A", g2 = dark ? "#2F5230" : "#4A8A3E", top = y - h, bx = x + sway;
    let s = `<path d="M${x} ${y} Q${x + sway * 0.4} ${y - h * 0.5} ${bx} ${top}" fill="none" stroke="${C.line}" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M${x} ${y} Q${x + sway * 0.4} ${y - h * 0.5} ${bx} ${top}" fill="none" stroke="${g}" stroke-width="7" stroke-linecap="round"/>`;
    [[0.35, -1], [0.55, 1], [0.75, -1]].forEach(([k, sd]) => {
      const lx = x + sway * k * 0.6, ly = y - h * k;
      s += `<path d="M${lx} ${ly} q${sd * 40} ${-20} ${sd * 70} ${10}" fill="none" stroke="${C.line}" stroke-width="11" stroke-linecap="round"/><path d="M${lx} ${ly} q${sd * 40} ${-20} ${sd * 70} ${10}" fill="none" stroke="${g2}" stroke-width="5" stroke-linecap="round"/>`;
    });
    if (cob > 0) { const cx = x + sway * 0.55 + 14, cy = y - h * 0.62; s += `<ellipse cx="${cx}" cy="${cy}" rx="11" ry="24" fill="${P.gold}" stroke="${C.line}" stroke-width="5" opacity="${cob}"/><path d="M${cx - 12} ${cy + 18} q-6 -20 2 -36" fill="none" stroke="${g2}" stroke-width="6" stroke-linecap="round" opacity="${cob}"/>`; }
    return s;
  };
  // 옥수수밭 줄(앞·뒤 2겹). harvested=1 이면 그루터기만
  W.cornField = (t, y0 = 1110, harvested = 0, o = {}) => {
    let s = "";
    for (let row = 0; row < 2; row++) {
      const y = y0 + row * 70, h = row ? 260 : 200, sc = row ? 1 : 0.8;
      for (let i = 0; i < 9; i++) {
        const x = 40 + i * 125 + (row ? 60 : 0), sway = 14 * Math.sin(t * 1.6 + i * 0.9 + row) * (o.wind || 1);
        if (harvested) s += `<path d="M${x - 10} ${y} l6 -26 l6 26 M${x + 4} ${y} l8 -18" stroke="#8C6A3A" stroke-width="7" stroke-linecap="round"/>`;
        else s += `<g transform="translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})">` + stalk(x, y, h, sway, 1, o.dark ? 1 : 0) + `</g>`;
      }
    }
    return s;
  };
  // 시골 집 한 채(벽·지붕·창·굴뚝). w = 폭
  W.house = (x, y, w = 220, wall = "#E3C9A8", roof = "#A0522D", lit = 0) => {
    const h = w * 0.7;
    return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}" stroke="${C.line}" stroke-width="8"/>` +
      `<path d="M${x - 24} ${y - h} L${x + w / 2} ${y - h - w * 0.45} L${x + w + 24} ${y - h} Z" fill="${roof}" stroke="${C.line}" stroke-width="8" stroke-linejoin="round"/>` +
      `<rect x="${x + w * 0.66}" y="${y - h - w * 0.42}" width="${w * 0.12}" height="${w * 0.26}" fill="#8C6A50" stroke="${C.line}" stroke-width="6"/>` +
      `<rect x="${x + w * 0.14}" y="${y - h * 0.72}" width="${w * 0.24}" height="${w * 0.22}" fill="${lit ? "#FFD166" : "#5E54A8"}" stroke="${C.line}" stroke-width="6"/>` +
      `<rect x="${x + w * 0.56}" y="${y - h * 0.62}" width="${w * 0.26}" height="${h * 0.62}" rx="6" fill="#8C5A3C" stroke="${C.line}" stroke-width="6"/>`;
  };
  // 마을 광장: 하늘(노을/낮) + 집 4채 + 흙바닥 + 우물
  W.village = (t, o = {}) => {
    let s = W.sky("vsky", o.top || "#F2A65A", o.bottom || "#FFE3B0");
    s += W.glow(820, 520, 220, "#FFF3C4", 0.5);
    s += `<path d="M0 900 Q270 840 540 880 T1080 860 V1920 H0 Z" fill="#B9A07A"/>`;
    s += W.house(30, 1060, 230, "#E3C9A8", "#A0522D", o.lit) + W.house(300, 1020, 200, "#D9C3A0", "#7A5230", o.lit) + W.house(560, 1050, 240, "#E8D2B0", "#8C3A2D", o.lit) + W.house(840, 1030, 200, "#DCC4A2", "#6B4A3A", o.lit);
    s += `<rect x="0" y="1060" width="1080" height="860" fill="#C9A87A"/><line x1="0" y1="1060" x2="1080" y2="1060" stroke="${C.line}" stroke-width="8"/>`;
    for (let y = 1140; y < 1920; y += 110) s += `<path d="M0 ${y} Q540 ${y - 20} 1080 ${y}" fill="none" stroke="#B08D6A" stroke-width="5" opacity="0.7"/>`;
    return s;
  };
  // 마을 사람 뒷모습(얼굴 없음): 어른 실루엣. laugh 0~1 이면 어깨가 들썩. hat = 밀짚모자
  W.villagerBack = (x, y, s = 1, body = "#6B8F5A", hair = "#5A3D2B", laugh = 0, t = 0, hat = 0) => {
    const b = laugh ? Math.abs(Math.sin(t * 14)) * 10 * laugh : 0;
    let g = `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<rect x="-30" y="-120" width="26" height="120" rx="10" fill="#3A3A5C" stroke="${C.line}" stroke-width="8"/><rect x="4" y="-120" width="26" height="120" rx="10" fill="#3A3A5C" stroke="${C.line}" stroke-width="8"/>` +
      `<g transform="translate(0 ${-b})"><path d="M-74 -120 L74 -120 L62 -300 Q0 -318 -62 -300 Z" fill="${body}" stroke="${C.line}" stroke-width="9" stroke-linejoin="round"/>` +
      `<path d="M-62 -290 L-92 -150 M62 -290 L92 -150" stroke="${C.line}" stroke-width="30" stroke-linecap="round"/><path d="M-62 -290 L-92 -150 M62 -290 L92 -150" stroke="${body}" stroke-width="16" stroke-linecap="round"/>` +
      `<circle cx="0" cy="-366" r="62" fill="#F2D2B6" stroke="${C.line}" stroke-width="9"/><path d="M-64 -366 C-70 -446 70 -446 64 -366 Q40 -350 0 -356 Q-40 -350 -64 -366 Z" fill="${hair}" stroke="${C.line}" stroke-width="9"/>`;
    if (hat) g += `<ellipse cx="0" cy="-404" rx="104" ry="20" fill="#E8C66A" stroke="${C.line}" stroke-width="8"/><path d="M-52 -406 Q-48 -460 0 -462 Q48 -460 52 -406 Z" fill="#E8C66A" stroke="${C.line}" stroke-width="8"/>`;
    return g + `</g></g>`;
  };
  // 비: 기울어진 빗줄기(결정적). k = 세기
  W.rain = (t, k = 1, color = "#B9D6FF") => {
    let s = "";
    for (let i = 0; i < 90; i++) {
      const x = (i * 137.5) % 1180 - 50, y = ((i * 211 + t * 1700) % 2100) - 100;
      s += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 22).toFixed(0)}" y2="${(y + 70).toFixed(0)}" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity="${(0.55 * k).toFixed(2)}"/>`;
    }
    return s;
  };
  // 번개: 지그재그 + 하늘 번쩍. k 0~1
  W.lightning = (x, y, k = 1) => k <= 0 ? "" :
    `<rect width="1080" height="1920" fill="#E6ECFF" opacity="${(0.35 * k).toFixed(2)}"/>` +
    `<path d="M${x} ${y} l-60 160 l70 -10 l-80 220 l150 -260 l-70 10 l60 -120 Z" fill="#FFF8DC" stroke="${C.line}" stroke-width="6" opacity="${k}"/>` + W.glow(x, y + 180, 220, "#E6ECFF", 0.6 * k);
  // 오두막 문 앞: 나무 벽 + 문 + 계단
  W.cottageDoor = (t, o = {}) => {
    let s = W.sky("dsky", "#BFE3FF", "#FFF3DC") + `<rect x="0" y="0" width="1080" height="1150" fill="url(#wood2)"/>`;
    s += `<rect x="290" y="420" width="420" height="730" rx="14" fill="#8C5A3C" stroke="${C.line}" stroke-width="12"/>`;
    s += `<path d="M330 460 V1110 M430 460 V1110 M530 460 V1110 M630 460 V1110" stroke="#6E4630" stroke-width="6"/><circle cx="660" cy="800" r="16" fill="${P.gold}" stroke="${C.line}" stroke-width="6"/>`;
    s += `<rect x="250" y="1150" width="500" height="40" rx="6" fill="#A9805C" stroke="${C.line}" stroke-width="8"/><rect x="0" y="1190" width="1080" height="730" fill="#9C8B6A"/><line x1="0" y1="1190" x2="1080" y2="1190" stroke="${C.line}" stroke-width="8"/>`;
    s += W.glow(900, 300, 260, "#FFF3C4", 0.35);
    return s;
  };
  // 옥수수 바구니: 엮은 바구니 + 옥수수 여러 개 + 선택 쪽지
  W.cornBasket = (x, y, sc = 1, note = "") => {
    let s = `<g transform="translate(${x} ${y}) scale(${sc})">`;
    [[-60, -150, -18], [-10, -170, 6], [44, -150, 22], [-34, -120, -8], [24, -122, 12]].forEach(([cx, cy, r]) => {
      s += `<g transform="rotate(${r} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="26" ry="62" fill="${P.gold}" stroke="${C.line}" stroke-width="7"/>` +
        `<path d="M${cx - 18} ${cy - 30} h36 M${cx - 22} ${cy} h44 M${cx - 18} ${cy + 30} h36" stroke="#E0A93A" stroke-width="5"/>` +
        `<path d="M${cx - 30} ${cy + 50} q-14 -50 6 -90 M${cx + 30} ${cy + 50} q14 -50 -6 -90" fill="none" stroke="#5E9A4A" stroke-width="9" stroke-linecap="round"/></g>`;
    });
    s += `<path d="M-130 -110 L130 -110 L104 40 Q0 62 -104 40 Z" fill="#C9A27E" stroke="${C.line}" stroke-width="10" stroke-linejoin="round"/>`;
    for (let i = 0; i < 4; i++) s += `<path d="M${-122 + i * 4} ${-80 + i * 34} Q0 ${-66 + i * 34} ${122 - i * 4} ${-80 + i * 34}" fill="none" stroke="#A9805C" stroke-width="6"/>`;
    s += `<path d="M-120 -110 Q0 -230 120 -110" fill="none" stroke="${C.line}" stroke-width="18" stroke-linecap="round"/><path d="M-120 -110 Q0 -230 120 -110" fill="none" stroke="#A9805C" stroke-width="9" stroke-linecap="round"/>`;
    if (note) s += `<g transform="translate(70 -40) rotate(-8)"><rect x="0" y="-36" width="200" height="72" rx="6" fill="#FFF8E7" stroke="${C.line}" stroke-width="6"/><text x="100" y="12" font-family="Pretendard" font-weight="800" font-size="30" fill="${C.line}" text-anchor="middle">${note}</text></g>`;
    return s + `</g>`;
  };
  // 거둔 옥수수 더미(천 덮개)
  W.cornStack = (x, y, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})">` +
    `<path d="M-160 0 Q-150 -170 0 -200 Q150 -170 160 0 Z" fill="${P.gold}" stroke="${C.line}" stroke-width="10"/>` +
    [-110, -55, 0, 55, 110].map((cx, i) => `<ellipse cx="${cx}" cy="${-60 - (i % 2) * 50}" rx="22" ry="48" transform="rotate(${(i - 2) * 12} ${cx} ${-60 - (i % 2) * 50})" fill="#FFD166" stroke="${C.line}" stroke-width="6"/>`).join("") +
    `<path d="M-170 -60 Q0 -150 170 -60 L170 0 L-170 0 Z" fill="#B08D6A" stroke="${C.line}" stroke-width="10" opacity="0.92"/><path d="M-150 -40 h300" stroke="#8C6A50" stroke-width="6"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== 5화 소품 (밤 숲길·늑대): 숲길·늑대 실루엣(시트 불필요, 붉은 눈)·얼음판·음파·주문 배지. 순수 함수. defs2() 필요. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B" };
  const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-16" y="-120" width="32" height="130" fill="#2A2238" stroke="${C.line}" stroke-width="6"/>` +
    `<path d="M0 -420 L110 -230 L60 -230 L140 -110 L-140 -110 L-60 -230 L-110 -230 Z" fill="${c}" stroke="${C.line}" stroke-width="8" stroke-linejoin="round"/></g>`;
  // 밤 숲길: 하늘·달·뒤 나무 줄·앞 나무·흙길. o.moon=false 면 달 없음
  W.forestPath = (t, o = {}) => {
    let s = W.sky("fsky", o.top || "#0E0D24", o.bottom || "#2B2A5A") + W.stars2(t, 0.8, 800);
    if (o.moon !== false) s += W.glow(780, 420, 160, "#FFF3C4", 0.5) + `<circle cx="780" cy="420" r="66" fill="#FFF3C4"/>`;
    [[60, 1000, 0.9], [230, 960, 0.8], [420, 990, 0.85], [640, 950, 0.8], [860, 980, 0.9], [1020, 1000, 0.85]].forEach(([x, y, sc]) => { s += tree(x, y, sc, "#2E3B4E"); });
    s += `<path d="M0 1000 Q540 960 1080 1000 V1920 H0 Z" fill="#1F2436"/>`;
    s += `<path d="M380 1000 Q540 990 700 1000 L1000 1920 L80 1920 Z" fill="#5A4A3E" stroke="${C.line}" stroke-width="8"/>`;
    s += `<path d="M420 1060 q40 -6 80 0 M600 1200 q50 -8 100 0 M300 1500 q60 -10 120 0 M720 1660 q60 -10 120 0" fill="none" stroke="#6E5C4E" stroke-width="6" stroke-linecap="round"/>`;
    s += tree(-40, 1250, 1.4, "#24304A") + tree(1110, 1280, 1.5, "#24304A");
    return s;
  };
  // 덤불 + 붉은 눈 두 개
  W.bushEyes = (x, y, s = 1, eye = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-160 0 Q-170 -110 -80 -120 Q-40 -190 30 -150 Q110 -190 150 -110 Q200 -60 170 0 Z" fill="#1E2A3C" stroke="${C.line}" stroke-width="8"/>` +
    (eye > 0 ? `<g opacity="${eye}">` + W.glow(-30, -70, 50, "#FF4D6D", 0.6) + `<path d="M-60 -80 L-20 -70 L-60 -60 Z M40 -80 L0 -70 L40 -60 Z" fill="#FF4D6D"/></g>` : "") + `</g>`;
  // 늑대 실루엣(옆모습, 오른쪽을 보면 flip). pose: stand | slip(누운 회전) | flee(달림). 붉은 눈
  W.wolf = (x, y, s = 1, pose = "stand", t = 0, flip = false, eye = 1) => {
    const leg = (lx, a) => `<path d="M${lx} -70 l${Math.sin(a) * 26} 70" stroke="#141226" stroke-width="22" stroke-linecap="round"/>`;
    const run = pose === "flee" ? t * 18 : 0;
    let body = `<path d="M-170 -80 Q-150 -170 -40 -160 Q60 -175 120 -140 L170 -190 L190 -160 L200 -200 L215 -150 Q260 -130 270 -100 L230 -90 Q200 -70 150 -80 Q90 -60 -60 -60 Q-140 -50 -170 -80 Z" fill="#141226" stroke="#2E2B52" stroke-width="5"/>` +
      `<path d="M-170 -90 Q-240 -130 -260 -60 Q-220 -90 -175 -70 Z" fill="#141226"/>` +
      leg(-120, run) + leg(-70, -run) + leg(90, run + 1) + leg(140, -run - 1) +
      `<g opacity="${eye}">` + W.glow(205, -140, 30, "#FF4D6D", 0.7) + `<path d="M196 -146 L222 -140 L198 -132 Z" fill="#FF4D6D"/></g>`;
    let rot = pose === "slip" ? 28 + 6 * Math.sin(t * 20) : 0;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})">${body}</g>`;
  };
  // 얼음판: 반투명 타원 + 빛 반사
  W.icePatch = (x, y, w, k = 1) => k <= 0 ? "" : `<g opacity="${k}"><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.18}" fill="#BFE8FF" stroke="#E6F7FF" stroke-width="6"/>` +
    `<path d="M${x - w * 0.6} ${y - 6} l${w * 0.3} -10 M${x + w * 0.1} ${y + 8} l${w * 0.35} -12" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>` + W.glow(x, y, w * 0.7, "#BFE8FF", 0.35) + `</g>`;
  // 음파 고리(입 쪽에서 퍼짐)
  W.soundWaves = (x, y, t, k = 1, n = 5) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const ph = (t * 1.6 + i / n) % 1, r = 60 + ph * 520;
      s += `<path d="M${x + r * 0.2} ${y - r * 0.9} A${r} ${r} 0 0 1 ${x + r * 0.2} ${y + r * 0.9}" fill="none" stroke="#FFE9A8" stroke-width="${14 * (1 - ph) + 3}" stroke-linecap="round" opacity="${(k * (1 - ph)).toFixed(2)}"/>`;
    }
    return s;
  };
  // 주문 배지: 둥근 판 + 숫자 + 이름(금색 글자)
  W.spellBadge = (x, y, n, label, on = 1, color = "#B9A9F5") => `<g opacity="${on}">` + W.glow(x, y, 90, color, 0.4 * on) +
    `<circle cx="${x}" cy="${y}" r="62" fill="#2A2558" stroke="${color}" stroke-width="8"/>` +
    W.text(x, y + 24, String(n), 70, P.gold, { sw: 10 }) + W.text(x, y + 120, label, 44, P.white, { sw: 8 }) + `</g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Pocket Shorts · Cozy Critters 소품(2026-11-01): 할머니 집 거실 — '푹신' 그림체에 맞춘 부드러운 빛·흐린 빛망울. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", soft: "#7A5A44" };
  const mix = (a, b, k) => { // #RRGGBB 두 색 섞기
    const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const [x, y] = [h(a), h(b)];
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("");
  };
  // 거실: 크림 줄무늬 벽지 + 나무 징두리 + 창문 햇살(hour 0 한낮 → 1 노을) + 마루 + 둥근 러그 + 화분 + 액자 + 떠다니는 먼지 빛망울
  // o: hour(0~1), windowX(창 왼쪽 x, 기본 90), rugY(러그 중심 y, 기본 1470), sofa(true 면 오른쪽 소파)
  W.cozyRoom = (t, o = {}) => {
    const hr = o.hour || 0, wx = o.windowX === undefined ? 90 : o.windowX, ry = o.rugY || 1470;
    const sun = mix("#FFF1C9", "#FF9A5A", hr), wall = mix("#F6E3C4", "#F2C9A0", hr * 0.8), stripe = mix("#EED6B0", "#E8B88E", hr * 0.8);
    let s = `<defs><pattern id="wallp" width="90" height="200" patternUnits="userSpaceOnUse"><rect width="90" height="200" fill="${wall}"/><rect x="0" width="30" height="200" fill="${stripe}" opacity="0.6"/>` +
      `<circle cx="60" cy="50" r="5" fill="#E9B7A8" opacity="0.6"/><circle cx="60" cy="150" r="5" fill="#B9D3A8" opacity="0.6"/></pattern>` +
      `<linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#C98F5A", "#B5703E", hr)}"/><stop offset="1" stop-color="${mix("#A8703F", "#8A4E28", hr)}"/></linearGradient>` +
      `<radialGradient id="rugG" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#F4B9B0"/><stop offset="1" stop-color="#D98A80"/></radialGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#wallp)"/>`;
    s += `<rect width="1080" height="420" fill="#5A3A22" opacity="0.18" filter="url(#blur40)"/>`; // 천장 그늘
    // 창문 + 하늘(시간대 색)
    const sky1 = mix("#BFE3F7", "#FFB46B", hr), sky2 = mix("#E8F6FF", "#FF7F6B", hr);
    s += `<defs><linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>`;
    s += `<rect x="${wx - 16}" y="314" width="352" height="432" rx="22" fill="#B9855A" stroke="${C.soft}" stroke-width="6"/>`;
    s += `<rect x="${wx}" y="330" width="320" height="400" rx="14" fill="url(#winSky)"/>`;
    s += `<circle cx="${wx + 230 - hr * 80}" cy="${430 + hr * 210}" r="${46}" fill="${mix("#FFF6D6", "#FF8A4A", hr)}" opacity="0.9" filter="url(#blur6)"/>`; // 해(노을이면 내려감)
    s += `<path d="M${wx + 160} 330 V730 M${wx} 530 H${wx + 320}" stroke="#B9855A" stroke-width="12"/>`;
    s += `<path d="M${wx - 30} 300 Q${wx + 40} 520 ${wx + 10} 760 L${wx - 40} 760 Z M${wx + 350} 300 Q${wx + 280} 520 ${wx + 310} 760 L${wx + 360} 760 Z" fill="#E8A7A0" opacity="0.85"/>`; // 커튼
    // 액자 + 화분
    s += `<rect x="640" y="420" width="190" height="150" rx="10" fill="#FFF3DC" stroke="#B9855A" stroke-width="10"/><path d="M660 550 L720 480 L760 520 L790 490 L812 550 Z" fill="#9CC8A0"/><circle cx="790" cy="460" r="14" fill="#FFD166"/>`;
    // 징두리 + 걸레받이
    s += `<rect x="0" y="900" width="1080" height="250" fill="${mix("#D9B48A", "#C99A6E", hr)}"/><rect x="0" y="900" width="1080" height="16" fill="#B9855A"/>`;
    for (let x = 30; x < 1080; x += 150) s += `<rect x="${x}" y="950" width="120" height="160" rx="8" fill="none" stroke="#C49A6E" stroke-width="5"/>`;
    s += `<rect x="0" y="1138" width="1080" height="18" fill="#9A6A44"/>`;
    // 마루
    s += `<rect x="0" y="1150" width="1080" height="770" fill="url(#floorG)"/>`;
    for (let y = 1220; y < 1920; y += 84) s += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="#8A5A34" stroke-width="3" opacity="0.6"/>`;
    // 햇살 기둥(창에서 바닥으로, 노을이면 길고 오른쪽으로)
    const bx = wx + 160 + hr * 260;
    s += `<path d="M${wx + 20} 340 L${wx + 300} 340 L${bx + 360} 1520 L${bx - 120} 1520 Z" fill="${sun}" opacity="${(0.28 + 0.1 * hr).toFixed(2)}" filter="url(#blur18)"/>`;
    s += `<path d="M${bx - 110} 1210 L${bx + 300} 1210 L${bx + 360} 1500 L${bx - 150} 1500 Z" fill="${sun}" opacity="0.32" filter="url(#blur18)"/>`;
    // 러그
    s += `<ellipse cx="540" cy="${ry}" rx="420" ry="110" fill="url(#rugG)"/><ellipse cx="540" cy="${ry}" rx="330" ry="78" fill="none" stroke="#FFF1E6" stroke-width="6" stroke-dasharray="18 14" opacity="0.8"/>`;
    // 소파(선택)
    if (o.sofa) s += `<g transform="translate(${o.sofaX || 840} 1150)"><rect x="-200" y="-230" width="400" height="200" rx="60" fill="#9CC8A0"/><rect x="-230" y="-120" width="460" height="120" rx="50" fill="#86B48A"/><rect x="-250" y="-200" width="70" height="200" rx="34" fill="#86B48A"/><rect x="180" y="-200" width="70" height="200" rx="34" fill="#86B48A"/></g>`;
    // 화분(왼쪽 아래)
    s += `<g transform="translate(${o.plantX || 960} 1150)"><path d="M-50 0 L-40 -90 L40 -90 L50 0 Z" fill="#D98A5A"/><path d="M0 -90 Q-60 -200 -20 -260 Q10 -180 0 -90 M0 -90 Q50 -210 90 -230 Q60 -150 0 -90 M0 -90 Q-90 -150 -110 -190 Q-40 -170 0 -90" fill="#7DB37A"/></g>`;
    // 떠다니는 먼지 빛망울(결정적)
    for (let i = 0; i < 14; i++) {
      const ph = (t * 0.06 + i * 0.137) % 1, x = (i * 173 + Math.sin(t * 0.7 + i) * 30) % 1080, y = 380 + ((i * 251) % 900) - ph * 160, r = 6 + (i % 4) * 5;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${sun}" opacity="${(0.25 + 0.25 * Math.sin(ph * Math.PI)).toFixed(2)}" filter="url(#blur6)"/>`;
    }
    if (hr > 0) s += `<rect width="1080" height="1920" fill="#FF8A4A" opacity="${(0.12 * hr).toFixed(3)}"/>`;
    return s;
  };
  // 빨간 레이저 점(빛나는 점 + 흐린 번짐)
  W.redDot = (x, y, k = 1, r = 12) => k <= 0 ? "" : `<g opacity="${k}">` +
    `<circle cx="${x}" cy="${y}" r="${r * 4}" fill="#FF2E3A" opacity="0.35" filter="url(#blur18)"/>` +
    `<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="#FF5A62" opacity="0.6" filter="url(#blur6)"/>` +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#FF2E3A"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#FFD9DB"/></g>`;
  // 레이저 장난감(작은 원통, 빨간 뚜껑). 빔: 장난감 끝에서 (tx,ty) 까지 반투명 빨간 선
  W.laserToy = (x, y, rot = 0, s = 1, beam = null) => {
    let b = "";
    if (beam) b = `<line x1="${x}" y1="${y}" x2="${beam[0]}" y2="${beam[1]}" stroke="#FF2E3A" stroke-width="${6 * s}" opacity="0.35" filter="url(#blur6)"/><line x1="${x}" y1="${y}" x2="${beam[0]}" y2="${beam[1]}" stroke="#FF6A72" stroke-width="${2.5 * s}" opacity="0.8"/>`;
    return b + `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-34" y="-11" width="62" height="22" rx="10" fill="#FFF3DC" stroke="${C.soft}" stroke-width="3"/>` +
      `<rect x="20" y="-13" width="18" height="26" rx="6" fill="#E04848" stroke="${C.soft}" stroke-width="3"/><circle cx="38" cy="0" r="4" fill="#FF2E3A"/><rect x="-24" y="-6" width="14" height="12" rx="3" fill="#E8A7A0"/>` +
      `<path d="M-34 -6 Q-48 -16 -52 0 Q-48 16 -34 6" fill="none" stroke="#9CC8A0" stroke-width="5" stroke-linecap="round"/></g>`; // 꼬리에 감긴 끈
  };
  // 도장 글자(사건 종결 등): 기울어진 테두리 상자 + 글자(금색·남색 외곽선, 지침 3)
  W.stamp = (x, y, str, k = 1, rot = -8, size = 64) => k <= 0 ? "" : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(0.6 + 0.4 * W.pop(k)).toFixed(3)})" opacity="${Math.min(1, k * 2).toFixed(2)}">` +
    `<rect x="${-str.length * size * 0.36}" y="${-size * 0.95}" width="${str.length * size * 0.72}" height="${size * 1.35}" rx="16" fill="none" stroke="${P.gold}" stroke-width="10"/>` +
    W.text(0, 0, str, size, P.gold, { sw: 10 }) + `</g>`;
})(typeof window !== "undefined" ? window : globalThis);
