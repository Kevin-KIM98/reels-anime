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
  // 후광 블룸(2026-11-07 영주 승인, improvements.md 9번): 밝은 부분(랜턴·해·달·금빛 궤적·하이라이트)만 골라 흐리게 번지게 한다(1990년대 OVA 필름의 halation).
  // 밝기(Rec.709) 0.78 아래는 투명(1.0에서 알파 0.55) → 26px 흐림 → screen 으로 한 겹. 장면 전체를 감싼다: W.stage(W.bloom(W.camera(s, ...), 0.35)).
  // defs2 없이 동작, 순수 함수. o: 기본 0.35 · 낮 0.25 · 클로즈업(scale ≥ 1.6) 0.3 이하(얼굴 대비 유지) · 와이드의 마법 폭발·금빛 반전 0.5. 렌더 비용 프레임당 약 +0.2~0.4초.
  W.bloom = (inner, o = 0.35, id = "bl") =>
    `<defs><filter id="${id}F" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">` +
    `<feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0.638 2.145 0.217 0 -1.95"/>` +
    `<feGaussianBlur stdDeviation="26"/></filter></defs>` +
    `<g id="${id}S">${inner}</g><use href="#${id}S" filter="url(#${id}F)" opacity="${W.clamp(o).toFixed(3)}" style="mix-blend-mode:screen"/>`;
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
// ===== Pocket Shorts · Tiny Fables 소품(2026-11-01): 숲속 연못가 마을 Meadow Hollow — 금빛 오후 → 노을 → 해 질 녘. '푹신' 그림체에 맞춘 부드러운 빛. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", soft: "#6E5236", bark: "#7A5434", barkDk: "#553820" };
  const mix = (a, b, k) => {
    const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k));
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join("");
  };
  const mix3 = (a, b, c, k) => (k <= 1 ? mix(a, b, k) : mix(b, c, k - 1)); // hour 0 오후 → 1 노을 → 2 해 질 녘
  const SKY = (h) => [mix3("#9FD4F0", "#FFB067", "#3B2F6B", h), mix3("#FFF1C2", "#FF7E62", "#B9668A", h)];
  // 하늘 + 해 + 먼 언덕 3겹 + 숲 띠. o: hour(0~2), horizon(기본 980), sunX
  W.fableSky = (t, o = {}) => {
    const h = o.hour || 0, hz = o.horizon || 980, [s1, s2] = SKY(h), id = o.id || "fs";
    let s = `<defs><linearGradient id="${id}Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}Sky)"/>`;
    if (h > 1.2) s += `<g opacity="${((h - 1.2) / 0.8).toFixed(2)}">${W.stars2(t, 1, hz - 200)}</g>`;
    const sx = o.sunX === undefined ? 760 : o.sunX, sy = hz - 330 + Math.min(h, 1) * 260;
    if (h < 1.6) s += W.glow(sx, sy, 220, mix("#FFF4C8", "#FF9A4A", h), 0.9) + `<circle cx="${sx}" cy="${sy}" r="70" fill="${mix("#FFF8DE", "#FFB46A", h)}" opacity="${(0.95 - Math.max(0, h - 1) * 1.2).toFixed(2)}"/>`;
    const tint = (c) => mix(c, "#5A3A6E", h * 0.35);
    s += `<path d="M0 ${hz - 90} Q200 ${hz - 190} 420 ${hz - 110} T820 ${hz - 130} T1080 ${hz - 100} V${hz + 40} H0 Z" fill="${tint("#A9C9A0")}" opacity="0.85"/>`;
    s += `<path d="M0 ${hz - 40} Q260 ${hz - 130} 560 ${hz - 50} T1080 ${hz - 70} V${hz + 40} H0 Z" fill="${tint("#86B07A")}"/>`;
    // 숲 띠(둥근 나무 머리들)
    let f = "";
    for (let i = 0; i < 14; i++) { const x = i * 84 - 20, r = 46 + (i * 37) % 30; f += `<circle cx="${x}" cy="${hz - 20 - (i * 53) % 34}" r="${r}"/>`; }
    s += `<g fill="${tint("#5F8E58")}">${f}</g><rect x="0" y="${hz - 20}" width="1080" height="40" fill="${tint("#5F8E58")}"/>`;
    return s;
  };
  // 클로버 들판: 하늘 + 풀밭 그라데이션 + 클로버·흰 꽃 + 버섯 + 빛망울 + 전경 풀. o: hour, horizon, oak(x|false), oakY, oakS, mush(true)
  W.meadow = (t, o = {}) => {
    const h = o.hour || 0, hz = o.horizon || 980, id = o.id || "md";
    let s = W.fableSky(t, Object.assign({}, o, { id }));
    const g1 = mix3("#9CCB6E", "#B8A85A", "#5E6A6E", h), g2 = mix3("#6FA650", "#8A7A3E", "#3C4652", h);
    s += `<defs><linearGradient id="${id}G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient></defs>`;
    if (o.oak !== undefined && o.oak !== false) s += W.oak(o.oak, o.oakY || hz + 30, o.oakS || 0.6, h);
    s += `<path d="M0 ${hz} Q540 ${hz - 30} 1080 ${hz} V1920 H0 Z" fill="url(#${id}G)"/>`;
    // 클로버 무늬·꽃(결정적 배치)
    for (let i = 0; i < 46; i++) {
      const x = (i * 211) % 1080, y = hz + 40 + ((i * 137) % 900), r = 6 + (y - hz) / 70;
      s += i % 5 === 0 ? `<g transform="translate(${x} ${y})"><circle r="${r * 0.7}" fill="#FFFDF2"/><circle r="${r * 0.3}" fill="#FFD166"/></g>`
        : `<g transform="translate(${x} ${y})" fill="${mix(g2, "#2E5A2A", 0.35)}" opacity="0.7"><circle cx="${-r * 0.6}" r="${r * 0.6}"/><circle cx="${r * 0.6}" r="${r * 0.6}"/><circle cy="${-r * 0.7}" r="${r * 0.6}"/></g>`;
    }
    if (o.mush !== false) [[120, hz + 260, 1], [960, hz + 330, 0.8], [70, hz + 520, 1.4]].forEach(([x, y, k]) => { s += W.mushroom(x, y, k); });
    if (o.line) s += o.line;
    // 빛망울(햇살 먼지)
    const sun = mix3("#FFF1C9", "#FFB46B", "#E8B8FF", h);
    for (let i = 0; i < 12; i++) {
      const ph = (t * 0.07 + i * 0.173) % 1, x = (i * 197 + Math.sin(t * 0.6 + i) * 26) % 1080, y = 360 + ((i * 263) % 760) - ph * 140;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${6 + (i % 4) * 5}" fill="${sun}" opacity="${(0.22 + 0.22 * Math.sin(ph * Math.PI)).toFixed(2)}" filter="url(#blur6)"/>`;
    }
    s += W.grassFront(t, mix(g2, "#1E3A22", 0.45));
    if (h > 0) s += `<rect width="1080" height="1920" fill="${h <= 1 ? "#FF8A4A" : "#5A3A8E"}" opacity="${(h <= 1 ? 0.1 * h : 0.1 + 0.06 * (h - 1)).toFixed(3)}"/>`;
    return s;
  };
  // 전경 풀 실루엣(아래쪽 비우지 않기, 지침 4)
  W.grassFront = (t, color = "#2F5A30") => {
    let d = "M0 1920 V1760";
    for (let x = 0; x <= 1080; x += 45) { const sw = Math.sin(t * 1.4 + x * 0.02) * 8; d += ` Q${x + 12 + sw} ${1660 - (x * 7) % 70} ${x + 22} 1760`; }
    return `<path d="${d} V1920 Z" fill="${color}" opacity="0.92"/>`;
  };
  W.mushroom = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10 0 Q-12 -30 -8 -40 L8 -40 Q12 -30 10 0 Z" fill="#FFF3DC" stroke="${C.soft}" stroke-width="3"/>` +
    `<path d="M-38 -36 Q-36 -78 0 -80 Q36 -78 38 -36 Q0 -28 -38 -36 Z" fill="#E86A5A" stroke="${C.soft}" stroke-width="3"/><circle cx="-14" cy="-58" r="7" fill="#FFF8EE"/><circle cx="14" cy="-50" r="5" fill="#FFF8EE"/><circle cx="2" cy="-70" r="4" fill="#FFF8EE"/></g>`;
  // 늙은 참나무(결승점): 굵은 줄기 + 뿌리 + 둥근 잎 덩어리 + 역광
  W.oak = (x, y, s = 1, h = 0) => {
    const leaf = mix3("#5E9A4C", "#7A8A3C", "#3E5248", h), leafHi = mix3("#8CC46A", "#D8A84E", "#6E7A8A", h), leafDk = mix(leaf, "#1E3020", 0.4);
    return `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<path d="M-70 0 Q-40 -40 -44 -260 Q-46 -330 -110 -380 L-80 -400 Q-20 -360 -6 -300 Q10 -360 70 -400 L96 -380 Q40 -330 40 -260 Q36 -40 70 0 Q30 -12 0 -10 Q-30 -12 -70 0 Z" fill="${C.bark}" stroke="${C.barkDk}" stroke-width="6"/>` +
      `<path d="M-20 -60 q-6 -80 4 -160 M18 -40 q8 -90 -2 -170" stroke="${C.barkDk}" stroke-width="5" fill="none" opacity="0.6"/><ellipse cx="-4" cy="-150" rx="14" ry="22" fill="${C.barkDk}"/>` +
      [[-230, -440, 150], [0, -560, 190], [220, -450, 160], [-120, -620, 140], [130, -640, 140], [-300, -560, 110], [300, -560, 110]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${leaf}" stroke="${leafDk}" stroke-width="6"/>`).join("") +
      [[-200, -480, 70], [30, -620, 90], [240, -500, 70], [-90, -660, 60], [150, -680, 60]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${leafHi}" opacity="0.55"/>`).join("") +
      `</g>`;
  };
  // 숲 가장자리: 나무 줄기들 + 위쪽 잎 그늘 + 갈림길 흙길. o: hour
  W.forestEdge = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.fableSky(t, { hour: h, horizon: 900, sunX: 220, id: "fe" });
    s += `<rect x="0" y="880" width="1080" height="1040" fill="${mix("#7FAF5E", "#8A8A48", h)}"/>`;
    [[60, 1.1], [250, 0.8], [880, 1.0], [1010, 0.75], [720, 0.6]].forEach(([x, k]) => {
      s += `<path d="M${x - 40 * k} 1180 Q${x - 26 * k} 700 ${x - 30 * k} 0 L${x + 30 * k} 0 Q${x + 26 * k} 700 ${x + 40 * k} 1180 Z" fill="${mix("#6A4A30", "#4A3428", h * 0.5)}" stroke="${C.barkDk}" stroke-width="5"/>`;
    });
    for (let i = 0; i < 16; i++) s += `<circle cx="${(i * 97) % 1150 - 40}" cy="${80 + (i * 61) % 260}" r="${110 + (i * 23) % 60}" fill="${mix("#4E7E44", "#5A6A3A", h)}" opacity="0.95"/>`;
    s += `<rect width="1080" height="420" fill="#14301A" opacity="0.18" filter="url(#blur40)"/>`;
    // 흙길(오른쪽 큰길) + 왼쪽 덤불 속 오솔길
    s += `<path d="M380 1920 Q520 1300 760 960 L860 960 Q700 1300 820 1920 Z" fill="#D9B07A" opacity="0.9"/>`;
    s += `<path d="M0 1240 Q140 1160 240 1100 L300 1130 Q180 1220 60 1330 Z" fill="#B88E5A" opacity="0.85"/>`;
    s += W.bush(70, 1180, 1.3, h) + W.bush(230, 1110, 0.9, h);
    s += W.lightColumn(240, 360, 1400, 50, 220, "#FFF1C2", 0.22);
    s += W.grassFront(t, mix("#2F5A30", "#2A3A2A", h * 0.5));
    if (h > 0) s += `<rect width="1080" height="1920" fill="#FF8A4A" opacity="${(0.08 * Math.min(h, 1)).toFixed(3)}"/>`;
    return s;
  };
  W.bush = (x, y, k = 1, h = 0) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${mix("#4F8A46", "#5A6A3A", h)}" stroke="#2E5A2A" stroke-width="5">` +
    `<circle cx="-70" cy="-50" r="70"/><circle cx="20" cy="-90" r="90"/><circle cx="100" cy="-40" r="64"/><rect x="-120" y="-40" width="260" height="40"/></g>`;
  // 가시 가지(갈색 줄기 + 가시 + 잎). 앞쪽 덮개로 쓴다
  W.thornBranch = (x, y, s = 1, rot = 0, sway = 0) => {
    let th = "";
    for (let i = 0; i < 7; i++) { const u = i * 50 - 150; th += `<path d="M${u} ${Math.sin(i) * 6} l${i % 2 ? 10 : -6} ${i % 2 ? 22 : -24} l10 ${i % 2 ? -20 : 22}" fill="#3E2A18"/>`; }
    const lv = [[-120, -14, 30], [-20, 10, -40], [90, -12, 20], [160, 8, -30]].map(([lx, ly, a]) => `<path transform="translate(${lx} ${ly}) rotate(${a})" d="M0 0 C12 -18 34 -18 44 0 C34 14 12 14 0 0 Z" fill="#4F8A46" stroke="#2E5A2A" stroke-width="3"/>`).join("");
    return `<g transform="translate(${x} ${y}) rotate(${rot + sway}) scale(${s})"><path d="M-180 0 Q0 -24 190 6" fill="none" stroke="#5A3A20" stroke-width="12" stroke-linecap="round"/>${th}${lv}</g>`;
  };
  // 덤불 속: 어두운 초록 겹 + 사방 가시 가지 + 틈 사이 빛
  W.thicket = (t, o = {}) => {
    let s = `<rect width="1080" height="1920" fill="#2E4A2C"/>`;
    s += W.glow(760, 520, 260, "#FFE9A8", 0.55);
    for (let i = 0; i < 22; i++) s += `<circle cx="${(i * 131) % 1180 - 50}" cy="${200 + (i * 173) % 1500}" r="${120 + (i * 41) % 90}" fill="${["#3E6A3A", "#4F7E44", "#355A32"][i % 3]}" opacity="0.95"/>`;
    s += `<rect x="0" y="1150" width="1080" height="770" fill="#3A2E1E" opacity="0.55"/>`;
    s += W.thornBranch(300, 420, 1.4, 18, Math.sin(t * 3) * 2) + W.thornBranch(820, 640, 1.3, -22, Math.sin(t * 2.4 + 1) * 2) + W.thornBranch(200, 1420, 1.5, -8, 0) + W.thornBranch(880, 1480, 1.4, 14, 0);
    s += W.grassFront(t, "#1E3320");
    return s;
  };
  // 진흙 늪: 흐린 하늘 + 갈대 + 넓은 진흙 바닥 + 웅덩이 반짝임
  W.mudFlat = (t, o = {}) => {
    let s = W.fableSky(t, { hour: 0.6, horizon: 940, sunX: 880, id: "mf" });
    s += `<rect x="0" y="930" width="1080" height="990" fill="#8A6A44"/>`;
    s += `<path d="M0 1000 Q540 960 1080 1010 V1920 H0 Z" fill="#6E5236"/>`;
    for (let i = 0; i < 9; i++) s += `<ellipse cx="${(i * 233) % 1080}" cy="${1060 + (i * 157) % 760}" rx="${70 + (i * 29) % 80}" ry="${16 + (i * 7) % 14}" fill="#4E3A26" opacity="0.7"/><ellipse cx="${(i * 233) % 1080 - 20}" cy="${1056 + (i * 157) % 760}" rx="20" ry="4" fill="#E8D2A8" opacity="0.4"/>`;
    for (let i = 0; i < 12; i++) { const x = 30 + i * 90 + (i % 3) * 14, hgt = 160 + (i * 47) % 120, sw = Math.sin(t * 1.3 + i) * 6; s += `<path d="M${x} 1000 Q${x + sw} ${1000 - hgt / 2} ${x + sw * 2} ${1000 - hgt}" stroke="#5E7A44" stroke-width="7" fill="none" stroke-linecap="round"/>` + (i % 2 ? `<ellipse cx="${x + sw * 2}" cy="${1000 - hgt}" rx="9" ry="26" fill="#7A5434"/>` : ""); }
    s += W.grassFront(t, "#3E3220");
    return s;
  };
  // 진흙 웅덩이 앞면(캐릭터 다리를 덮는다): 가운데 (x,y), 너비 w
  // 진흙 웅덩이: back(캐릭터 뒤 넓은 웅덩이) + front(다리를 덮는 울퉁불퉁한 진흙 면). (x,y)=웅덩이 가운데, w=너비
  W.mudPoolBack = (x, y, w = 640) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${w * 0.11}" fill="#4E3622"/><ellipse cx="${x - w * 0.12}" cy="${y - w * 0.04}" rx="${w * 0.22}" ry="${w * 0.03}" fill="#A8865A" opacity="0.35"/>`;
  W.mudPool = (x, y, w = 640, t = 0) => {
    let d = `M${x - w * 0.36} ${y + 6}`;
    for (let i = 0; i <= 8; i++) { const u = i / 8, px = x - w * 0.36 + u * w * 0.72; d += ` Q${px - w * 0.045} ${y - 26 - (i % 2) * 14} ${px} ${y - 8}`; }
    d += ` Q${x + w * 0.4} ${y + 30} ${x} ${y + 44} Q${x - w * 0.4} ${y + 30} ${x - w * 0.36} ${y + 6} Z`;
    const b = [0, 1, 2].map((i) => { const ph = (t * 0.8 + i * 0.37) % 1; return `<circle cx="${x - w * 0.25 + i * w * 0.25}" cy="${y - 4 - ph * 8}" r="${6 + ph * 10}" fill="none" stroke="#3E2A18" stroke-width="3" opacity="${(1 - ph).toFixed(2)}"/>`; }).join("");
    return `<path d="${d}" fill="#4E3622"/><path d="M${x - w * 0.24} ${y - 10} Q${x} ${y - 22} ${x + w * 0.22} ${y - 8}" stroke="#A8865A" stroke-width="5" fill="none" opacity="0.5" stroke-linecap="round"/>` + b;
  };
  // 연못: 둑 + 물(위 y=wy) + 연잎 + 갈대. 물결은 W.ripples
  W.pondScene = (t, o = {}) => {
    const wy = o.wy || 1060, h = o.hour === undefined ? 0.75 : o.hour;
    let s = W.fableSky(t, { hour: h, horizon: 900, sunX: 300, id: "pd" });
    s += `<rect x="0" y="890" width="1080" height="1030" fill="${mix("#7FAF5E", "#8A8A48", h)}"/>`;
    s += `<defs><linearGradient id="pdW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#8FD0E0", "#F0A07A", h)}"/><stop offset="1" stop-color="#3E7A9A"/></linearGradient></defs>`;
    s += `<path d="M-20 ${wy} Q540 ${wy - 40} 1100 ${wy} V1640 Q540 1700 -20 1640 Z" fill="url(#pdW)" stroke="#4E7A5A" stroke-width="8"/>`;
    for (let i = 0; i < 6; i++) { const y = wy + 60 + i * 90, ph = Math.sin(t * 1.2 + i) * 30; s += `<path d="M${120 + ph + i * 40} ${y} q60 -8 120 0 M${620 - ph} ${y + 30} q50 -6 100 0" stroke="#FFFFFF" stroke-width="4" opacity="0.35" fill="none" stroke-linecap="round"/>`; }
    for (let i = 0; i < 8; i++) { const x = i < 4 ? 30 + i * 50 : 860 + (i - 4) * 55, hgt = 180 + (i * 41) % 90, sw = Math.sin(t * 1.3 + i) * 6; s += `<path d="M${x} ${wy + 20} Q${x + sw} ${wy - hgt / 2} ${x + sw * 2} ${wy - hgt}" stroke="#4E7A3A" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="${x + sw * 2}" cy="${wy - hgt}" rx="10" ry="28" fill="#7A5434"/>`; }
    s += W.grassFront(t, "#2F5A30");
    return s;
  };
  W.lilyPad = (x, y, s = 1, sink = 0) => `<g transform="translate(${x} ${y + sink * 30}) scale(${s} ${s * (1 - sink * 0.5)})" opacity="${(1 - sink * 0.7).toFixed(2)}"><path d="M0 0 L60 -8 A64 26 0 1 1 52 16 Z" fill="#5E9A4C" stroke="#2E5A2A" stroke-width="4"/><path d="M-30 0 L40 0 M0 -16 L0 16" stroke="#7DBB5A" stroke-width="3"/></g>`;
  W.ripples = (t, x, y, k = 1, n = 3) => { let s = ""; for (let i = 0; i < n; i++) { const ph = (t * 0.7 + i / n) % 1; s += `<ellipse cx="${x}" cy="${y}" rx="${(40 + ph * 220) * k}" ry="${(10 + ph * 50) * k}" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="${(0.7 * (1 - ph)).toFixed(2)}"/>`; } return s; };
  W.splash = (x, y, k, s = 1) => k <= 0 || k >= 1 ? "" : [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const a = -Math.PI * (0.15 + i * 0.7 / 6), r = 40 + 200 * W.easeOut(k), dy = 300 * k * k;
    return `<circle cx="${(x + Math.cos(a) * r * s).toFixed(1)}" cy="${(y + Math.sin(a) * r * s * 1.2 + dy * s).toFixed(1)}" r="${(16 - 8 * k) * s}" fill="#BFE8F5" stroke="#3E7A9A" stroke-width="3" opacity="${(1 - k).toFixed(2)}"/>`;
  }).join("");
  // 표지판: 기둥 + 화살표 판자 + 금색 글자(지침 3). dir 1 오른쪽, -1 왼쪽
  W.signpost = (x, y, str, s = 1, dir = -1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    `<rect x="-14" y="-330" width="28" height="330" rx="6" fill="${C.bark}" stroke="${C.barkDk}" stroke-width="5"/>` +
    `<g transform="scale(${dir} 1)"><path d="M150 -330 L-150 -330 L-200 -280 L-150 -230 L150 -230 Z" fill="#C99A62" stroke="${C.barkDk}" stroke-width="7"/><path d="M130 -312 L-140 -312 M130 -250 L-140 -250" stroke="#A87A48" stroke-width="3"/></g>` +
    W.text(dir * -18, -262, str, 56, P.gold, { sw: 10 }) + `</g>`;
  // 찻주전자 + 찻잔. o.pour(0~1 기울기), o.cups(개수), o.steam
  W.teaSet = (t, x, y, s = 1, o = {}) => {
    const tilt = (o.pour || 0) * 38, cups = o.cups === undefined ? 2 : o.cups;
    let st = "";
    for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; st += `<path d="M${-10 + i * 12} ${-150 - ph * 90} q-14 -16 0 -32 q14 -16 0 -32" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="${(0.6 * Math.sin(Math.PI * ph)).toFixed(2)}"/>`; }
    const pot = `<g transform="rotate(${-tilt} 60 -60)"><path d="M-70 -20 Q-90 -110 0 -120 Q90 -110 70 -20 Q60 0 0 0 Q-60 0 -70 -20 Z" fill="#F4E6CC" stroke="${C.soft}" stroke-width="6"/>` +
      `<path d="M66 -70 Q120 -90 128 -130 L140 -124 Q130 -70 70 -40 Z" fill="#F4E6CC" stroke="${C.soft}" stroke-width="5"/><path d="M-66 -90 Q-120 -80 -110 -40 Q-100 -20 -70 -30" fill="none" stroke="${C.soft}" stroke-width="12"/>` +
      `<ellipse cx="0" cy="-118" rx="44" ry="12" fill="#E8D2A8" stroke="${C.soft}" stroke-width="5"/><circle cx="0" cy="-134" r="10" fill="#7DBB5A" stroke="${C.soft}" stroke-width="4"/>` +
      `<path d="M-40 -60 q20 -20 40 0 q20 20 40 0" stroke="#7DBB5A" stroke-width="6" fill="none"/></g>`;
    const stream = o.pour > 0.6 ? `<path d="M${130 + 0} ${-128 + tilt * 0.6} Q${180} ${-60} ${190} ${-14}" stroke="#C98A4A" stroke-width="8" fill="none" opacity="0.85"/>` : "";
    let cs = "";
    for (let i = 0; i < cups; i++) cs += W.teaCup(190 + i * 120, 0, 1, o.steam !== false ? t + i : null);
    return `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})">${o.steam !== false && !o.pour ? st : ""}${pot}${stream}${cs}</g>`;
  };
  W.teaCup = (x, y, s = 1, steamT = null) => {
    let st = "";
    if (steamT !== null) { const ph = (steamT * 0.5) % 1; st = `<path d="M0 ${-60 - ph * 60} q-10 -12 0 -24 q10 -12 0 -24" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="${(0.6 * Math.sin(Math.PI * ph)).toFixed(2)}"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${s})">${st}<path d="M-40 -56 L40 -56 Q36 -6 0 -4 Q-36 -6 -40 -56 Z" fill="#F4E6CC" stroke="${C.soft}" stroke-width="5"/><ellipse cx="0" cy="-56" rx="40" ry="10" fill="#B8743A" stroke="${C.soft}" stroke-width="4"/>` +
      `<path d="M38 -46 Q60 -40 38 -20" fill="none" stroke="${C.soft}" stroke-width="7"/><ellipse cx="0" cy="0" rx="50" ry="10" fill="#E8D2A8" stroke="${C.soft}" stroke-width="4"/></g>`;
  };
  // 결승 깃발: 두 기둥 + 늘어진 천 + FINISH(금색·남색 외곽선)
  W.finishFlag = (x, y, s = 1, t = 0, w = 420) => {
    const sw = Math.sin(t * 2) * 6;
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="${-w / 2 - 10}" y="-420" width="20" height="420" rx="6" fill="${C.bark}" stroke="${C.barkDk}" stroke-width="5"/><rect x="${w / 2 - 10}" y="-420" width="20" height="420" rx="6" fill="${C.bark}" stroke="${C.barkDk}" stroke-width="5"/>` +
      `<path d="M${-w / 2} -400 Q0 ${-360 + sw} ${w / 2} -400 L${w / 2} -310 Q0 ${-270 + sw} ${-w / 2} -310 Z" fill="#E86A5A" stroke="#9A3A30" stroke-width="5"/>` +
      W.text(0, -318 + sw * 0.5, "FINISH", 64, P.gold, { sw: 10 }) + `</g>`;
  };
  // 젖은·진흙 묻은 모습 덧그림(캐릭터 위에 겹친다). (x,y)=발 위치, s=scale
  W.mudSplats = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#6E4A2A" opacity="0.9">` +
    [[-40, -30, 18], [30, -20, 14], [-10, -70, 12], [50, -60, 10], [-60, -60, 9], [60, -150, 9], [-20, -110, 8]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="${r * 1.3}" ry="${r}"/>`).join("") + `</g>`;
  W.leafBits = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` +
    [[-30, -200, 30], [70, -170, -50], [-50, -110, 70], [40, -90, 10], [100, -230, -20]].map(([a, b, r]) => `<path transform="translate(${a} ${b}) rotate(${r})" d="M0 0 C8 -12 24 -12 30 0 C24 10 8 10 0 0 Z" fill="#5E9A4C" stroke="#2E5A2A" stroke-width="2.5"/>`).join("") + `</g>`;
  W.drips = (t, x, y, s = 1) => { let d = ""; for (let i = 0; i < 6; i++) { const ph = (t * 1.1 + i * 0.29) % 1, px = (i - 2.5) * 34; d += `<path d="M${px} ${-40 - (i % 3) * 50 + ph * 90} q-6 10 0 14 q6 -4 0 -14 Z" fill="#8FD3FF" opacity="${(1 - ph).toFixed(2)}"/>`; } return `<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`; };
  // 먼지 구름(달려 나간 자리)
  W.dustCloud = (x, y, k, s = 1) => k <= 0 || k >= 1 ? "" : [0, 1, 2, 3].map((i) => `<circle cx="${(x - i * 50 * s - k * 60 * s).toFixed(1)}" cy="${(y - 20 * s - (i % 2) * 24 * s).toFixed(1)}" r="${((30 + i * 6) * (0.6 + k)).toFixed(1) * s}" fill="#F0DDB4" opacity="${(0.8 * (1 - k)).toFixed(2)}"/>`).join("");
  // 단계 번호 배지(금색 원 + 숫자)
  W.stepBadge = (x, y, n, k = 1) => k <= 0 ? "" : `<g transform="translate(${x} ${y}) scale(${W.pop(k).toFixed(3)})"><circle r="70" fill="${C.line}" opacity="0.85"/><circle r="62" fill="none" stroke="${P.gold}" stroke-width="8"/>` + W.text(0, 30, String(n), 90, P.gold, { sw: 10 }) + `</g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Pocket Shorts · Wuxia Tales 소품(2026-11-01): 안개 낀 산 위 작은 도관 — 먹색 산 + 옥색 안개 + 주홍 포인트(수묵 느낌의 단색 면). 노을(hour 0) → 밤(hour 1). 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", ink: "#2B2735", red: "#A8452E", redHi: "#C9583A", roof: "#3E4A5A", roofHi: "#56657A", stone: "#C9C3B5", stoneDk: "#9E978A", jade: "#4FA58E", sil: "#2A2638", silRim: "#4A4458" };
  const mix = (a, b, k) => {
    const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k));
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join("");
  };
  // 하늘(노을 → 밤) + 해/달 + 먹색 산 3겹 + 안개 띠. o: hour, id, base(산 아래 y), moonX
  W.wxSky = (t, o = {}) => {
    const h = o.hour || 0, id = o.id || "wx", base = o.base || 1000;
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#D9784E", "#151A33", h)}"/><stop offset="0.6" stop-color="${mix("#F2B07A", "#2E3760", h)}"/><stop offset="1" stop-color="${mix("#F8E2B8", "#5A6688", h)}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}S)"/>`;
    if (h > 0.4) s += `<g opacity="${((h - 0.4) / 0.6).toFixed(2)}">${W.stars2(t, 0.8, base - 300)}</g>`;
    const mx = o.moonX === undefined ? 780 : o.moonX;
    if (h < 0.6) s += W.glow(mx, base - 380 + h * 200, 200, "#FFD9A0", 0.8 * (1 - h)) + `<circle cx="${mx}" cy="${base - 380 + h * 200}" r="62" fill="#FFE2B0" opacity="${(0.9 - h).toFixed(2)}"/>`;
    else s += W.glow(mx, base - 520, 160, "#E8F0FF", 0.7) + `<circle cx="${mx}" cy="${base - 520}" r="58" fill="#F4F6FF"/><circle cx="${mx + 18}" cy="${base - 532}" r="10" fill="#DDE3F2"/><circle cx="${mx - 16}" cy="${base - 506}" r="7" fill="#DDE3F2"/>`;
    // 먹색 봉우리 3겹(멀수록 밝고 흐리게)
    const L = [[base - 260, mix("#B9A7A8", "#46506E", h), 0.8], [base - 150, mix("#8A7F8C", "#353E5A", h), 0.95], [base - 40, mix("#5E5868", "#262C44", h), 1]];
    L.forEach(([y, c, op], k) => {
      let d = `M0 ${y + 120}`;
      for (let i = 0; i <= 6; i++) { const x = i * 180 + (k * 70) % 180 - 60, py = y - 120 - ((i * 97 + k * 53) % 160); d += ` Q${x - 50} ${py + 140} ${x} ${py} Q${x + 50} ${py + 140} ${x + 120} ${y + 60}`; }
      s += `<path d="${d} L1080 1920 L0 1920 Z" fill="${c}" opacity="${op}"/>`;
      s += `<rect x="-60" y="${y + 10 + Math.sin(t * 0.4 + k) * 8}" width="1200" height="70" fill="${mix("#F4EDE0", "#9AA8C4", h)}" opacity="${0.5 - k * 0.1}" filter="url(#blur18)"/>`;
    });
    return s;
  };
  // 기와지붕(끝이 들린 처마). (x,y)=처마 가운데 아래, w=너비
  W.wxRoof = (x, y, w, s = 1, h = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M${-w / 2 - 40} -10 Q${-w / 2} 6 ${-w / 2 + 30} -20 L${-w / 2 + 90} -110 L${w / 2 - 90} -110 L${w / 2 - 30} -20 Q${w / 2} 6 ${w / 2 + 40} -10 Q${w / 2 + 10} -40 ${w / 2 - 10} -30 L0 -36 L${-w / 2 + 10} -30 Q${-w / 2 - 10} -40 ${-w / 2 - 40} -10 Z" fill="${mix(C.roof, "#232A3A", h)}" stroke="${C.line}" stroke-width="6"/>` +
    `<path d="M${-w / 2 + 90} -110 L${w / 2 - 90} -110 L${w / 2 - 110} -130 L${-w / 2 + 110} -130 Z" fill="${mix(C.roofHi, "#38425A", h)}" stroke="${C.line}" stroke-width="5"/>` +
    Array.from({ length: Math.floor(w / 40) }, (_, i) => `<line x1="${-w / 2 + 40 + i * 40}" y1="-104" x2="${-w / 2 + 34 + i * 40 + (i - w / 80) * 1.5}" y2="-26" stroke="${C.line}" stroke-width="2.5" opacity="0.35"/>`).join("") + `</g>`;
  W.lantern = (x, y, s = 1, lit = 1, t = 0) => {
    const f = 1 + 0.04 * Math.sin(t * 8 + x);
    return (lit > 0 ? W.glow(x, y, 150 * f * s, "#FFB060", 0.6 * lit) : "") + `<g transform="translate(${x} ${y}) scale(${s})"><line x1="0" y1="-90" x2="0" y2="-52" stroke="${C.line}" stroke-width="4"/>` +
      `<rect x="-22" y="-56" width="44" height="10" rx="3" fill="${C.ink}"/><ellipse cx="0" cy="0" rx="38" ry="48" fill="${mix("#B8402E", "#FF8A50", lit)}" stroke="${C.line}" stroke-width="4"/>` +
      `<path d="M-20 -42 Q-28 0 -20 42 M20 -42 Q28 0 20 42" stroke="${C.line}" stroke-width="2.5" fill="none" opacity="0.5"/><rect x="-22" y="44" width="44" height="10" rx="3" fill="${C.ink}"/><path d="M0 54 v26" stroke="${P.gold}" stroke-width="5"/></g>`;
  };
  W.pineTree = (x, y, s = 1, h = 0) => {
    const g = mix("#3E6A58", "#22383A", h), gh = mix("#5E8A6E", "#34504E", h);
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18 0 Q-30 -200 10 -360 Q40 -460 -20 -560 L6 -566 Q70 -460 34 -350 Q10 -200 22 0 Z" fill="#5A3E2E" stroke="${C.line}" stroke-width="5"/>` +
      [[-150, -420, 170, 46], [90, -520, 180, 50], [-60, -620, 150, 44], [150, -330, 120, 38]].map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${g}" stroke="${C.line}" stroke-width="5"/><ellipse cx="${cx - 10}" cy="${cy - 12}" rx="${rx * 0.7}" ry="${ry * 0.45}" fill="${gh}"/>`).join("") + `</g>`;
  };
  // 산길 + 도관 문(붉은 기둥 둘·기와지붕·현판). S01
  W.templeGate = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: "tg", base: 1020, moonX: 260 });
    s += `<path d="M0 1050 Q540 990 1080 1050 V1920 H0 Z" fill="${mix("#8A8070", "#3A3A4A", h)}"/>`;
    s += `<path d="M300 1920 Q460 1300 520 1080 L660 1080 Q720 1300 880 1920 Z" fill="${mix(C.stone, "#6A6A78", h)}"/>`;
    for (let y = 1110; y < 1920; y += 70) { const k = (y - 1080) / 840; s += `<line x1="${520 - k * 220}" y1="${y}" x2="${660 + k * 220}" y2="${y}" stroke="${C.stoneDk}" stroke-width="4" opacity="0.6"/>`; }
    // 문
    const gx = 590, gy = 1080;
    s += W.wxRoof(gx, gy - 300, 560, 1, h);
    s += `<rect x="${gx - 230}" y="${gy - 320}" width="460" height="40" fill="${C.red}" stroke="${C.line}" stroke-width="6"/>`;
    s += `<rect x="${gx - 70}" y="${gy - 300}" width="140" height="70" rx="6" fill="${C.ink}" stroke="${P.gold}" stroke-width="4"/><circle cx="${gx}" cy="${gy - 265}" r="20" fill="none" stroke="${P.gold}" stroke-width="5"/><path d="M${gx} ${gy - 285} v40 M${gx - 20} ${gy - 265} h40" stroke="${P.gold}" stroke-width="4"/>`;
    [-200, 200].forEach((dx) => { s += `<rect x="${gx + dx - 22}" y="${gy - 280}" width="44" height="280" fill="${C.redHi}" stroke="${C.line}" stroke-width="6"/><rect x="${gx + dx - 34}" y="${gy - 14}" width="68" height="20" rx="4" fill="${C.stoneDk}" stroke="${C.line}" stroke-width="4"/>`; });
    s += `<rect x="${gx - 178}" y="${gy - 280}" width="356" height="280" fill="#1E1A28" opacity="0.6"/>`;
    s += W.pineTree(150, 1140, 0.9, h) + W.lantern(gx - 260, gy - 150, 0.9, Math.max(0, h * 1.5 - 0.3), t) + W.lantern(gx + 260, gy - 150, 0.9, Math.max(0, h * 1.5 - 0.3), t);
    s += `<rect x="0" y="1600" width="1080" height="320" fill="${mix("#3E4A3E", "#1E2230", h)}" opacity="0.6" filter="url(#blur18)"/>`;
    return s;
  };
  // 도관 마당: 산 + 뒤쪽 본당(기둥·지붕) + 돌판 바닥 + 등불 + 소나무. o: hour
  W.courtyard = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "cy", base: 820, moonX: o.moonX === undefined ? 860 : o.moonX });
    // 본당
    s += `<rect x="140" y="660" width="800" height="300" fill="${mix("#D8CDB8", "#5A5A6A", h)}" stroke="${C.line}" stroke-width="6"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="${170 + i * 180}" y="700" width="40" height="260" fill="${mix(C.red, "#5A2A28", h)}" stroke="${C.line}" stroke-width="5"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${222 + i * 180}" y="730" width="116" height="200" fill="${mix("#F2E6CC", "#FFC070", h)}" stroke="${C.line}" stroke-width="4" opacity="${0.75 + 0.25 * h}"/><path d="M${222 + i * 180} 830 h116 M${280 + i * 180} 730 v200" stroke="${C.line}" stroke-width="3" opacity="0.5"/>`;
    s += W.wxRoof(540, 680, 900, 1, h);
    // 마당 돌판
    s += `<rect x="0" y="960" width="1080" height="960" fill="${mix(C.stone, "#5A5E70", h)}"/>`;
    for (let y = 1000; y < 1920; y += 80 + (y - 960) * 0.12) s += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="${mix(C.stoneDk, "#454858", h)}" stroke-width="4"/>`;
    for (let i = -6; i <= 6; i++) s += `<line x1="${540 + i * 90}" y1="960" x2="${540 + i * 260}" y2="1920" stroke="${mix(C.stoneDk, "#454858", h)}" stroke-width="3" opacity="0.6"/>`;
    s += W.pineTree(980, 1000, 0.8, h) + W.pineTree(70, 990, 0.7, h);
    const lit = Math.max(0, h * 1.6 - 0.4);
    s += W.lantern(250, 640, 0.8, lit, t) + W.lantern(830, 640, 0.8, lit, t);
    s += `<rect x="0" y="940" width="1080" height="60" fill="${mix("#F4EDE0", "#9AA8C4", h)}" opacity="0.35" filter="url(#blur18)"/>`;
    return s;
  };
  // 소나무 아래 명상 자리: 굽은 가지가 위를 덮고, 바위·방석·안개. o: hour
  W.pineNook = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "pn", base: 1060, moonX: 820 });
    s += `<path d="M0 1080 Q540 1040 1080 1080 V1920 H0 Z" fill="${mix("#7E8A72", "#2E3644", h)}"/>`;
    s += `<path d="M1080 120 Q760 180 600 330 Q520 400 380 420" fill="none" stroke="#4A3428" stroke-width="40" stroke-linecap="round"/>`;
    [[440, 400, 200, 50], [700, 290, 220, 56], [960, 200, 200, 52], [560, 470, 140, 36]].forEach(([cx, cy, rx, ry]) => {
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${mix("#3E6A58", "#22383A", h)}" stroke="${C.line}" stroke-width="5"/><ellipse cx="${cx - 12}" cy="${cy - 12}" rx="${rx * 0.7}" ry="${ry * 0.45}" fill="${mix("#5E8A6E", "#34504E", h)}"/>`;
    });
    s += `<path d="M720 1100 Q760 940 900 930 Q1040 940 1080 1000 V1110 Z" fill="${mix("#8A8494", "#3E4254", h)}" stroke="${C.line}" stroke-width="6"/>`;
    s += `<ellipse cx="${o.matX || 500}" cy="1150" rx="210" ry="40" fill="${mix("#D9B87A", "#7A6A50", h)}" stroke="${C.line}" stroke-width="5"/><ellipse cx="${o.matX || 500}" cy="1150" rx="150" ry="26" fill="none" stroke="#B8945A" stroke-width="4"/>`;
    s += `<rect x="0" y="1600" width="1080" height="320" fill="${mix("#3E4A3E", "#1E2230", h)}" opacity="0.55" filter="url(#blur18)"/>`;
    if (h > 0.5) s += W.lantern(150, 820, 0.9, 1, t);
    return s;
  };
  // 징: 둥근 청동판 + 가운데 혹 + 줄 + 나무 틀. swing(도), ring(0~1 울림)
  W.gong = (x, y, s = 1, swing = 0, ring = 0) => {
    const rings = ring > 0 ? [0, 1, 2].map((i) => { const k = (ring + i / 3) % 1; return `<circle cx="0" cy="0" r="${200 + k * 220}" fill="none" stroke="${P.gold}" stroke-width="${8 * (1 - k)}" opacity="${(0.8 * (1 - k) * Math.min(1, ring * 3)).toFixed(2)}"/>`; }).join("") : "";
    return `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<rect x="-260" y="-300" width="30" height="560" fill="#5A3E2E" stroke="${C.line}" stroke-width="5"/><rect x="230" y="-300" width="30" height="560" fill="#5A3E2E" stroke="${C.line}" stroke-width="5"/><rect x="-290" y="-320" width="580" height="40" rx="8" fill="${C.red}" stroke="${C.line}" stroke-width="5"/>` +
      `<g transform="translate(0 -40) rotate(${swing} 0 -240)"><line x1="-60" y1="-240" x2="-40" y2="-180" stroke="${C.ink}" stroke-width="6"/><line x1="60" y1="-240" x2="40" y2="-180" stroke="${C.ink}" stroke-width="6"/>${rings}` +
      `<circle r="190" fill="#C98B3A" stroke="${C.line}" stroke-width="8"/><circle r="150" fill="none" stroke="#A86A28" stroke-width="6"/><circle r="56" fill="#E0A848" stroke="#A86A28" stroke-width="6"/><ellipse cx="-60" cy="-80" rx="60" ry="26" fill="#FFE2A0" opacity="0.5" transform="rotate(-30 -60 -80)"/></g></g>`;
  };
  // 종각: 기둥 둘 + 지붕으로 화면을 액자처럼 감싼다. S04
  W.bellPavilion = (t, o = {}) => {
    const h = o.hour || 0.35;
    let s = W.wxSky(t, { hour: h, id: "bp", base: 1100, moonX: 200 });
    s += `<rect x="0" y="1150" width="1080" height="770" fill="${mix("#A89E8E", "#4A4A5A", h)}"/><rect x="60" y="1130" width="960" height="40" fill="${C.stoneDk}" stroke="${C.line}" stroke-width="5"/>`;
    s += `<rect x="40" y="260" width="56" height="880" fill="${C.redHi}" stroke="${C.line}" stroke-width="6"/><rect x="984" y="260" width="56" height="880" fill="${C.redHi}" stroke="${C.line}" stroke-width="6"/>`;
    s += W.wxRoof(540, 300, 1180, 1, h);
    return s;
  };
  // 산적 실루엣(엑스트라, 시트 불필요): 먹색 몸 + 주홍 두건 + 흰 눈 구멍 + 몽둥이. pose: stand | run | fly | down. p: 0~1
  W.bandit = (x, y, s = 1, o = {}) => {
    const pose = o.pose || "stand", p = o.p || 0, fl = o.flip ? -1 : 1, t = o.t || 0;
    const sw = Math.sin(Math.PI * 2 * p * 2);
    let la = 20, ra = -150, ll = 0, rl = 0, rot = 0, dy = 0, eyes = "slit";
    if (pose === "run") { la = 40 * sw + 30; ra = -140 + 20 * sw; ll = 30 * sw; rl = -30 * sw; rot = 8; dy = -Math.abs(sw) * 12; }
    if (pose === "fly") { la = 120; ra = -120; ll = 40; rl = -40; rot = -40 + p * 300; eyes = "x"; }
    if (pose === "down") { rot = -90; la = 160; ra = -170; ll = 10; rl = -10; eyes = "x"; }
    const leg = (dx, a) => `<g transform="translate(${dx} -110) rotate(${a})"><rect x="-17" y="0" width="34" height="112" rx="14" fill="${C.sil}" stroke="${C.silRim}" stroke-width="4"/></g>`;
    const arm = (dx, a, stick) => `<g transform="translate(${dx} -230) rotate(${a})"><rect x="-14" y="0" width="28" height="100" rx="12" fill="${C.sil}" stroke="${C.silRim}" stroke-width="4"/>${stick ? `<rect x="-8" y="70" width="16" height="190" rx="6" fill="#6A4A30" stroke="${C.line}" stroke-width="3" transform="rotate(-70 0 90)"/>` : ""}</g>`;
    const eye = eyes === "x" ? `<path d="M-26 -292 l14 12 m0 -12 l-14 12 M12 -292 l14 12 m0 -12 l-14 12" stroke="#FFF" stroke-width="4"/>` : `<ellipse cx="-18" cy="-286" rx="11" ry="5" fill="#FFF"/><ellipse cx="18" cy="-286" rx="11" ry="5" fill="#FFF"/>`;
    const fig = leg(-24, ll) + leg(24, rl) + arm(-50, la, false) + `<path d="M-60 -250 Q-70 -140 -46 -108 L46 -108 Q70 -140 60 -250 Q0 -276 -60 -250 Z" fill="${C.sil}" stroke="${C.silRim}" stroke-width="5"/>` +
      `<rect x="-62" y="-150" width="124" height="18" fill="#7A3A2A"/>` + `<circle cx="0" cy="-292" r="52" fill="${C.sil}" stroke="${C.silRim}" stroke-width="5"/>` +
      `<path d="M-54 -316 Q0 -334 54 -316 L52 -298 Q0 -314 -52 -298 Z" fill="#C9583A"/><path d="M-50 -308 q-40 ${-6 + sw * 6} -64 14 M-50 -306 q-30 ${10 + sw * 6} -50 30" stroke="#C9583A" stroke-width="8" fill="none" stroke-linecap="round"/>` + eye + arm(50, ra, true);
    const piv = pose === "down" ? -60 : -160;
    return `<g transform="translate(${x} ${y + dy * s}) scale(${fl * s} ${s})"><g transform="rotate(${rot} 0 ${piv})${pose === "down" ? " translate(-150 -10)" : ""}">${fig}</g>` + (pose === "down" ? W.dizzy(-60, -150, 50, t) : "") + `</g>`;
  };
  // 집중선(반전): 가운데 (cx,cy)에서 바깥으로
  W.speedLines = (t, cx, cy, color = "#FFF3DC", n = 36, op = 0.6) => {
    let s = "";
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ((i * 7) % 3) * 0.02, r1 = 280 + ((i * 53 + Math.floor(t * 12) * 31) % 160), r2 = 1400; s += `<path d="M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)} L${(cx + Math.cos(a + 0.03) * r2).toFixed(1)} ${(cy + Math.sin(a + 0.03) * r2).toFixed(1)} L${(cx + Math.cos(a - 0.03) * r2).toFixed(1)} ${(cy + Math.sin(a - 0.03) * r2).toFixed(1)} Z" fill="${color}" opacity="${op}"/>`; }
    return s;
  };
  // 'Zzz' 글자(금색·남색 외곽선, 지침 3)
  W.zzz = (t, x, y, size = 60) => [0, 1, 2].map((i) => { const ph = (t * 0.6 + i / 3) % 1; return W.text(x + i * size * 0.5 + ph * 30, y - i * size * 0.7 - ph * 60, "Z", size * (0.6 + 0.2 * i), P.gold, { sw: 8, opacity: Math.sin(Math.PI * ph).toFixed(2) }); }).join("");
})(typeof window !== "undefined" ? window : globalThis);
// ===== Tiny Fables 계절 소품(2026-11-04, No.2 Hidden Too Well): 가을 들판 → 눈 덮인 겨울 → 봄 새싹. Meadow Hollow 와 같은 '푹신' 부드러운 빛. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", soft: "#6E5236", bark: "#7A5434", barkDk: "#553820", dirt: "#6E4A2A", dirtDk: "#3E2A18", dirtHi: "#9A6E44" };
  const mix = (a, b, k) => {
    const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k));
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join("");
  };
  // 계절 색표: 하늘 위·아래, 먼 언덕 2겹, 숲 띠, 땅 위·아래, 전경 풀, 빛망울
  const SEASON = {
    autumn: { sky: ["#F2B872", "#FFE9C2"], hill: ["#D9A66A", "#C98A50"], band: "#B4562E", g: ["#D9A75A", "#A8703A"], front: "#6E3A1E", mote: "#FFE2A8", leaf: ["#E0703A", "#F2A43A", "#C9452E", "#E8C24A"] },
    winter: { sky: ["#9DB4D4", "#EAF0F8"], hill: ["#DCE6F2", "#C8D6EA"], band: "#8A9CB8", g: ["#F4F8FC", "#D6E2F0"], front: "#BFD0E6", mote: "#FFFFFF", leaf: [] },
    spring: { sky: ["#8FD0F2", "#FFF4D2"], hill: ["#B4DCA0", "#8CC47A"], band: "#5FA458", g: ["#A6D878", "#6FB050"], front: "#3E7A36", mote: "#FFF6C9", leaf: ["#FFB8D0", "#FFFFFF", "#FFE08A"] },
  };
  // 계절 들판: o.season(autumn|winter|spring), o.hour(0 낮 → 1 노을), o.horizon, o.id, o.sunX, o.tree(x|false), o.treeY, o.treeS
  W.seasonField = (t, o = {}) => {
    const S = SEASON[o.season || "autumn"], h = o.hour || 0, hz = o.horizon || 980, id = o.id || "sf";
    const dusk = (c) => mix(c, "#E0785A", h * 0.35);
    let s = `<defs><linearGradient id="${id}Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dusk(S.sky[0])}"/><stop offset="1" stop-color="${dusk(S.sky[1])}"/></linearGradient>` +
      `<linearGradient id="${id}G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dusk(S.g[0])}"/><stop offset="1" stop-color="${dusk(S.g[1])}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}Sky)"/>`;
    const sx = o.sunX === undefined ? 780 : o.sunX, sy = hz - 360 + h * 220;
    if (o.season !== "winter") s += W.glow(sx, sy, 230, mix("#FFF4C8", "#FF9A4A", h), 0.85) + `<circle cx="${sx}" cy="${sy}" r="68" fill="${mix("#FFF8DE", "#FFB46A", h)}" opacity="0.95"/>`;
    else s += W.glow(sx, sy, 260, "#FFFFFF", 0.5);
    s += `<path d="M0 ${hz - 90} Q220 ${hz - 200} 440 ${hz - 110} T840 ${hz - 130} T1080 ${hz - 100} V${hz + 40} H0 Z" fill="${dusk(S.hill[0])}" opacity="0.9"/>`;
    s += `<path d="M0 ${hz - 40} Q280 ${hz - 130} 580 ${hz - 50} T1080 ${hz - 70} V${hz + 40} H0 Z" fill="${dusk(S.hill[1])}"/>`;
    let f = "";
    for (let i = 0; i < 14; i++) { const x = i * 84 - 20, r = 44 + (i * 37) % 30; f += `<circle cx="${x}" cy="${hz - 20 - (i * 53) % 34}" r="${r}"/>`; }
    s += `<g fill="${dusk(S.band)}">${f}</g><rect x="0" y="${hz - 20}" width="1080" height="40" fill="${dusk(S.band)}"/>`;
    if (o.season === "winter") s += `<g fill="#FFFFFF" opacity="0.85">${[0, 2, 4, 6, 8, 10, 12].map((i) => `<ellipse cx="${i * 84 - 20}" cy="${hz - 50 - (i * 53) % 34}" rx="${34 + (i * 37) % 20}" ry="16"/>`).join("")}</g>`;
    if (o.tree !== undefined && o.tree !== false) s += W.seasonTree(o.tree, o.treeY || hz + 30, o.treeS || 0.6, o.season);
    s += `<path d="M0 ${hz} Q540 ${hz - 30} 1080 ${hz} V1920 H0 Z" fill="url(#${id}G)"/>`;
    // 땅 무늬(결정적 배치): 가을 낙엽 · 겨울 눈 언덕 그림자 · 봄 꽃과 클로버
    for (let i = 0; i < 44; i++) {
      const x = (i * 211) % 1080, y = hz + 40 + ((i * 137) % 900), r = 6 + (y - hz) / 70;
      if (o.season === "autumn") s += `<path transform="translate(${x} ${y}) rotate(${(i * 47) % 180}) scale(${(r / 10).toFixed(2)})" d="M0 0 C6 -10 18 -10 22 0 C18 8 6 8 0 0 Z" fill="${S.leaf[i % 4]}" opacity="0.85"/>`;
      else if (o.season === "winter") s += i % 3 ? "" : `<ellipse cx="${x}" cy="${y}" rx="${r * 6}" ry="${r * 1.1}" fill="#B8C8E0" opacity="0.45"/><ellipse cx="${x - r}" cy="${y - r * 0.6}" rx="${r * 4}" ry="${r * 0.6}" fill="#FFFFFF" opacity="0.8"/>`;
      else s += i % 3 === 0 ? `<g transform="translate(${x} ${y})"><circle r="${r * 0.75}" fill="${S.leaf[i % 3]}"/><circle r="${r * 0.3}" fill="#FFD166"/></g>`
        : `<g transform="translate(${x} ${y})" fill="#4E8A3E" opacity="0.7"><circle cx="${-r * 0.6}" r="${r * 0.6}"/><circle cx="${r * 0.6}" r="${r * 0.6}"/><circle cy="${-r * 0.7}" r="${r * 0.6}"/></g>`;
    }
    if (o.ground) s += o.ground;
    // 빛망울
    for (let i = 0; i < 12; i++) {
      const ph = (t * 0.07 + i * 0.173) % 1, x = (i * 197 + Math.sin(t * 0.6 + i) * 26) % 1080, y = 360 + ((i * 263) % 760) - ph * 140;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${6 + (i % 4) * 5}" fill="${S.mote}" opacity="${(0.2 + 0.2 * Math.sin(ph * Math.PI)).toFixed(2)}" filter="url(#blur6)"/>`;
    }
    s += o.season === "winter" ? W.snowBank(t) : W.grassFront(t, dusk(S.front));
    if (h > 0) s += `<rect width="1080" height="1920" fill="#FF8A4A" opacity="${(0.1 * h).toFixed(3)}"/>`;
    return s;
  };
  // 계절 나무(Meadow Hollow 참나무와 같은 줄기): 가을 주황 잎 · 겨울 눈 쌓인 맨가지 · 봄 연두 잎 + 분홍 꽃
  W.seasonTree = (x, y, s = 1, season = "autumn") => {
    const trunk = `<path d="M-70 0 Q-40 -40 -44 -260 Q-46 -330 -110 -380 L-80 -400 Q-20 -360 -6 -300 Q10 -360 70 -400 L96 -380 Q40 -330 40 -260 Q36 -40 70 0 Q30 -12 0 -10 Q-30 -12 -70 0 Z" fill="${C.bark}" stroke="${C.barkDk}" stroke-width="6"/>` +
      `<path d="M-20 -60 q-6 -80 4 -160 M18 -40 q8 -90 -2 -170" stroke="${C.barkDk}" stroke-width="5" fill="none" opacity="0.6"/>`;
    const big = [[-230, -440, 150], [0, -560, 190], [220, -450, 160], [-120, -620, 140], [130, -640, 140], [-300, -560, 110], [300, -560, 110]];
    const hi = [[-200, -480, 70], [30, -620, 90], [240, -500, 70], [-90, -660, 60], [150, -680, 60]];
    let crown = "";
    if (season === "winter") {
      crown = `<path d="M-100 -380 L-200 -520 M-200 -520 L-260 -560 M-200 -520 L-190 -620 M80 -390 L190 -540 M190 -540 L280 -580 M190 -540 L170 -650 M0 -320 L10 -640" stroke="${C.bark}" stroke-width="22" stroke-linecap="round" fill="none"/>` +
        `<path d="M-230 -540 q30 -20 60 0 M150 -560 q40 -24 80 0 M-30 -600 q40 -24 80 0" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" fill="none"/>`;
    } else {
      const leaf = season === "spring" ? "#7CC25E" : "#E0803A", leafDk = season === "spring" ? "#3E7A36" : "#9A4A22", leafHi = season === "spring" ? "#B4E28A" : "#F6C04A";
      crown = big.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${leaf}" stroke="${leafDk}" stroke-width="6"/>`).join("") +
        hi.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${leafHi}" opacity="0.55"/>`).join("");
      if (season === "spring") crown += [[-240, -470], [-60, -640], [120, -560], [260, -470], [-150, -560], [40, -470], [200, -650]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="14" fill="#FFC6DA" stroke="#E08AA8" stroke-width="3"/>`).join("");
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${trunk}${crown}</g>`;
  };
  // 눈 쌓인 전경 둑(겨울 아래쪽 비우지 않기, 지침 4)
  W.snowBank = (t) => {
    let d = "M0 1920 V1760";
    for (let x = 0; x <= 1080; x += 120) d += ` Q${x + 60} ${1700 - (x * 7) % 50} ${x + 120} 1760`;
    return `<path d="${d} V1920 Z" fill="#FFFFFF" stroke="#C8D6EA" stroke-width="6"/><path d="M0 1800 Q540 1770 1080 1800" stroke="#DCE6F2" stroke-width="10" fill="none" opacity="0.8"/>`;
  };
  // 떨어지는 낙엽(가을) · 내리는 눈(겨울) · 날리는 꽃잎(봄)
  W.fallingLeaves = (t, n = 14, colors = ["#E0703A", "#F2A43A", "#C9452E", "#E8C24A"]) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const ph = (t * (0.12 + (i % 4) * 0.02) + i * 0.137) % 1, x = (i * 173 + Math.sin(t * 1.3 + i) * 50) % 1080, y = -40 + ph * 1500;
      s += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t * 90 + i * 40) % 360).toFixed(1)}) scale(${(1 + (i % 3) * 0.4).toFixed(2)})" d="M0 0 C6 -10 18 -10 22 0 C18 8 6 8 0 0 Z" fill="${colors[i % colors.length]}" stroke="#7A3A1E" stroke-width="1.5" opacity="0.9"/>`;
    }
    return s;
  };
  W.snowfall = (t, n = 40, k = 1) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const ph = (t * (0.08 + (i % 5) * 0.015) + i * 0.071) % 1, x = (i * 137 + Math.sin(t * 0.9 + i) * 30) % 1080, y = -20 + ph * 1940, r = 4 + (i % 4) * 3;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#FFFFFF" opacity="${(0.85 * k).toFixed(2)}"/>`;
    }
    return s;
  };
  // 판 구멍(흙 구멍 + 옆 흙더미). snow 1 이면 눈 구멍(흰 테두리). (x,y)=구멍 가운데, s=크기
  W.dirtHole = (x, y, s = 1, snow = 0, k = 1) => k <= 0 ? "" : `<g transform="translate(${x} ${y}) scale(${(s * W.pop(k)).toFixed(3)})">` +
    `<path d="M70 0 Q110 -40 150 -10 Q170 10 120 16 Q90 18 70 0 Z" fill="${snow ? "#E6EEF8" : C.dirtHi}" stroke="${snow ? "#B8C8E0" : C.dirt}" stroke-width="4"/>` +
    (snow ? `<circle cx="104" cy="-6" r="10" fill="${C.dirt}" opacity="0.7"/><circle cx="130" cy="2" r="7" fill="${C.dirt}" opacity="0.6"/>` : "") +
    `<ellipse rx="70" ry="22" fill="${snow ? "#FFFFFF" : C.dirt}" stroke="${snow ? "#B8C8E0" : C.dirtDk}" stroke-width="5"/><ellipse cy="4" rx="54" ry="15" fill="${C.dirtDk}"/></g>`;
  // 흙으로 덮은 자리(작은 흙 둔덕 + 잔가지 표시)
  W.dirtMound = (x, y, s = 1, k = 1) => k <= 0 ? "" : `<g transform="translate(${x} ${y}) scale(${(s * W.pop(k)).toFixed(3)})"><path d="M-60 0 Q-40 -34 0 -36 Q40 -34 60 0 Z" fill="${C.dirtHi}" stroke="${C.dirt}" stroke-width="5"/>` +
    `<path d="M-20 -24 q10 -6 18 2 M10 -18 q12 -8 22 0" stroke="${C.dirt}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  // 바위 · 속 빈 통나무(숨기는 자리)
  W.rock = (x, y, s = 1, season = "autumn") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-150 0 Q-170 -90 -90 -140 Q-10 -190 80 -150 Q170 -110 160 0 Z" fill="#A8A29A" stroke="#5E5A56" stroke-width="7"/>` +
    `<path d="M-90 -120 Q-30 -160 40 -140" stroke="#D6D0C6" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M-60 -40 q30 -14 60 4 M40 -70 q30 -10 50 6" stroke="#7E7A74" stroke-width="5" fill="none"/>` +
    (season === "winter" ? `<path d="M-130 -110 Q-40 -200 90 -160 Q150 -130 150 -90 Q60 -150 -130 -110 Z" fill="#FFFFFF" stroke="#C8D6EA" stroke-width="4"/>` : "") + `</g>`;
  W.hollowLog = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-220" y="-150" width="400" height="150" rx="70" fill="${C.bark}" stroke="${C.barkDk}" stroke-width="7"/>` +
    `<path d="M-180 -110 Q-40 -126 150 -108 M-170 -46 Q0 -60 150 -40" stroke="${C.barkDk}" stroke-width="5" fill="none" opacity="0.6"/>` +
    `<ellipse cx="180" cy="-75" rx="58" ry="75" fill="#C99A62" stroke="${C.barkDk}" stroke-width="7"/><ellipse cx="180" cy="-75" rx="40" ry="56" fill="#2A1C10"/><ellipse cx="180" cy="-75" rx="20" ry="30" fill="none" stroke="#A87A48" stroke-width="4"/>` +
    `<path d="M-120 -150 q10 -30 40 -26 q-10 20 -40 26 Z" fill="#6A9A4C"/></g>`;
  // 도토리 더미
  W.acornPile = (x, y, s = 1, n = 9) => {
    const spots = [[-60, -20, -12], [0, -24, 8], [60, -20, 20], [-30, -64, -20], [30, -64, 14], [0, -104, 0], [-90, 6, 30], [90, 6, -24], [0, 10, 4]];
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="40" rx="140" ry="18" fill="#000" opacity="0.15"/>` + spots.slice(0, n).map(([a, b, r]) => W.acorn(a, b, 0.9, r)).join("") + `</g>`;
  };
  // 보물 지도 종이(점선 길 + X 표시). tear(0~1): 반으로 찢어져 양쪽으로 날아간다
  W.treasureMap = (x, y, s = 1, tear = 0, rot = -6) => {
    const half = (side) => {
      const k = W.easeOut(tear), dx = side * (8 + k * 160), dy = k * 120, r = side * k * 40;
      const clip = side < 0 ? "M-130 -100 L6 -100 L-8 -60 L10 -20 L-6 20 L8 60 L-4 100 L-130 100 Z" : "M130 -100 L6 -100 L-8 -60 L10 -20 L-6 20 L8 60 L-4 100 L130 100 Z";
      return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${r.toFixed(1)})" opacity="${(1 - Math.max(0, tear - 0.6) * 2.5).toFixed(2)}"><clipPath id="tmap${side < 0 ? "L" : "R"}"><path d="${clip}"/></clipPath><g clip-path="url(#tmap${side < 0 ? "L" : "R"})">` +
        `<rect x="-120" y="-90" width="240" height="180" rx="10" fill="#F4E2B8" stroke="#8E6A44" stroke-width="6"/>` +
        `<path d="M-90 50 Q-50 -10 -10 30 T70 -40" stroke="#8E6A44" stroke-width="5" stroke-dasharray="12 10" fill="none"/>` +
        `<path d="M58 -56 l26 26 M84 -56 l-26 26" stroke="#C9452E" stroke-width="9" stroke-linecap="round"/><circle cx="-80" cy="-50" r="12" fill="#7DBB5A"/><circle cx="-40" cy="-62" r="9" fill="#7DBB5A"/></g></g>`;
    };
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${half(-1)}${half(1)}</g>`;
  };
  // 아기 참나무 새싹: 줄기 + 참나무 잎 4장 + 밑동의 빈 도토리 깍정이. k(0~1) 자라남, 키 약 300·s
  W.sprout = (x, y, s = 1, k = 1, t = 0) => {
    if (k <= 0) return "";
    const g = W.easeOut(Math.min(1, k)), sw = Math.sin(t * 1.6 + x * 0.01) * 4 * g, hgt = 260 * g;
    const leaf = (lx, ly, a, sc) => `<g transform="translate(${lx} ${ly}) rotate(${a}) scale(${(sc * W.pop(k)).toFixed(3)})"><path d="M0 0 C10 -14 4 -26 14 -34 C26 -30 22 -46 34 -50 C44 -42 50 -56 62 -52 C66 -38 78 -34 74 -20 C84 -10 78 2 64 4 C50 14 26 10 0 0 Z" fill="#7CC25E" stroke="#3E7A36" stroke-width="4"/><path d="M4 -2 Q36 -18 66 -24" stroke="#3E7A36" stroke-width="3" fill="none"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<ellipse cy="6" rx="70" ry="14" fill="#000" opacity="0.15"/><path d="M-50 4 Q-30 -18 0 -20 Q30 -18 50 4 Z" fill="${C.dirtHi}" stroke="${C.dirt}" stroke-width="4"/>` +
      `<path d="M-26 0 Q-26 -26 0 -28 Q26 -26 26 0 Q0 8 -26 0 Z" fill="#7A5230" stroke="${C.line}" stroke-width="4" transform="translate(-34 -4) rotate(-24)"/>` +
      `<path d="M0 -10 Q${sw * 0.5} ${-hgt * 0.5} ${sw} ${-hgt}" stroke="#5E8A3A" stroke-width="12" fill="none" stroke-linecap="round"/>` +
      (k > 0.3 ? leaf(sw * 0.6, -hgt * 0.55, -150, 1.1) + leaf(sw * 0.6, -hgt * 0.55, -30, 1.1) : "") +
      (k > 0.5 ? leaf(sw, -hgt, -120, 1.25) + leaf(sw, -hgt, -60, 1.25) : "") + `</g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== 시즌 1 6화 The Wizard's Allowance (2026-11-04): 마을 장터 — 줄무늬 차양 노점·깃발 줄·돌바닥·책방 진열장·동전. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", coin: "#FFD166", coinDk: "#C9902E", stone: "#C9B79A", stoneDk: "#A8957A" };
  // 장터 광장: o.hour(0 한낮 → 1 늦은 오후), o.stalls(true), o.horizon(기본 1000)
  W.market = (t, o = {}) => {
    const h = o.hour || 0, hz = o.horizon || 1000, id = o.id || "mk";
    const mix = (a, b, k) => { const f = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [f(a), f(b)]; return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, k))).toString(16).padStart(2, "0")).join(""); };
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#7CC4EC", "#F29A5A", h)}"/><stop offset="1" stop-color="${mix("#E8F4F0", "#FFE0A8", h)}"/></linearGradient>` +
      `<pattern id="${id}C" width="120" height="70" patternUnits="userSpaceOnUse"><rect width="120" height="70" fill="${C.stone}"/><path d="M0 35 H120 M60 0 V35 M0 35 V70 M120 35 V70" stroke="${C.stoneDk}" stroke-width="5"/><ellipse cx="30" cy="16" rx="16" ry="5" fill="#E3D4BA" opacity="0.6"/><ellipse cx="92" cy="52" rx="16" ry="5" fill="#E3D4BA" opacity="0.6"/></pattern></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}S)"/>` + W.glow(o.sunX === undefined ? 820 : o.sunX, 420 + h * 200, 220, mix("#FFF6D8", "#FFB46A", h), 0.7);
    // 먼 지붕들
    s += `<g fill="${mix("#B98A6A", "#9A6A5A", h)}" stroke="${C.line}" stroke-width="6">` + [[-40, 260], [210, 220], [440, 280], [700, 230], [930, 260]].map(([x, w]) => `<path d="M${x} ${hz - 40} L${x + w / 2} ${hz - 200 - (x % 3) * 20} L${x + w} ${hz - 40} Z"/>`).join("") + `</g>`;
    s += `<rect x="0" y="${hz - 60}" width="1080" height="80" fill="${mix("#E3C9A8", "#D8B090", h)}" stroke="${C.line}" stroke-width="6"/>`;
    if (o.stalls !== false) s += W.stall(150, hz + 40, 1, "#E86A5A", t) + W.stall(930, hz + 40, 1, "#5A9ADB", t + 1);
    s += `<rect x="0" y="${hz + 30}" width="1080" height="${1920 - hz}" fill="url(#${id}C)"/><rect x="0" y="${hz + 30}" width="1080" height="${1920 - hz}" fill="#000" opacity="0.06"/>`;
    s += `<line x1="0" y1="${hz + 30}" x2="1080" y2="${hz + 30}" stroke="${C.line}" stroke-width="7"/>`;
    s += W.bunting(t, 260, o.flags);
    if (h > 0) s += `<rect width="1080" height="1920" fill="#FF8A4A" opacity="${(0.1 * h).toFixed(3)}"/>`;
    return s;
  };
  // 노점: 기둥 + 줄무늬 차양 + 판매대 + 과일 바구니
  W.stall = (x, y, s = 1, color = "#E86A5A", t = 0) => {
    let st = "";
    for (let i = 0; i < 6; i++) st += `<path d="M${-180 + i * 60} -330 h60 v70 q-30 ${18 + Math.sin(t * 2 + i) * 4} -60 0 Z" fill="${i % 2 ? "#FFF8EE" : color}" stroke="${C.line}" stroke-width="5"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-170" y="-330" width="16" height="330" fill="#8C6A50" stroke="${C.line}" stroke-width="5"/><rect x="154" y="-330" width="16" height="330" fill="#8C6A50" stroke="${C.line}" stroke-width="5"/>` +
      `<path d="M-200 -330 L200 -330 L180 -380 L-180 -380 Z" fill="${color}" stroke="${C.line}" stroke-width="5"/>${st}` +
      `<rect x="-190" y="-130" width="380" height="130" fill="#B98A5E" stroke="${C.line}" stroke-width="6"/><path d="M-190 -90 H190 M-190 -50 H190" stroke="#9A6E44" stroke-width="4"/>` +
      [[-110, "#E8504A"], [-30, "#F2A43A"], [50, "#7DBB5A"], [120, "#E8504A"]].map(([bx, c]) => `<ellipse cx="${bx}" cy="-140" rx="34" ry="14" fill="#8C5A3C" stroke="${C.line}" stroke-width="4"/><circle cx="${bx - 12}" cy="-154" r="13" fill="${c}" stroke="${C.line}" stroke-width="3"/><circle cx="${bx + 10}" cy="-156" r="13" fill="${c}" stroke="${C.line}" stroke-width="3"/>`).join("") + `</g>`;
  };
  // 깃발 줄(삼각기)
  W.bunting = (t, y = 260, on = true) => {
    if (on === false) return "";
    let s = `<path d="M-20 ${y} Q540 ${y + 90} 1100 ${y}" fill="none" stroke="${C.line}" stroke-width="4"/>`;
    const cols = ["#E86A5A", "#FFD166", "#5A9ADB", "#7DBB5A"];
    for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, x = -20 + u * 1120, yy = y + 90 * 4 * u * (1 - u) * 0.5 + 4, sw = Math.sin(t * 2.4 + i) * 5; s += `<path d="M${x - 26} ${yy} L${x + 26} ${yy} L${x + sw} ${yy + 56} Z" fill="${cols[i % 4]}" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/>`; }
    return s;
  };
  // 책방 진열장: 창틀 + 유리 반사 + 선반 위 빛나는 마도서 + 가격표(금색 글자, 지침 3)
  W.bookWindow = (t, o = {}) => {
    let s = `<rect width="1080" height="1920" fill="url(#wood2)"/><rect width="1080" height="1920" fill="#3A2A20" opacity="0.25"/>`;
    s += `<rect x="90" y="300" width="900" height="900" rx="26" fill="#6E4A32" stroke="${C.line}" stroke-width="10"/>`;
    s += `<rect x="130" y="340" width="820" height="820" rx="14" fill="#2E2340"/>`;
    s += W.glow(540, 700, 300, "#B9A9F5", 0.55 + 0.1 * Math.sin(t * 2));
    s += `<rect x="150" y="900" width="780" height="34" fill="#8C6A50" stroke="${C.line}" stroke-width="6"/>`;
    [[210, 70, "#8C3A2D"], [290, 56, "#3E6A8A"], [800, 60, "#5A7A3A"], [870, 50, "#8C5A2D"]].forEach(([x, w, c], i) => { s += `<rect x="${x}" y="${900 - 180 - (i % 2) * 30}" width="${w}" height="${180 + (i % 2) * 30}" rx="6" fill="${c}" stroke="${C.line}" stroke-width="6"/><rect x="${x + 10}" y="${900 - 150}" width="${w - 20}" height="12" fill="#FFD166" opacity="0.7"/>`; });
    // 마도서(가운데, 비스듬히 세움)
    s += `<g transform="translate(540 900) rotate(-6)"><rect x="-150" y="-330" width="300" height="330" rx="14" fill="#5B3FA8" stroke="${C.line}" stroke-width="9"/><rect x="-150" y="-330" width="40" height="330" rx="10" fill="#3E2A7A"/>` +
      `<circle cx="20" cy="-170" r="70" fill="none" stroke="#FFD166" stroke-width="8"/><path d="M20 -230 L36 -186 L82 -186 L45 -158 L58 -114 L20 -140 L-18 -114 L-5 -158 L-42 -186 L4 -186 Z" fill="#FFD166" stroke="${C.line}" stroke-width="4"/>` +
      `<rect x="-120" y="-300" width="260" height="10" fill="#FFD166" opacity="0.6"/><rect x="-120" y="-40" width="260" height="10" fill="#FFD166" opacity="0.6"/></g>`;
    // 가격표(끈에 매달림)
    const sw = Math.sin(t * 2.2) * 4;
    s += `<g transform="translate(700 960) rotate(${8 + sw})"><path d="M-60 -40 L-110 -110" stroke="#E3C9A8" stroke-width="5"/><path d="M-80 -40 L120 -40 L150 0 L120 40 L-80 40 Z" fill="#FFF3DC" stroke="${C.line}" stroke-width="6"/><circle cx="-62" cy="0" r="9" fill="${C.line}"/>` + W.text(36, 20, "50", 64, P.gold, { sw: 10 }) + `</g>`;
    // 유리 반사
    s += `<path d="M160 360 L330 360 L160 640 Z" fill="#FFFFFF" opacity="0.12"/><path d="M380 360 L430 360 L160 820 L160 740 Z" fill="#FFFFFF" opacity="0.08"/>`;
    s += `<rect x="90" y="1200" width="900" height="40" fill="#5A3D2B" stroke="${C.line}" stroke-width="8"/>`;
    s += `<rect x="0" y="1240" width="1080" height="680" fill="url(#mkbwC)"/>`;
    s += `<defs><pattern id="mkbwC" width="120" height="70" patternUnits="userSpaceOnUse"><rect width="120" height="70" fill="${C.stone}"/><path d="M0 35 H120 M60 0 V35 M0 35 V70 M120 35 V70" stroke="${C.stoneDk}" stroke-width="5"/></pattern></defs>`;
    return s;
  };
  // 동전: 금색 원 + 테두리 + 별 각인. tilt(0~1) 납작하게 돌기
  W.coin = (x, y, s = 1, tilt = 0) => {
    const sx = Math.max(0.15, Math.abs(Math.cos(tilt * Math.PI)));
    return `<g transform="translate(${x.toFixed ? x.toFixed(1) : x} ${y.toFixed ? y.toFixed(1) : y}) scale(${(s * sx).toFixed(3)} ${s})"><circle r="26" fill="${C.coin}" stroke="${C.line}" stroke-width="5"/><circle r="17" fill="none" stroke="${C.coinDk}" stroke-width="4"/><path d="M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6 Z" fill="${C.coinDk}"/><ellipse cx="-9" cy="-11" rx="7" ry="4" fill="#FFF3C4" opacity="0.8"/></g>`;
  };
  // 쏟아지는 동전: k(0~1) 진행, (x0,y0) 떨어질 곳, n 개
  W.coinRain = (t, k, x0 = 540, y0 = 1100, n = 18, spread = 460) => {
    if (k <= 0) return "";
    let s = "";
    for (let i = 0; i < n; i++) {
      const st = (i * 0.37) % 1 * 0.6, u = W.clamp((k - st) / 0.4);
      if (u <= 0) continue;
      const fx = x0 + (((i * 173) % 100) / 100 - 0.5) * spread, sx = fx + (i % 2 ? 1 : -1) * (300 + (i * 61) % 200);
      const x = W.lerp(sx, fx, u), y = W.lerp(200 + (i * 47) % 300, y0 - (i % 4) * 14, u) - Math.sin(Math.PI * u) * 260;
      s += W.coin(x, y, 0.9 + (i % 3) * 0.2, t * 2 + i * 0.3);
    }
    return s;
  };
  // 동전 그릇(나무 그릇 + 쌓인 동전). fill(0~1)
  W.coinBowl = (x, y, s = 1, fill = 0) => {
    let c = "";
    const n = Math.round(fill * 14);
    for (let i = 0; i < n; i++) c += W.coin(-80 + (i % 5) * 40 + (Math.floor(i / 5) % 2) * 20, -40 - Math.floor(i / 5) * 26, 0.8, 0.1 + (i % 3) * 0.12);
    return `<g transform="translate(${x} ${y}) scale(${s})">${c}<path d="M-130 -50 Q-120 20 0 24 Q120 20 130 -50 Z" fill="#9A6E44" stroke="${C.line}" stroke-width="7"/><path d="M-110 -30 Q0 -10 110 -30" stroke="#B98A5E" stroke-width="6" fill="none"/></g>`;
  };
  // 나무 상자 무대 + MAGIC SHOW 팻말
  W.crateStage = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-120" width="300" height="120" fill="#B98A5E" stroke="${C.line}" stroke-width="8"/><path d="M-150 -120 L150 0 M150 -120 L-150 0" stroke="#8C6A50" stroke-width="10"/><rect x="-150" y="-120" width="300" height="120" fill="none" stroke="${C.line}" stroke-width="8"/></g>`;
  W.showSign = (x, y, s = 1, rot = -4) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-12" y="-40" width="24" height="300" fill="#8C6A50" stroke="${C.line}" stroke-width="6"/><rect x="-170" y="-170" width="340" height="150" rx="14" fill="#5B3FA8" stroke="${C.line}" stroke-width="8"/>` +
    W.text(0, -110, "MAGIC", 62, P.gold, { sw: 10 }) + W.text(0, -48, "SHOW", 62, P.gold, { sw: 10 }) + `</g>`;
  // 사과(공중부양용)
  W.apple = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -30 C-40 -50 -60 -10 -50 20 C-40 52 -10 56 0 44 C10 56 40 52 50 20 C60 -10 40 -50 0 -30 Z" fill="#E8504A" stroke="${C.line}" stroke-width="6"/><path d="M0 -30 q2 -20 10 -30" stroke="#5A3D2B" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M8 -46 q22 -14 34 4 q-20 8 -34 -4 Z" fill="#7DBB5A" stroke="${C.line}" stroke-width="4"/><ellipse cx="-24" cy="-6" rx="9" ry="14" fill="#FFB0A0" opacity="0.7"/></g>`;
  // 피식 연기
  W.puff = (x, y, k, s = 1) => k <= 0 || k >= 1 ? "" : `<g transform="translate(${x} ${y - k * 120} ) scale(${(s * (0.6 + k)).toFixed(3)})" opacity="${(1 - k).toFixed(2)}" fill="#C9C3D8" stroke="#8A84A0" stroke-width="4"><circle cx="-30" r="34"/><circle cx="20" cy="-20" r="40"/><circle cx="40" cy="20" r="28"/><circle cx="-10" cy="24" r="30"/></g>`;
  // 웃음 글자(HA!) 들썩
  W.laughText = (t, x, y, k = 1, size = 90) => k <= 0 ? "" : [0, 1, 2].map((i) => { const b = Math.abs(Math.sin(t * 9 + i * 1.3)) * 18; return W.text(x + (i - 1) * size * 1.6, y - b - (i % 2) * 40, "HA!", size, P.white, { sw: 12, opacity: Math.min(1, k * 1.5).toFixed(2), transform: `rotate(${(i - 1) * 10} ${x + (i - 1) * size * 1.6} ${y})` }); }).join("");
})(typeof window !== "undefined" ? window : globalThis);
// ===== Cozy Critters No.2 Bath Day (2026-11-05): 할머니 집 욕실·빨래 바구니·커튼 숨기·할머니 손(손만)·거품. '푹신' 그림체 톤. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { soft: "#7A5A44", tile: "#DDEFF2", tileLn: "#B8D6DC", tub: "#FFFFFF", tubSh: "#D6E6EA", foot: "#C9A27E", skin: "#F2CBB0", skinSh: "#D9A88A", sleeve: "#B9A0D8" };
  // 욕실: 하늘색 타일 벽 + 창(햇살) + 수건걸이 + 다리 달린 욕조(거품) + 나무 바닥 + 김. o.steam(0~1), o.bubbles(true), o.tubX(540), o.hour
  W.bathroom = (t, o = {}) => {
    const tx = o.tubX === undefined ? 540 : o.tubX;
    let s = `<defs><pattern id="tileP" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="${C.tile}"/><path d="M0 0 H90 V90" fill="none" stroke="${C.tileLn}" stroke-width="5"/><circle cx="45" cy="45" r="6" fill="#FFFFFF" opacity="0.5"/></pattern>` +
      `<linearGradient id="bfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C99A6E"/><stop offset="1" stop-color="#A8784C"/></linearGradient>` +
      `<linearGradient id="tubG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.75" stop-color="#F2F8FA"/><stop offset="1" stop-color="${C.tubSh}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#tileP)"/><rect width="1080" height="420" fill="#3A5A6A" opacity="0.15" filter="url(#blur40)"/>`;
    s += `<rect x="700" y="300" width="260" height="300" rx="20" fill="#B9855A"/><rect x="716" y="316" width="228" height="268" rx="12" fill="#CDEBFA"/><path d="M830 316 V584 M716 450 H944" stroke="#B9855A" stroke-width="10"/>`;
    s += `<path d="M716 316 L944 316 L1080 1300 L560 1300 Z" fill="#FFF6D6" opacity="0.18" filter="url(#blur18)"/>`;
    s += `<rect x="90" y="520" width="240" height="14" rx="7" fill="#B9855A"/><path d="M120 534 h180 v190 q-90 20 -180 0 Z" fill="#F4B9B0"/><path d="M120 690 q90 16 180 0" stroke="#FFF1E6" stroke-width="8" fill="none"/>`;
    s += `<rect x="0" y="1150" width="1080" height="770" fill="url(#bfl)"/>`;
    for (let y = 1220; y < 1920; y += 84) s += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="#8A5A34" stroke-width="3" opacity="0.5"/>`;
    s += `<ellipse cx="${tx}" cy="1500" rx="300" ry="60" fill="#F4C8C0" opacity="0.9"/>`;
    s += W.tubBack(tx, 1150, 1);
    if (o.steam) for (let i = 0; i < 5; i++) { const ph = (t * 0.25 + i * 0.2) % 1; s += `<circle cx="${tx - 200 + i * 100 + Math.sin(t + i) * 20}" cy="${820 - ph * 360}" r="${50 + ph * 50}" fill="#FFFFFF" opacity="${(0.3 * o.steam * Math.sin(ph * Math.PI)).toFixed(2)}" filter="url(#blur18)"/>`; }
    return s;
  };
  // 욕조 뒷면(안쪽 물) / 앞면(테두리+다리+거품). 동물은 둘 사이에 그린다. (x,y)=욕조 바닥 가운데, s=크기
  W.tubBack = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-300" rx="330" ry="54" fill="#E6F2F5"/><ellipse cx="0" cy="-292" rx="300" ry="40" fill="#9FD8EA"/></g>`;
  W.tubFront = (x, y, s = 1, t = 0, bubbles = 1) => {
    let b = "";
    if (bubbles > 0) for (let i = 0; i < 16; i++) { const bx = -290 + i * 38 + (i % 3) * 6, by = -300 - (i % 4) * 22 - Math.abs(Math.sin(t * 1.5 + i)) * 6, r = 26 + (i * 7) % 18; b += `<circle cx="${bx}" cy="${by}" r="${(r * bubbles).toFixed(1)}" fill="#FFFFFF" stroke="#CFE6EE" stroke-width="3"/><circle cx="${bx - r * 0.3}" cy="${by - r * 0.3}" r="${(r * 0.22 * bubbles).toFixed(1)}" fill="#E8F8FF"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${s})">${b}<path d="M-340 -300 Q-350 -40 -220 -20 L220 -20 Q350 -40 340 -300 Z" fill="url(#tubG)" stroke="${C.tubSh}" stroke-width="6"/>` +
      `<rect x="-350" y="-316" width="700" height="30" rx="15" fill="#FFFFFF" stroke="${C.tubSh}" stroke-width="5"/>` +
      `<path d="M-240 -20 q-20 20 -10 20 h40 q6 -10 -10 -20 Z M240 -20 q20 20 10 20 h-40 q-6 -10 10 -20 Z" fill="${C.foot}" stroke="${C.soft}" stroke-width="4"/>` +
      `<path d="M-260 -250 Q-270 -120 -200 -70" stroke="#FFFFFF" stroke-width="18" fill="none" stroke-linecap="round" opacity="0.8"/></g>`;
  };
  // 떠다니는 거품 방울(위로)
  W.bubblesUp = (t, x, y, n = 8, k = 1) => { let s = ""; for (let i = 0; i < n; i++) { const ph = (t * 0.4 + i / n) % 1, bx = x + Math.sin(t * 1.2 + i * 2) * 60 + (i - n / 2) * 30, by = y - ph * 500, r = 12 + (i % 3) * 8; s += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${r}" fill="#FFFFFF" fill-opacity="0.25" stroke="#FFFFFF" stroke-width="3" opacity="${(k * Math.sin(ph * Math.PI)).toFixed(2)}"/><circle cx="${(bx - r * 0.35).toFixed(1)}" cy="${(by - r * 0.35).toFixed(1)}" r="${r * 0.25}" fill="#FFFFFF" opacity="${(k * 0.8 * Math.sin(ph * Math.PI)).toFixed(2)}"/>`; } return s; };
  // 빨래 바구니(앞면만: 동물을 바구니 안에 넣으려면 동물 다음에 그린다). (x,y)=바닥 가운데
  W.laundryBasket = (x, y, s = 1, clothes = true) => {
    let w = "";
    for (let i = 0; i < 7; i++) w += `<path d="M${-170 + i * 50} -250 L${-150 + i * 50} 0" stroke="#B98A4A" stroke-width="6"/>`;
    for (let j = 0; j < 5; j++) w += `<path d="M-180 ${-220 + j * 48} Q0 ${-210 + j * 48} 180 ${-220 + j * 48}" stroke="#9A6E34" stroke-width="7" fill="none"/>`;
    const cl = clothes ? `<path d="M-150 -250 Q-120 -310 -60 -290 Q-10 -330 40 -290 Q100 -320 150 -260 Z" fill="#B9D3E8"/><path d="M-40 -280 q30 -40 80 -20 q-10 30 -80 20 Z" fill="#F4B9B0"/><path d="M60 -262 q20 50 60 40" stroke="#FFF3DC" stroke-width="22" fill="none" stroke-linecap="round"/>` : "";
    return `<g transform="translate(${x} ${y}) scale(${s})">${cl}<path d="M-190 -260 L190 -260 L160 0 L-160 0 Z" fill="#D9AE6A" stroke="#8A6030" stroke-width="7"/>${w}<rect x="-200" y="-276" width="400" height="30" rx="14" fill="#C99A52" stroke="#8A6030" stroke-width="6"/></g>`;
  };
  // 커튼 숨기: 바닥까지 닿는 긴 커튼 + 볼록한 덩어리 n개(0~2) + 아래로 삐죽 나온 꼬리(Tofu 짧고 둥근 흰 꼬리 / Bean 갈색 꼬리)
  W.curtainHide = (t, x, y, lumps = 2, tails = 2) => {
    let s = `<g transform="translate(${x} ${y})">`;
    s += `<rect x="-300" y="-900" width="600" height="20" rx="10" fill="#B9855A"/>`;
    let d = "M-280 -880";
    for (let i = 0; i <= 6; i++) d += ` Q${-280 + i * 95 + 47} -700 ${-280 + i * 95} -880`;
    const bulge = (cx, w) => `<ellipse cx="${cx + 8}" cy="-160" rx="${w}" ry="164" fill="#C9787A" opacity="0.55"/><ellipse cx="${cx}" cy="-170" rx="${w}" ry="160" fill="#EFB4AC"/><ellipse cx="${cx - w * 0.3}" cy="-230" rx="${w * 0.35}" ry="70" fill="#FFD6CE" opacity="0.8"/>`;
    s += `<path d="M-290 -880 L290 -880 L300 0 L-300 0 Z" fill="#E8A7A0"/>`;
    if (lumps > 0) s += bulge(-120 + Math.sin(t * 2) * 3, 120);
    if (lumps > 1) s += bulge(120 + Math.sin(t * 2.6 + 1) * 3, 100);
    for (let i = 0; i < 6; i++) s += `<path d="M${-250 + i * 100} -870 Q${-262 + i * 100} -420 ${-250 + i * 100} 0" stroke="#D98A80" stroke-width="10" fill="none" opacity="0.7"/>`;
    if (tails > 0) { const w = Math.sin(t * 9) * 12; s += `<path d="M-130 -10 q${-50 + w} 40 ${-100 + w} 14" stroke="#C98B4A" stroke-width="40" stroke-linecap="round" fill="none"/><path d="M-130 -16 q${-50 + w} 36 ${-96 + w} 10" stroke="#E0A86A" stroke-width="12" stroke-linecap="round" fill="none" opacity="0.7"/>`; }
    if (tails > 1) { const w = Math.sin(t * 3) * 6; s += `<circle cx="${150 + w}" cy="-14" r="40" fill="#FFF8F0" stroke="#E8DCD0" stroke-width="4"/><circle cx="${140 + w}" cy="-26" r="14" fill="#FFFFFF"/>`; }
    return s + `</g>`;
  };
  // 할머니 손(소매 + 손, 손만). (x,y)=손바닥 가운데, dir: 1 오른쪽에서 왼쪽으로 뻗음, -1 반대. k(0~1) 뻗기. towel 이면 분홍 수건을 든다
  W.grandmaHands = (x, y, k = 1, dir = 1, towel = false) => {
    const off = (1 - W.easeOut(Math.min(1, k))) * 520 * dir;
    const hand = (dy) => `<g transform="translate(0 ${dy})"><rect x="0" y="-46" width="560" height="92" rx="44" fill="${C.sleeve}"/><path d="M20 -40 q30 -20 60 0 v80 q-30 20 -60 0 Z" fill="#FFFFFF" opacity="0.7"/>` +
      `<ellipse cx="-30" cy="0" rx="62" ry="50" fill="${C.skin}" stroke="${C.skinSh}" stroke-width="4"/><path d="M-80 -24 q-30 -6 -36 10 q6 12 34 8 M-84 4 q-34 0 -38 16 q8 12 38 4 M-80 28 q-28 8 -28 22 q12 8 32 -8" fill="${C.skin}" stroke="${C.skinSh}" stroke-width="4"/></g>`;
    const tw = towel ? `<path d="M-160 -120 Q-60 -150 40 -110 L60 120 Q-40 150 -140 120 Z" fill="#F4B9B0" stroke="#D98A80" stroke-width="5"/><path d="M-150 90 Q-50 120 50 90" stroke="#FFF1E6" stroke-width="10" fill="none"/>` : "";
    return `<g transform="translate(${(x + off).toFixed(1)} ${y}) scale(${dir} 1)">${tw}${hand(-80)}${hand(80)}</g>`;
  };
  // 큰 소파(동물 앞에 그려 가린다). (x,y)=바닥 가운데
  W.bigSofa = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="300" ry="24" fill="#000" opacity="0.12"/><rect x="-250" y="-300" width="500" height="230" rx="70" fill="#9CC8A0"/><rect x="-280" y="-160" width="560" height="150" rx="60" fill="#86B48A"/>` +
    `<rect x="-310" y="-250" width="86" height="250" rx="40" fill="#86B48A"/><rect x="224" y="-250" width="86" height="250" rx="40" fill="#86B48A"/><path d="M-200 -270 Q0 -290 200 -270" stroke="#B8DCBA" stroke-width="10" fill="none" opacity="0.7"/>` +
    `<rect x="-230" y="-20" width="20" height="26" rx="6" fill="#7A5A44"/><rect x="210" y="-20" width="20" height="26" rx="6" fill="#7A5A44"/></g>`;
  // 수건 두르기(동물 위에 겹침): 분홍 수건이 어깨~몸을 감싼다. (x,y)=발 위치, s=scale
  W.towelWrap = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-42 -150 Q0 -162 42 -150 Q92 -86 86 -8 Q0 10 -86 -8 Q-92 -86 -42 -150 Z" fill="#F4B9B0" stroke="#D98A80" stroke-width="4"/>` +
    `<path d="M-42 -150 Q0 -128 42 -150 Q20 -118 0 -120 Q-20 -118 -42 -150 Z" fill="#F8CFC8"/><path d="M-80 -36 Q0 -22 80 -36" stroke="#FFF1E6" stroke-width="6" fill="none"/><path d="M-10 -120 Q-30 -60 -20 -10" stroke="#E8A098" stroke-width="5" fill="none" opacity="0.7"/></g>`;
  // 젖은 물방울 튀김(동물 위에 겹침)
  W.splashDrops = (t, x, y, s = 1, k = 1) => k <= 0 ? "" : `<g transform="translate(${x} ${y}) scale(${s})" opacity="${Math.min(1, k).toFixed(2)}">` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = -Math.PI * (0.1 + i * 0.8 / 7), r = 120 + 80 * ((t * 1.3 + i * 0.3) % 1); return `<path transform="translate(${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}) rotate(${(a * 57.3 + 90).toFixed(0)})" d="M0 -16 q-10 16 0 22 q10 -6 0 -22 Z" fill="#8FD3FF" stroke="#4E9AC0" stroke-width="2"/>`; }).join("") + `</g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== 시즌 1 7화 Stars I Couldn't Save (2026-11-05): 밤 지붕 위·별자리·전생 기억(붉은 하늘)·옆 마을의 불 켜진 창. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", tile: "#5A3A4A", tileHi: "#7A5060", star: "#FFF3C4" };
  // 밤 지붕: 깊은 밤하늘(별·달) + 먼 마을 불빛 + 앞쪽 기와지붕(위 모서리 y = ridge). o.ridge(1150), o.moonX
  W.roofNight = (t, o = {}) => {
    const ridge = o.ridge || 1150, id = o.id || "rn";
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.top || "#141333"}"/><stop offset="0.6" stop-color="${o.mid || "#2A2760"}"/><stop offset="1" stop-color="${o.bottom || "#4A4398"}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}S)"/>` + W.stars2(t, 1, 1000) + W.stars2(t + 3, 0.6, 900).replace(/translate\((\d+)/g, (m, a) => `translate(${(+a + 47) % 1080}`);
    const mx = o.moonX === undefined ? 860 : o.moonX;
    if (mx < 1080) s += W.glow(mx, 330, 160, "#FFF3C4", 0.6) + `<circle cx="${mx}" cy="330" r="64" fill="#FFF6D8"/><circle cx="${mx + 26}" cy="316" r="58" fill="${o.top || "#141333"}" opacity="0.92"/>`;
    // 먼 언덕 + 마을 불빛
    s += `<path d="M0 ${ridge - 130} Q270 ${ridge - 230} 560 ${ridge - 150} T1080 ${ridge - 170} V1920 H0 Z" fill="#232050"/>`;
    for (let i = 0; i < 9; i++) { const x = 60 + i * 120 + (i % 3) * 14, y = ridge - 160 + (i * 37) % 50; s += `<rect x="${x}" y="${y}" width="14" height="12" fill="#FFD166" opacity="${(0.6 + 0.3 * Math.sin(t * 1.5 + i)).toFixed(2)}"/>`; }
    // 기와지붕(앞)
    s += `<path d="M-40 ${ridge} L1120 ${ridge - 40} L1120 1920 L-40 1920 Z" fill="${C.tile}" stroke="${C.line}" stroke-width="8"/>`;
    for (let r = 0; r < 9; r++) { const y = ridge + 60 + r * 90; let d = ""; for (let x = -40; x < 1120; x += 90) d += `M${x} ${y - (x + 40) * 0.037} q45 30 90 0 `; s += `<path d="${d}" stroke="${C.tileHi}" stroke-width="7" fill="none" opacity="0.8"/>`; }
    s += `<rect x="-40" y="${ridge - 22}" width="1160" height="26" fill="#3E2A36" stroke="${C.line}" stroke-width="6" transform="rotate(-2.1 540 ${ridge})"/>`;
    if (o.chimney !== false) s += `<rect x="860" y="${ridge - 230}" width="110" height="200" fill="#8C5A3C" stroke="${C.line}" stroke-width="8"/><rect x="845" y="${ridge - 250}" width="140" height="34" fill="#6E4430" stroke="${C.line}" stroke-width="7"/>`;
    return s;
  };
  // 별자리: pts=[[x,y],...] 순서대로 이어 긋기. k(0~1) 그리는 진행, color
  W.constellation = (t, pts, k = 1, color = "#FFF3C4") => {
    if (k <= 0) return "";
    const n = pts.length, upto = k * (n - 1);
    let s = "";
    for (let i = 0; i < n - 1; i++) {
      const u = Math.min(1, Math.max(0, upto - i)); if (u <= 0) break;
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      s += `<line x1="${x1}" y1="${y1}" x2="${(x1 + (x2 - x1) * u).toFixed(1)}" y2="${(y1 + (y2 - y1) * u).toFixed(1)}" stroke="${color}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`;
    }
    pts.forEach(([x, y], i) => { if (i <= upto + 0.01) { const tw = 0.7 + 0.3 * Math.sin(t * 3 + i); s += W.glow(x, y, 34, color, 0.6 * tw) + `<g transform="translate(${x} ${y}) scale(${(1.4 * tw).toFixed(2)})"><path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z" fill="${color}"/></g>`; } });
    return s;
  };
  // 검 모양 별자리 좌표(칼끝 위). (cx,cy)=가운데, s=크기
  W.swordStars = (cx, cy, s = 1) => [[0, -260], [0, -120], [0, 40], [-90, 40], [0, 40], [90, 40], [0, 40], [0, 140], [0, 200]].map(([x, y]) => [cx + x * s, cy + y * s]);
  // 전생 기억: 붉은 전쟁 하늘 + 불씨 + 땅에 꽂힌 부러진 검(실루엣) + 흐린 가장자리
  W.memoryWar = (t, o = {}) => {
    let s = `<defs><linearGradient id="mwS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.warTop}"/><stop offset="1" stop-color="${P.warBottom}"/></linearGradient><radialGradient id="mwV" cx="0.5" cy="0.45" r="0.7"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1A0A14" stop-opacity="0.85"/></radialGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#mwS)"/>`;
    s += `<path d="M0 1150 Q300 1080 540 1130 T1080 1100 V1920 H0 Z" fill="#2A1420" stroke="${C.line}" stroke-width="8"/>`;
    for (let i = 0; i < 22; i++) { const ph = (t * 0.3 + i * 0.13) % 1, x = (i * 151 + Math.sin(t + i) * 30) % 1080, y = 1300 - ph * 1100; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4 + (i % 3) * 3}" fill="#FF8A4A" opacity="${(0.8 * Math.sin(ph * Math.PI)).toFixed(2)}"/>`; }
    const sx = o.swordX || 620;
    s += `<g transform="translate(${sx} 1150) rotate(12)"><rect x="-14" y="-420" width="28" height="380" fill="#1A1020"/><path d="M-14 -420 L0 -470 L14 -420 Z" fill="#1A1020"/><rect x="-80" y="-50" width="160" height="26" rx="10" fill="#1A1020"/><rect x="-12" y="-24" width="24" height="90" rx="8" fill="#1A1020"/>` +
      `<path d="M-14 -300 L14 -330" stroke="#FF8A4A" stroke-width="4"/></g>`;
    s += `<rect width="1080" height="1920" fill="url(#mwV)"/>`;
    return s;
  };
  // 옆 마을 집의 불 켜진 창: 창 안에 막대기를 휘두르는 아이 실루엣(얼굴 없음, 양 갈래 머리). swing(0~1) 휘두르기. (x,y)=창 가운데, s=크기
  W.litWindow = (t, x, y, s = 1, swing = 0) => {
    const a = -70 + 140 * W.easeInOut(Math.min(1, Math.max(0, swing)));
    const kid = `<g transform="translate(0 150)"><path d="M-46 0 L46 0 L36 -150 Q0 -162 -36 -150 Z" fill="#3A2440"/><circle cx="0" cy="-196" r="50" fill="#3A2440"/>` +
      `<circle cx="-56" cy="-208" r="22" fill="#3A2440"/><circle cx="56" cy="-208" r="22" fill="#3A2440"/>` +
      `<g transform="translate(30 -130) rotate(${a.toFixed(1)})"><rect x="-8" y="-6" width="16" height="70" rx="8" fill="#3A2440"/><rect x="-5" y="40" width="10" height="200" rx="5" fill="#3A2440"/></g></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">` + W.glow(0, 0, 260, "#FFC46B", 0.5) +
      `<rect x="-190" y="-230" width="380" height="460" rx="16" fill="#8C5A3C" stroke="${C.line}" stroke-width="10"/><rect x="-166" y="-206" width="332" height="412" rx="8" fill="#FFD98A"/>` +
      `<clipPath id="lwClip"><rect x="-166" y="-206" width="332" height="412" rx="8"/></clipPath><g clip-path="url(#lwClip)">${kid}</g>` +
      `<path d="M0 -206 V206 M-166 0 H166" stroke="#8C5A3C" stroke-width="12"/><rect x="-210" y="226" width="420" height="30" rx="8" fill="#6E4430" stroke="${C.line}" stroke-width="7"/></g>`;
  };
  // 밤 마을 골목: 어두운 집 벽 + 돌길 + 달빛
  W.nightLane = (t, o = {}) => {
    let s = W.roofNight(t, { ridge: 2400, moonX: o.moonX === undefined ? 200 : o.moonX, chimney: false, id: o.id || "nl" });
    s += `<rect x="0" y="560" width="1080" height="600" fill="#3A3058" stroke="${C.line}" stroke-width="8"/>`;
    for (let x = 0; x < 1080; x += 135) s += `<line x1="${x}" y1="560" x2="${x}" y2="1160" stroke="#2E2648" stroke-width="5"/>`;
    s += `<path d="M-30 560 L540 380 L1110 560 Z" fill="#2A2238" stroke="${C.line}" stroke-width="8"/>`;
    s += `<rect x="0" y="1150" width="1080" height="770" fill="#4A4068"/>`;
    for (let y = 1200; y < 1920; y += 70) for (let x = (y / 70 % 2) * 60; x < 1080; x += 120) s += `<rect x="${x}" y="${y}" width="110" height="60" rx="14" fill="#5A5078" opacity="0.8"/>`;
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== Wuxia Tales No.2 One Thousand Steps (2026-11-06): 산 계단(멀리·가까이)·꼭대기 찻집. 먹색 산 + 옥색·주홍 포인트. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", ink: "#2B2735", red: "#A8452E", redHi: "#C9583A", stone: "#C9C3B5", stoneDk: "#9E978A", stoneHi: "#E2DDD0", jade: "#4FA58E", wood: "#8C5A3C", woodDk: "#5E3A26" };
  const tint = (o) => o.morning ? `<rect width="1080" height="1920" fill="#CFEAF2" opacity="0.42"/>` : "";
  // 멀리 본 산 계단: 산 + 지그재그 돌계단이 안개 속 봉우리 꼭대기 찻집까지. o.hour, o.morning, o.rain, o.snow, o.id
  W.mtStairs = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "ms", base: 980, moonX: 860 }) + tint(o);
    s += `<path d="M180 1920 Q300 1200 540 700 Q620 520 700 440 Q780 520 860 700 Q1000 1100 1100 1920 Z" fill="#6E6676" stroke="${C.line}" stroke-width="6"/>`;
    const pts = [[540, 1900], [700, 1600], [480, 1360], [660, 1120], [560, 920], [660, 740], [620, 600], [700, 470]];
    let d = `M${pts[0][0]} ${pts[0][1]}`; pts.slice(1).forEach(([x, y]) => { d += ` L${x} ${y}`; });
    s += `<path d="${d}" stroke="${C.stoneDk}" stroke-width="70" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="${C.stone}" stroke-width="54" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = 7; for (let j = 1; j < n; j++) { const u = j / n, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u, w = 26 - i * 2; s += `<line x1="${x - w}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${C.stoneDk}" stroke-width="3"/>`; } }
    s += `<g transform="translate(700 470) scale(0.5)">` + W.wxRoof(0, -40, 260, 1, h) + `<rect x="-100" y="-40" width="200" height="90" fill="${C.wood}" stroke="${C.line}" stroke-width="6"/><rect x="-30" y="-20" width="60" height="70" fill="#FFD98A"/></g>`;
    s += W.pineTree(150, 1500, 1.1, h) + W.pineTree(960, 1380, 0.9, h);
    for (let k = 0; k < 3; k++) s += `<rect x="-80" y="${820 + k * 260 + Math.sin(t * 0.5 + k) * 10}" width="1240" height="90" fill="#F4EDE0" opacity="${0.45 - k * 0.08}" filter="url(#blur18)"/>`;
    if (o.rain) s += W.rain(t, 0.9, "#D6E6F2");
    if (o.snow) s += W.snowfall(t, 46, 0.9);
    return s;
  };
  // 가까이 본 계단: 왼쪽 아래 → 오른쪽 위로 이어지는 큰 돌계단 + 난간 기둥 + 이끼. o.hour, o.morning, o.rain, o.snow, o.shift(계단 흐름 오프셋)
  W.stairClose = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "sc", base: 900, moonX: 200 }) + tint(o);
    const sh = (o.shift || 0) % 1;
    for (let i = -2; i < 12; i++) {
      const k = i + sh, x = -120 + k * 130, y = 1500 - k * 90;
      s += `<path d="M${x} ${y} L${x + 520} ${y} L${x + 520} ${y + 92} L${x} ${y + 92} Z" fill="${C.stoneDk}" stroke="${C.line}" stroke-width="5"/><path d="M${x} ${y} L${x + 520} ${y} L${x + 470} ${y - 30} L${x - 50} ${y - 30} Z" fill="${C.stone}" stroke="${C.line}" stroke-width="5"/>`;
      s += `<path d="M${x + 30} ${y - 10} q40 -10 80 0" stroke="#7A9A6A" stroke-width="8" fill="none" opacity="0.7"/>`;
      if (i % 3 === 0) s += `<rect x="${x + 500}" y="${y - 170}" width="26" height="170" rx="6" fill="${C.redHi}" stroke="${C.line}" stroke-width="5"/>`;
    }
    s += `<rect x="0" y="1600" width="1080" height="320" fill="#3E3A48"/><rect x="0" y="1560" width="1080" height="120" fill="#F4EDE0" opacity="0.35" filter="url(#blur18)"/>`;
    if (o.rain) s += W.rain(t, 1, "#D6E6F2");
    if (o.snow) s += W.snowfall(t, 46, 1);
    return s;
  };
  // 꼭대기 찻집: 구름 바다 배경 + 처마·기둥 + 'TEA' 깃발(금색·남색 외곽선) + 찻장·차통 + 나무 난간 + 마루. o.hour
  W.teahouse = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "th", base: 1060, moonX: o.moonX === undefined ? 820 : o.moonX }) + tint(o);
    for (let k = 0; k < 4; k++) s += `<rect x="-80" y="${860 + k * 70 + Math.sin(t * 0.4 + k) * 8}" width="1240" height="80" fill="#F8F2E6" opacity="${0.55 - k * 0.08}" filter="url(#blur18)"/>`;
    s += `<rect x="0" y="0" width="1080" height="120" fill="${C.woodDk}"/>` + W.wxRoof(540, 150, 1160, 1, h);
    [60, 1020].forEach((x) => { s += `<rect x="${x - 26}" y="140" width="52" height="1010" fill="${C.redHi}" stroke="${C.line}" stroke-width="6"/>`; });
    const sw = Math.sin(t * 1.8) * 4;
    s += `<g transform="translate(930 260) rotate(${sw})"><path d="M-6 0 V40" stroke="${C.line}" stroke-width="4"/><path d="M-60 40 L60 40 L54 300 Q0 316 -54 300 Z" fill="${C.jade}" stroke="${C.line}" stroke-width="6"/>` + W.text(0, 190, "TEA", 64, P.gold, { sw: 10 }) + `</g>`;
    s += `<rect x="90" y="760" width="300" height="390" fill="${C.wood}" stroke="${C.line}" stroke-width="7"/><path d="M90 890 H390 M90 1020 H390" stroke="${C.woodDk}" stroke-width="8"/>`;
    [[140, 830, "#C9583A"], [230, 830, "#4FA58E"], [320, 830, "#E2B04A"], [150, 960, "#4FA58E"], [250, 960, "#C9583A"], [330, 960, "#8C8FA3"]].forEach(([x, y, c]) => { s += `<path d="M${x - 30} ${y + 50} L${x - 26} ${y - 20} Q${x} ${y - 36} ${x + 26} ${y - 20} L${x + 30} ${y + 50} Z" fill="${c}" stroke="${C.line}" stroke-width="5"/><rect x="${x - 18}" y="${y - 44}" width="36" height="14" rx="4" fill="${C.ink}"/>`; });
    s += `<rect x="0" y="1150" width="1080" height="770" fill="#A8784C"/>`;
    for (let y = 1210; y < 1920; y += 80) s += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="#8A5A34" stroke-width="4" opacity="0.6"/>`;
    s += `<rect x="420" y="1040" width="560" height="22" fill="${C.woodDk}" stroke="${C.line}" stroke-width="5"/>`;
    for (let x = 440; x < 980; x += 70) s += `<rect x="${x}" y="1062" width="14" height="88" fill="${C.wood}" stroke="${C.line}" stroke-width="3"/>`;
    s += W.lantern(470, 300, 1.0, h > 0.5 ? 1 : 0.3, t) + W.lantern(720, 300, 1.0, h > 0.5 ? 1 : 0.3, t);
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== 시즌 1 8화 The Future Sword Saint Cries (2026-11-06): 옆 마을 강가 — 버드나무·나무다리·물·먼 집. 떨어진 사탕·막대기 궤적. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B" };
  const mix = (a, b, k) => { const f = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [f(a), f(b)]; return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, k))).toString(16).padStart(2, "0")).join(""); };
  // 강가: o.hour(0 한낮 → 1 노을), o.willowX(버드나무 x, false 면 없음), o.bridge(true), o.horizon(기본 960)
  W.riverBank = (t, o = {}) => {
    const h = o.hour || 0, hz = o.horizon || 960, id = o.id || "rb";
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#86C8EE", "#F09A64", h)}"/><stop offset="1" stop-color="${mix("#E6F4F2", "#FFD9A0", h)}"/></linearGradient>` +
      `<linearGradient id="${id}W" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#7CC0D8", "#E89A7A", h)}"/><stop offset="1" stop-color="${mix("#3E86A8", "#7A5A8A", h)}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}S)"/>` + W.glow(o.sunX === undefined ? 860 : o.sunX, hz - 420 + h * 240, 200, mix("#FFF6D8", "#FFB46A", h), 0.7);
    s += `<path d="M0 ${hz - 60} Q300 ${hz - 170} 600 ${hz - 80} T1080 ${hz - 110} V${hz + 20} H0 Z" fill="${mix("#9CC49A", "#B08A6A", h)}"/>`;
    [[120, 170], [330, 150], [820, 180]].forEach(([x, w]) => { s += W.house(x, hz - 10, w * 0.8, "#E3C9A8", ["#A0522D", "#7A5230", "#8C3A2D"][x % 3], h > 0.6); });
    s += `<rect x="0" y="${hz}" width="1080" height="${1920 - hz}" fill="${mix("#8CC46A", "#A8905A", h)}"/>`;
    // 강(가운데를 비스듬히)
    s += `<path d="M-20 ${hz + 120} Q540 ${hz + 60} 1100 ${hz + 140} L1100 ${hz + 300} Q540 ${hz + 230} -20 ${hz + 300} Z" fill="url(#${id}W)" stroke="${C.line}" stroke-width="6"/>`;
    for (let i = 0; i < 6; i++) { const ph = Math.sin(t * 1.2 + i) * 24; s += `<path d="M${80 + i * 170 + ph} ${hz + 170 + (i % 2) * 50} q40 -8 80 0" stroke="#FFFFFF" stroke-width="5" fill="none" opacity="0.5" stroke-linecap="round"/>`; }
    if (o.bridge !== false) { const bx = o.bridgeX || 760; s += `<path d="M${bx - 170} ${hz + 140} Q${bx} ${hz + 40} ${bx + 170} ${hz + 160}" stroke="#8C5A3C" stroke-width="26" fill="none"/>`; for (let i = 0; i < 6; i++) { const u = i / 5, x = bx - 160 + u * 320, y = hz + 140 - Math.sin(Math.PI * u) * 90; s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 60}" stroke="#5E3A26" stroke-width="10"/>`; } s += `<path d="M${bx - 160} ${hz + 80} Q${bx} ${hz - 20} ${bx + 160} ${hz + 100}" stroke="#5E3A26" stroke-width="8" fill="none"/>`; }
    // 앞쪽 풀밭 + 흙길 + 돌
    s += `<path d="M0 1150 Q540 1120 1080 1150 V1920 H0 Z" fill="${mix("#7AB85A", "#9A844E", h)}"/>`;
    s += `<path d="M320 1920 Q460 1400 520 1150 L640 1150 Q700 1400 860 1920 Z" fill="${mix("#D9B07A", "#C99A62", h)}" opacity="0.9"/>`;
    [[160, 1500, 1], [920, 1600, 1.3], [80, 1760, 0.8]].forEach(([x, y, k]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${50 * k}" ry="${26 * k}" fill="#A8A29A" stroke="${C.line}" stroke-width="5"/>`; });
    if (o.willowX !== false) s += W.willow(o.willowX === undefined ? 220 : o.willowX, 1150, o.willowS || 1, t, h);
    s += W.grassFront(t, mix("#3E7A36", "#5A4A2A", h));
    if (h > 0) s += `<rect width="1080" height="1920" fill="#FF8A4A" opacity="${(0.1 * h).toFixed(3)}"/>`;
    return s;
  };
  // 버드나무: 굵은 줄기 + 늘어진 가지(바람에 흔들림)
  W.willow = (x, y, s = 1, t = 0, h = 0) => {
    let br = "";
    for (let i = 0; i < 14; i++) { const bx = -260 + i * 40, sw = Math.sin(t * 1.4 + i * 0.6) * 14; br += `<path d="M${bx} ${-620 + Math.abs(i - 7) * 18} Q${bx + sw} -420 ${bx + sw * 2} ${-260 + (i % 3) * 30}" stroke="${mix("#6FAE4E", "#9AA04A", h)}" stroke-width="14" fill="none" stroke-linecap="round"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-50 0 Q-30 -200 -40 -420 Q-20 -560 20 -620 L50 -600 Q20 -500 40 -420 Q30 -200 60 0 Z" fill="#7A5434" stroke="#553820" stroke-width="6"/>` +
      `<ellipse cx="0" cy="-600" rx="280" ry="110" fill="${mix("#5E9A44", "#8A8A3E", h)}"/>${br}</g>`;
  };
  // 떨어진 막대사탕(빨강 소용돌이). (x,y)=바닥, rot
  W.lollipop = (x, y, s = 1, rot = 80) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-5" y="0" width="10" height="90" rx="5" fill="#FFF3DC" stroke="${C.line}" stroke-width="3"/><circle cy="-26" r="34" fill="#FF8FA8" stroke="${C.line}" stroke-width="5"/><path d="M0 -26 m-22 0 a22 22 0 1 1 22 22 a14 14 0 1 1 -14 -14" stroke="#FFFFFF" stroke-width="6" fill="none"/></g>`;
  // 막대기 휘두른 궤적(금빛 호). (x,y)=중심, r, k(0~1)
  W.swingArc = (x, y, r = 260, k = 1, a0 = -150, a1 = 30) => {
    if (k <= 0) return "";
    const a = (deg) => (deg * Math.PI) / 180, e = a0 + (a1 - a0) * Math.min(1, k), x0 = x + r * Math.cos(a(a0)), y0 = y + r * Math.sin(a(a0)), x1 = x + r * Math.cos(a(e)), y1 = y + r * Math.sin(a(e));
    const op = k > 1 ? Math.max(0, 2 - k) : 1;
    return W.glow(x1, y1, 60, P.gold, 0.5 * op) + `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${P.gold}" stroke-width="22" fill="none" stroke-linecap="round" opacity="${(0.85 * op).toFixed(2)}"/>` +
      `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round" opacity="${(0.8 * op).toFixed(2)}"/>`;
  };
})(typeof window !== "undefined" ? window : globalThis);
// 상상 말풍선: 흰 테두리 원 + 작은 원 꼬리 + 안쪽 내용(inner, 원 가운데가 (0,0) 기준인 SVG). (x,y)=원 가운데, r, tail=[tx,ty] 꼬리 끝
(function (root) {
  const W = root.W;
  W.thoughtBubble = (x, y, r, inner, k = 1, tail = null) => {
    if (k <= 0) return "";
    const sc = W.pop(Math.min(1, k)), id = "tb" + Math.round(x) + "_" + Math.round(y);
    let tl = "";
    if (tail) { const [tx, ty] = tail; [0.35, 0.6, 0.82].forEach((u, i) => { tl += `<circle cx="${(x + (tx - x) * u).toFixed(1)}" cy="${(y + (ty - y) * u).toFixed(1)}" r="${28 - i * 8}" fill="#FFFFFF" stroke="#22223B" stroke-width="6"/>`; }); }
    return `<g opacity="${Math.min(1, k * 2).toFixed(2)}">${tl}<g transform="translate(${x} ${y}) scale(${sc.toFixed(3)})"><clipPath id="${id}"><circle r="${r}"/></clipPath><circle r="${r + 12}" fill="#FFFFFF" stroke="#22223B" stroke-width="8"/><g clip-path="url(#${id})">${inner}</g></g></g>`;
  };
  // 어른 검객 실루엣(얼굴 없음, 높이 묶은 머리 + 긴 검). 상상 장면용
  W.swordSaintSil = (x, y, s = 1, t = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0 L40 0 L30 -180 Q0 -196 -30 -180 Z" fill="#1A1020"/><circle cy="-226" r="40" fill="#1A1020"/><path d="M10 -260 Q60 -280 70 -220 Q40 -250 10 -240 Z" fill="#1A1020"/>` +
    `<g transform="translate(30 -150) rotate(${(-60 + Math.sin(t * 3) * 10).toFixed(1)})"><rect x="-6" y="-10" width="12" height="40" fill="#1A1020"/><rect x="-4" y="-260" width="8" height="250" fill="#FFF3C4"/></g></g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Tiny Fables No.3 Moss Is Late Again (2026-11-07): 소풍 돗자리·소풍 바구니·케이크 조각. 전부 순수 함수. =====
(function (root) {
  const W = root.W, C = { line: "#22223B", soft: "#6E5236" };
  // 체크무늬 돗자리(원근). (x,y)=가운데, w
  W.picnicBlanket = (x, y, w = 520) => {
    const h = w * 0.28; let s = `<g transform="translate(${x} ${y})"><path d="M${-w * 0.42} ${-h / 2} L${w * 0.42} ${-h / 2} L${w / 2} ${h / 2} L${-w / 2} ${h / 2} Z" fill="#FFF3DC" stroke="${C.soft}" stroke-width="4"/>`;
    for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; s += `<path d="M${-w * 0.42 + u * w * 0.84} ${-h / 2} L${-w / 2 + u * w} ${h / 2}" stroke="#E86A5A" stroke-width="${w * 0.05}" opacity="0.55"/>`; }
    for (let j = 0; j < 3; j++) { const v = (j + 0.5) / 3, yy = -h / 2 + v * h, half = w * (0.42 + 0.08 * v); s += `<line x1="${-half}" y1="${yy}" x2="${half}" y2="${yy}" stroke="#E86A5A" stroke-width="${h * 0.16}" opacity="0.45"/>`; }
    return s + `</g>`;
  };
  // 소풍 바구니. open(0~1) 뚜껑 열림, empty 면 안이 빈 바구니(작은 거미줄·먼지)
  W.picnicBasket = (x, y, s = 1, open = 0, empty = false) => {
    let w = ""; for (let i = 0; i < 6; i++) w += `<path d="M${-110 + i * 44} -120 L${-100 + i * 40} 0" stroke="#9A6E34" stroke-width="5"/>`;
    const lid = `<g transform="rotate(${(-110 * open).toFixed(1)} -120 -124)"><path d="M-124 -124 L124 -124 L116 -150 L-116 -150 Z" fill="#C99A52" stroke="#8A6030" stroke-width="6"/></g>`;
    const inside = open > 0.3 ? (empty ? `<ellipse cx="0" cy="-120" rx="110" ry="16" fill="#5A3A1E"/><path d="M-30 -122 q30 -14 60 0" stroke="#D8D0C4" stroke-width="2" fill="none" opacity="0.8"/>` : `<ellipse cx="0" cy="-120" rx="110" ry="16" fill="#5A3A1E"/><circle cx="-40" cy="-128" r="18" fill="#E8504A"/><circle cx="20" cy="-130" r="16" fill="#F2A43A"/>`) : "";
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 -124 Q0 -230 80 -124" stroke="#8A6030" stroke-width="12" fill="none"/>${inside}<path d="M-120 -124 L120 -124 L104 0 L-104 0 Z" fill="#D9AE6A" stroke="#8A6030" stroke-width="6"/>${w}<path d="M-118 -84 Q0 -78 118 -84 M-112 -44 Q0 -38 112 -44" stroke="#9A6E34" stroke-width="6" fill="none"/>${lid}</g>`;
  };
  // 케이크 한 조각(접시 위)
  W.cakeSlice = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="56" ry="12" fill="#FFFFFF" stroke="#E2C9A6" stroke-width="3"/><path d="M-40 0 L40 0 L40 -36 L-40 -56 Z" fill="#FFF3DC" stroke="#E2C9A6" stroke-width="3"/>` +
    `<path d="M-40 -56 L40 -36 L40 -44 L-40 -64 Z" fill="#FFB8C8"/><path d="M-40 -24 L40 -14" stroke="#F4A0B4" stroke-width="6"/><circle cx="-8" cy="-60" r="8" fill="#E8504A"/></g>`;
  // 반짝 하트·별(축하)
  W.confetti = (t, cx, cy, n = 16, spread = 360, k = 1) => { if (k <= 0) return ""; let s = ""; const cols = ["#FFD166", "#FF8FA8", "#7DBB5A", "#8FD3FF"]; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = spread * W.easeOut(Math.min(1, k)) * (0.6 + (i % 3) * 0.2), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.7 + k * 80; s += `<rect x="${(x - 7).toFixed(1)}" y="${(y - 4).toFixed(1)}" width="14" height="8" rx="2" fill="${cols[i % 4]}" transform="rotate(${((t * 200 + i * 40) % 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" opacity="${Math.max(0, 1.4 - k).toFixed(2)}"/>`; } return s; };
})(typeof window !== "undefined" ? window : globalThis);
// 멀리 길 끝의 작은 등딱지 그림자(Tiny Fables No.3, 캐릭터가 아니라 원경 실루엣). k 깜빡임 없음, bob(0~1) 들썩
(function (root) { const W = root.W; W.farShell = (x, y, s = 1, t = 0) => { const b = Math.abs(Math.sin(t * 3)) * 3; return `<g transform="translate(${x} ${y - b}) scale(${s})"><ellipse cx="0" cy="4" rx="34" ry="7" fill="#000" opacity="0.2"/><path d="M-30 0 Q-28 -34 0 -36 Q28 -34 30 0 Z" fill="#6A4E3A"/><circle cx="34" cy="-8" r="9" fill="#7E9A66"/><path d="M-6 -36 q6 -14 14 -6" stroke="#FFF8EE" stroke-width="4" fill="none"/></g>`; }; })(typeof window !== "undefined" ? window : globalThis);
// ===== 시즌 1 9화 Recruiting Is Hard (2026-11-07): 새끼손가락 약속(두 손 클로즈업)·부드러운 빛망울 배경. 전부 순수 함수. =====
(function (root) {
  const W = root.W, C = { line: "#22223B" };
  // 빛망울 배경(클로즈업용): 노을 그라데이션 + 큰 흐린 원들
  W.bokeh = (t, top = "#F2A86A", bottom = "#7A5AA8", id = "bk") => {
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
    for (let i = 0; i < 18; i++) { const x = (i * 197 + Math.sin(t * 0.4 + i) * 20) % 1080, y = 200 + (i * 331) % 1500, r = 40 + (i * 37) % 70; s += `<circle cx="${x.toFixed(1)}" cy="${y}" r="${r}" fill="#FFF3C4" opacity="${(0.12 + 0.08 * Math.sin(t + i)).toFixed(2)}" filter="url(#blur18)"/>`; }
    return s;
  };
  // 새끼손가락 약속: 왼쪽 Adam 손(보라 소매) + 오른쪽 Lina 손(코랄 소매), 새끼손가락이 걸린다. k(0~1) 다가오기, (x,y)=걸리는 지점, s=크기
  W.pinkySwear = (x, y, s = 1, k = 1) => {
    const off = (1 - W.easeOut(Math.min(1, k))) * 260;
    const hand = (dir, sleeve, cuff) => `<g transform="scale(${dir} 1)"><rect x="${-560 - off}" y="-70" width="420" height="140" rx="60" fill="${sleeve}" stroke="${C.line}" stroke-width="8"/><rect x="${-180 - off}" y="-74" width="50" height="148" rx="20" fill="${cuff}" stroke="${C.line}" stroke-width="6"/>` +
      `<path d="M${-140 - off} -60 Q${-40 - off} -80 ${-30 - off} -10 Q${-40 - off} 60 ${-140 - off} 64 Z" fill="#FFE0C7" stroke="${C.line}" stroke-width="8"/>` +
      `<path d="M${-60 - off} -40 Q${-50 - off} -130 ${-4 - off} -128 Q${30 - off} -124 ${24 - off} -84" stroke="${C.line}" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M${-60 - off} -40 Q${-50 - off} -130 ${-4 - off} -128 Q${30 - off} -124 ${24 - off} -84" stroke="#FFE0C7" stroke-width="26" fill="none" stroke-linecap="round"/>` +
      `<path d="M${-60 - off} 50 q20 6 34 -6 M${-74 - off} 20 q20 6 36 -4" stroke="#D9A88A" stroke-width="5" fill="none"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">` + W.glow(0, -20, 120, "#FFF3C4", 0.6 * Math.min(1, k)) + hand(1, "#7B5CD6", "#FFD166") + hand(-1, "#FF9F80", "#FFF3DC") + `</g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== Cozy Critters No.3 The Box Is Mine (2026-11-08): 택배 상자(날개·테이프·넘어짐)·새 방석·쪽지. '푹신' 톤. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", card: "#C99A62", cardDk: "#A87A48", cardHi: "#E2BC86", tape: "#E8D8B0" };
  // 택배 상자: (x,y)=바닥 가운데, s, o.tilt(도, 바닥 오른쪽 모서리 기준), o.flaps(0 닫힘 → 1 활짝), o.flap(-1..1 한쪽 날개 펄럭), o.label
  W.parcelBox = (x, y, s = 1, o = {}) => {
    const fl = o.flaps || 0, tilt = o.tilt || 0, fw = o.flap || 0;
    const flapL = `<g transform="rotate(${(-120 * fl + fw * 25).toFixed(1)} -160 -230)"><path d="M-160 -230 L0 -230 L0 -280 L-160 -280 Z" fill="${C.cardHi}" stroke="${C.cardDk}" stroke-width="5"/></g>`;
    const flapR = `<g transform="rotate(${(120 * fl - fw * 25).toFixed(1)} 160 -230)"><path d="M160 -230 L0 -230 L0 -280 L160 -280 Z" fill="${C.cardHi}" stroke="${C.cardDk}" stroke-width="5"/></g>`;
    const tape = fl < 0.1 ? `<rect x="-24" y="-236" width="48" height="236" fill="${C.tape}" opacity="0.85"/>` : "";
    const lab = o.label !== false ? `<rect x="60" y="-170" width="80" height="56" rx="4" fill="#FFF8EE" stroke="${C.cardDk}" stroke-width="3"/><path d="M70 -152 h56 M70 -138 h40" stroke="#B8A890" stroke-width="5"/>` : "";
    return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${-tilt} -160 0)"><ellipse cx="0" cy="6" rx="190" ry="20" fill="#000" opacity="0.15"/>` +
      `<rect x="-160" y="-230" width="320" height="230" fill="${C.card}" stroke="${C.cardDk}" stroke-width="6"/><path d="M-160 -200 H160" stroke="${C.cardDk}" stroke-width="3" opacity="0.5"/>${tape}${lab}` +
      `<path d="M-130 -60 l30 -30 M-110 -40 l30 -30" stroke="#B88A52" stroke-width="5" opacity="0.6"/>${flapL}${flapR}</g>`;
  };
  // 새 방석: 둥근 쿠션 + 단추 + 발자국 무늬. color
  W.cushion = (x, y, s = 1, color = "#F4B9B0", t = 0) => {
    const dk = color === "#9CC8E8" ? "#6A9AC0" : "#D98A80";
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="150" ry="22" fill="#000" opacity="0.15"/><path d="M-150 -10 Q-160 -80 0 -84 Q160 -80 150 -10 Q0 20 -150 -10 Z" fill="${color}" stroke="${dk}" stroke-width="5"/>` +
      `<ellipse cx="0" cy="-48" rx="110" ry="22" fill="#FFFFFF" opacity="0.25"/><circle cx="0" cy="-46" r="8" fill="${dk}"/>` +
      `<g fill="${dk}" opacity="0.7" transform="translate(-80 -40) scale(0.6)"><ellipse cx="0" cy="0" rx="14" ry="11"/><circle cx="-14" cy="-16" r="6"/><circle cx="0" cy="-20" r="6"/><circle cx="14" cy="-16" r="6"/></g>` +
      `<g fill="${dk}" opacity="0.7" transform="translate(80 -40) scale(0.6)"><ellipse cx="0" cy="0" rx="14" ry="11"/><circle cx="-14" cy="-16" r="6"/><circle cx="0" cy="-20" r="6"/><circle cx="14" cy="-16" r="6"/></g></g>`;
  };
  // 할머니 쪽지(하트 + 두 이름, 금색 아닌 손글씨 갈색 — 작은 소품). (x,y), rot
  W.noteCard = (x, y, s = 1, rot = -6, k = 1) => k <= 0 ? "" : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(s * W.pop(Math.min(1, k))).toFixed(3)})"><rect x="-130" y="-70" width="260" height="140" rx="10" fill="#FFF8EE" stroke="#D9C8A8" stroke-width="4"/>` +
    W.text(0, -12, "FOR TOFU", 38, "#8C5A3C", { sw: 0 }) + W.text(0, 34, "& BEAN", 38, "#8C5A3C", { sw: 0 }) + `<path d="M0 -50 c-10 -14 -30 -4 -20 12 l20 16 l20 -16 c10 -16 -10 -26 -20 -12 Z" fill="#E86A5A" transform="translate(150 -40) scale(0.7)"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Wuxia Tales No.3 The Sword That Bowed (2026-11-09): 떠돌이 검객 실루엣(엑스트라, 시트 불필요)·휘는 검. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", sil: "#2A2638", silRim: "#4A4458", straw: "#C9A15A", strawDk: "#9A7838", red: "#C9583A", steel: "#DDE3F2", steelDk: "#8A93AA", hilt: "#5A3E2E" };
  // 휘는 검: (x,y)=손잡이 끝(손), rot=검 방향(도, 0=오른쪽), bend 0(곧음)~1(국수처럼 아래로 축 늘어짐), len=날 길이
  W.droopSword = (x, y, s = 1, rot = 0, bend = 0, len = 300) => {
    const b = Math.max(0, Math.min(1, bend));
    const ex = len * (1 - 0.55 * b), ey = len * 0.9 * b, cx = len * 0.55, cy = len * 0.05 * b - 10 * b;
    const w0 = 13, w1 = 4;
    // 날: 가운데 곡선 양쪽으로 두께
    const blade = `M28 ${-w0} Q${cx} ${cy - w0} ${ex} ${ey - w1} L${ex + 18 * (1 - b) + 4 * b} ${ey + 6 * b} L${ex} ${ey + w1} Q${cx} ${cy + w0} 28 ${w0} Z`;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
      `<path d="${blade}" fill="${C.steel}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M34 -3 Q${cx} ${cy - 4} ${ex - 6} ${ey - 1}" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.8"/>` +
      `<rect x="18" y="-26" width="14" height="52" rx="5" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/>` +
      `<rect x="-56" y="-9" width="76" height="18" rx="8" fill="${C.hilt}" stroke="${C.line}" stroke-width="4"/>` +
      `<path d="M-50 -9 l8 18 M-36 -9 l8 18 M-22 -9 l8 18 M-8 -9 l8 18" stroke="#3A281E" stroke-width="3"/>` +
      `<circle cx="-62" cy="0" r="10" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/><path d="M-70 4 q-14 20 -6 44" stroke="${C.red}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
  };
  // 떠돌이 검객 실루엣: 삿갓(얼굴 가림) + 긴 도포 + 주홍 목도리. pose: stand | draw(팔을 앞으로, 검 뽑음) | bow(허리 숙여 인사) | walk
  // o: p(0~1), flip, sword: "sheath" | "drawn", bend(0~1), t
  W.wanderer = (x, y, s = 1, o = {}) => {
    const pose = o.pose || "stand", p = o.p || 0, fl = o.flip ? -1 : 1, t = o.t || 0;
    const sw = Math.sin(Math.PI * 2 * p);
    let lean = 0, armR = 20, ll = 0, rl = 0;
    if (pose === "draw") armR = 20 - 160 * Math.min(1, p * 1.2);   // 팔을 앞-위로 들어 검 끝이 하늘을 향함
    if (pose === "bow") lean = 35 * Math.sin(Math.PI * 0.5 * Math.min(1, p));
    if (pose === "walk") { ll = 18 * sw; rl = -18 * sw; }
    const leg = (dx, a) => `<g transform="translate(${dx} -120) rotate(${a})"><rect x="-18" y="0" width="36" height="122" rx="14" fill="${C.sil}" stroke="${C.silRim}" stroke-width="4"/></g>`;
    const coat = `<path d="M-70 -300 Q-96 -170 -86 -96 L86 -96 Q96 -170 70 -300 Q0 -326 -70 -300 Z" fill="${C.sil}" stroke="${C.silRim}" stroke-width="5"/>` +
      `<path d="M-20 -300 L0 -200 L20 -300" fill="none" stroke="${C.silRim}" stroke-width="4"/><rect x="-74" y="-170" width="148" height="16" fill="#3E3850"/>`;
    const scarf = `<path d="M-48 -316 Q0 -296 48 -316 L44 -296 Q0 -280 -44 -296 Z" fill="${C.red}" stroke="${C.line}" stroke-width="3"/><path d="M36 -302 q34 ${8 + Math.sin(t * 3) * 6} 58 ${30 + Math.sin(t * 3 + 1) * 8}" stroke="${C.red}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    const head = `<circle cx="0" cy="-346" r="40" fill="${C.sil}" stroke="${C.silRim}" stroke-width="4"/>`;
    const hat = `<path d="M-120 -350 Q0 -460 120 -350 Q0 -334 -120 -350 Z" fill="${C.straw}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M-80 -364 Q0 -420 80 -364 M-40 -352 L-14 -430 M40 -352 L14 -430" stroke="${C.strawDk}" stroke-width="3" fill="none"/><circle cx="0" cy="-436" r="7" fill="${C.strawDk}"/>`;
    const sheath = o.sword === "drawn" ? `<rect x="-96" y="-190" width="16" height="150" rx="6" fill="#3A2E28" stroke="${C.line}" stroke-width="3" transform="rotate(20 -88 -190)"/>`
      : `<g transform="rotate(20 -88 -190)"><rect x="-96" y="-200" width="16" height="190" rx="6" fill="#3A2E28" stroke="${C.line}" stroke-width="3"/><rect x="-99" y="-250" width="22" height="54" rx="6" fill="${C.hilt}" stroke="${C.line}" stroke-width="3"/></g>`;
    const armL = `<g transform="translate(-62 -284) rotate(14)"><rect x="-16" y="0" width="32" height="120" rx="14" fill="${C.sil}" stroke="${C.silRim}" stroke-width="4"/></g>`;
    const armRg = `<g transform="translate(62 -284) rotate(${armR})"><rect x="-16" y="0" width="32" height="124" rx="14" fill="${C.sil}" stroke="${C.silRim}" stroke-width="4"/>` +
      (o.sword === "drawn" ? W.droopSword(0, 118, 0.9, 90, o.bend || 0, 300) : "") + `</g>`;
    const body = sheath + leg(-28, ll) + leg(28, rl) + armL + coat + scarf + head + (o.hat === false ? "" : hat) + armRg; // o.hat=false: 삿갓 벗음(2026-11-27)
    return `<g transform="translate(${x} ${y}) scale(${fl * s} ${s})"><g transform="rotate(${-lean} 0 -110)">${body}</g></g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== 시즌 1 11화 Training Menu from the Future (2026-11-09): 수련 메뉴 두루마리(줄 목록 + 서명). 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", paper: "#F6E8C8", paperDk: "#D9C49A", ink: "#3A2E28", rod: "#8C5A34" };
  // 세로 두루마리: (x,y)=위쪽 막대 가운데, s, open(0~1 펼친 정도), lines(글자 배열), sign(서명 글자, 금색 발광), signK(0~1), old(빛바랜 정도 0~1)
  W.trainingScroll = (x, y, s = 1, o = {}) => {
    const open = o.open === undefined ? 1 : o.open, lines = o.lines || [], H = 120 + 560 * open, Wd = 420;
    let g = `<rect x="${-Wd / 2}" y="0" width="${Wd}" height="${H}" fill="${o.old ? "#E8D2A4" : C.paper}" stroke="${C.line}" stroke-width="6"/>` +
      `<path d="M${-Wd / 2 + 18} 10 V${H - 10} M${Wd / 2 - 18} 10 V${H - 10}" stroke="${C.paperDk}" stroke-width="4"/>`;
    lines.forEach((ln, i) => {
      const ly = 90 + i * 70; if (ly > H - 40) return;
      g += W.text(-Wd / 2 + 44, ly, ln, 34, C.ink, { anchor: "start", sw: 0 });
    });
    if (o.sign && open > 0.9) {
      const k = o.signK === undefined ? 1 : o.signK;
      g += `<g opacity="${k.toFixed(2)}">` + W.glow(40, H - 70, 120 * k, P.gold, 0.6) + W.text(40, H - 52, o.sign, 60, P.gold, { sw: 10 }) + `</g>`;
    }
    const rod = (yy) => `<rect x="${-Wd / 2 - 30}" y="${yy - 14}" width="${Wd + 60}" height="28" rx="12" fill="${C.rod}" stroke="${C.line}" stroke-width="5"/><circle cx="${-Wd / 2 - 34}" cy="${yy}" r="16" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/><circle cx="${Wd / 2 + 34}" cy="${yy}" r="16" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${o.rot || 0})">${g}${rod(0)}${rod(H)}</g>`;
  };
  // 통나무 외나무다리(개울 위): (x,y)=통나무 윗면 가운데, w=길이
  W.logBeam = (x, y, w = 600, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="${-w / 2}" y="0" width="${w}" height="56" rx="28" fill="#8A5E3A" stroke="${C.line}" stroke-width="6"/>` +
    `<path d="M${-w / 2 + 60} 18 h${w * 0.3} M${-w / 2 + w * 0.5} 34 h${w * 0.35}" stroke="#6A4428" stroke-width="5" stroke-linecap="round"/><ellipse cx="${w / 2 - 4}" cy="28" rx="20" ry="26" fill="#C9A06A" stroke="${C.line}" stroke-width="5"/><ellipse cx="${w / 2 - 4}" cy="28" rx="9" ry="12" fill="none" stroke="#8A5E3A" stroke-width="3"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Tiny Fables No.4 The Loudest Echo (2026-11-10): 메아리 동굴 언덕·메아리 글자. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", rock: "#9A8E80", rockHi: "#B9AD9C", rockDk: "#6E6458", cave: "#1E1A28", moss: "#6A8D4E" };
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 메아리 동굴: 하늘(fableSky) + 오른쪽 큰 바위 언덕 + 아치형 동굴 입구 + 풀밭 + 전경 풀. o: hour(0~2), caveX(기본 760), caveY(입구 바닥, 기본 1120), id
  W.echoCave = (t, o = {}) => {
    const h = o.hour || 0, id = o.id || "ec", cx = o.caveX === undefined ? 760 : o.caveX, cy = o.caveY || 1120;
    let s = W.fableSky(t, { hour: h, horizon: 960, sunX: o.sunX === undefined ? 200 : o.sunX, id });
    const r = mix(C.rock, "#5A5068", h * 0.45), rh = mix(C.rockHi, "#7A6E86", h * 0.45), rd = mix(C.rockDk, "#3E3648", h * 0.45);
    s += `<path d="M${cx - 520} ${cy + 20} Q${cx - 470} ${cy - 330} ${cx - 260} ${cy - 470} Q${cx - 60} ${cy - 620} ${cx + 160} ${cy - 560} Q${cx + 420} ${cy - 470} ${cx + 520} ${cy - 200} L${cx + 560} ${cy + 20} Z" fill="${r}" stroke="${C.line}" stroke-width="8" stroke-linejoin="round"/>`;
    s += `<path d="M${cx - 380} ${cy - 280} Q${cx - 250} ${cy - 430} ${cx - 60} ${cy - 500} M${cx + 200} ${cy - 470} Q${cx + 330} ${cy - 400} ${cx + 400} ${cy - 260}" fill="none" stroke="${rh}" stroke-width="14" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M${cx - 460} ${cy - 60} q60 -30 120 -10 M${cx + 300} ${cy - 120} q70 -20 130 10 M${cx - 120} ${cy - 560} q50 -20 90 0" stroke="${rd}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    // 이끼·풀 덮개
    s += `<path d="M${cx - 300} ${cy - 470} Q${cx - 60} ${cy - 640} ${cx + 180} ${cy - 572} Q${cx + 60} ${cy - 540} ${cx - 60} ${cy - 548} Q${cx - 200} ${cy - 520} ${cx - 300} ${cy - 470} Z" fill="${mix(C.moss, "#3E5A44", h * 0.5)}" stroke="${C.line}" stroke-width="5"/>`;
    // 동굴 입구(아치)
    s += `<path d="M${cx - 170} ${cy + 10} L${cx - 170} ${cy - 170} Q${cx - 170} ${cy - 330} ${cx} ${cy - 340} Q${cx + 170} ${cy - 330} ${cx + 170} ${cy - 170} L${cx + 170} ${cy + 10} Z" fill="${C.cave}" stroke="${C.line}" stroke-width="8"/>`;
    s += `<path d="M${cx - 120} ${cy} L${cx - 120} ${cy - 160} Q${cx - 120} ${cy - 270} ${cx} ${cy - 278} Q${cx + 120} ${cy - 270} ${cx + 120} ${cy - 160} L${cx + 120} ${cy} Z" fill="#0E0C16" opacity="0.8"/>`;
    [[-150, -250, 34], [140, -230, 30], [-160, -80, 28], [150, -60, 26], [0, -330, 30]].forEach(([dx, dy, rr]) => { s += `<ellipse cx="${cx + dx}" cy="${cy + dy}" rx="${rr}" ry="${rr * 0.7}" fill="${rh}" stroke="${C.line}" stroke-width="5"/>`; });
    // 풀밭
    const g1 = mix("#9CCB6E", "#5E6A6E", h * 0.6), g2 = mix("#6FA650", "#3C4652", h * 0.6);
    s += `<defs><linearGradient id="${id}G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient></defs>`;
    s += `<path d="M0 ${cy - 10} Q540 ${cy - 50} 1080 ${cy - 10} V1920 H0 Z" fill="url(#${id}G)"/>`;
    for (let i = 0; i < 34; i++) { const x = (i * 211) % 1080, y = cy + 40 + ((i * 137) % 700), rr = 6 + (y - cy) / 70; s += i % 4 === 0 ? `<g transform="translate(${x} ${y})"><circle r="${rr * 0.7}" fill="#FFFDF2"/><circle r="${rr * 0.3}" fill="#FFD166"/></g>` : `<circle cx="${x}" cy="${y}" r="${rr * 0.6}" fill="${mix(g2, "#2E5A2A", 0.35)}" opacity="0.6"/>`; }
    s += W.rock(160, cy + 60, 0.9) + W.mushroom(70, cy + 260, 1.2) + W.mushroom(980, cy + 300, 0.9);
    s += W.grassFront(t, mix("#2F5A30", "#1E2A2A", h * 0.5));
    if (h > 0) s += `<rect width="1080" height="1920" fill="${h <= 1 ? "#FF8A4A" : "#5A3A8E"}" opacity="${(h <= 1 ? 0.1 * h : 0.1 + 0.06 * (h - 1)).toFixed(3)}"/>`;
    return s;
  };
  // 메아리 글자: (x0,y0)에서 (x1,y1) 쪽으로 같은 글자가 점점 커지거나(louder) 작아지며 3번 겹쳐 나온다. k 0~1 진행, color, size
  W.echoText = (str, x0, y0, x1, y1, k, size = 70, color = P.white, grow = 1) => {
    if (k <= 0) return "";
    let s = "";
    for (let i = 0; i < 3; i++) {
      const u = Math.max(0, Math.min(1, k * 1.6 - i * 0.3)); if (u <= 0) continue;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, sz = size * (grow >= 1 ? 0.7 + 0.3 * u * grow : 1 - 0.25 * i);
      s += W.text(x, y + i * size * 0.9, str, sz, color, { sw: Math.max(6, sz / 8), opacity: (u * (1 - 0.25 * i)).toFixed(2) });
    }
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== Tiny Fables No.4 보조: 하트(메아리로 돌아오는 다정한 말). 순수 함수. =====
(function (root) {
  const W = root.W;
  W.heart = (x, y, s = 1, color = "#FF8FA8", op = 1) => op <= 0 ? "" : `<path transform="translate(${x} ${y}) scale(${s})" d="M0 18 C-30 -6 -30 -34 -12 -38 C-2 -40 0 -30 0 -26 C0 -30 2 -40 12 -38 C30 -34 30 -6 0 18 Z" fill="${color}" stroke="#22223B" stroke-width="${4 / s}" opacity="${(+op).toFixed(2)}"/>`;
  // 하트 무리가 (x0,y0)→(x1,y1)로 흘러감. k 0~1
  W.heartTrail = (t, x0, y0, x1, y1, k, n = 6, s = 1) => {
    let o = "";
    for (let i = 0; i < n; i++) { const u = Math.max(0, Math.min(1, k * 1.4 - i * 0.08)); if (u <= 0) continue;
      const x = x0 + (x1 - x0) * u + Math.sin(t * 3 + i * 1.7) * 30, y = y0 + (y1 - y0) * u + Math.cos(t * 2.5 + i) * 24 - i * 18;
      o += W.heart(x, y, s * (0.7 + 0.08 * (i % 4)), i % 2 ? "#FF8FA8" : "#FFB3C4", Math.min(1, u * 2) * (u < 1 ? 1 : 0.85)); }
    return o;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== 시즌 1 12화 The Bridge That Breaks Tomorrow (2026-11-10): 개울 협곡 위 낡은 나무다리(무너짐 k)·불어난 물. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", plank: "#A0724A", plankDk: "#7A5234", rope: "#C9A06A", cliff: "#9A8466", cliffDk: "#6E5E48" };
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // o: hour(0 낮~1 노을), storm(0~1 먹구름·어둠), flood(0~1 물 높이), brk(0~1 다리 무너짐), id
  W.gorgeBridge = (t, o = {}) => {
    const h = o.hour || 0, st = o.storm || 0, fl = o.flood || 0, brk = o.brk || 0, id = o.id || "gb";
    const top = mix(mix("#8CCBEF", "#F2A066", h), "#3A4258", st), bot = mix(mix("#E8F4F0", "#FFD8A0", h), "#6A7288", st);
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>` +
      `<linearGradient id="${id}W" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#6FB4CF", "#7A6A58", st)}"/><stop offset="1" stop-color="${mix("#2E6E8E", "#4A3E34", st)}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}S)"/>`;
    if (st < 0.5) s += W.glow(820, 420 + h * 200, 200, mix("#FFF6D8", "#FFB46A", h), 0.7 * (1 - st * 2));
    // 먼 언덕·숲
    s += `<path d="M0 860 Q260 760 540 830 T1080 800 V1000 H0 Z" fill="${mix(mix("#9CC49A", "#B08A6A", h), "#4A5A5A", st)}"/>`;
    s += `<path d="M0 920 Q300 860 600 910 T1080 890 V1040 H0 Z" fill="${mix(mix("#6FA650", "#8A7A4E", h), "#3A4A44", st)}"/>`;
    if (st > 0) for (let i = 0; i < 5; i++) s += `<ellipse cx="${(i * 260 + t * 12) % 1300 - 100}" cy="${170 + (i % 2) * 90}" rx="${240 + i * 20}" ry="${70 + (i % 3) * 14}" fill="#2E3446" opacity="${(0.75 * st).toFixed(2)}"/>`;
    // 물(협곡 바닥) — flood 로 수면이 올라온다
    const wy = 1480 - fl * 260;
    s += `<rect x="0" y="${wy}" width="1080" height="${1920 - wy}" fill="url(#${id}W)"/>`;
    for (let i = 0; i < 9; i++) { const ph = (t * (0.6 + fl * 1.8) + i * 0.37) % 1; s += `<path d="M${(i * 137 + ph * 300) % 1180 - 60} ${wy + 40 + (i % 4) * 70} q50 -12 100 0" stroke="#FFFFFF" stroke-width="6" fill="none" opacity="${0.5 + 0.3 * fl}" stroke-linecap="round"/>`; }
    // 양쪽 절벽(앞쪽)
    s += `<path d="M0 1100 L240 1100 Q270 1280 230 1500 Q260 1700 200 1920 L0 1920 Z" fill="${mix(C.cliff, "#4A4038", st)}" stroke="${C.line}" stroke-width="8"/>`;
    s += `<path d="M1080 1100 L840 1100 Q810 1280 850 1500 Q820 1700 880 1920 L1080 1920 Z" fill="${mix(C.cliff, "#4A4038", st)}" stroke="${C.line}" stroke-width="8"/>`;
    s += `<path d="M30 1230 q60 -14 120 0 M60 1420 q50 -10 100 6 M930 1260 q60 -14 120 0 M900 1450 q50 -10 100 6" stroke="${mix(C.cliffDk, "#2E2620", st)}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="0" y="1086" width="250" height="22" fill="${mix("#7AB85A", "#3E4A34", st)}"/><rect x="830" y="1086" width="250" height="22" fill="${mix("#7AB85A", "#3E4A34", st)}"/>`;
    // 다리: 판자 10장 + 밧줄 난간 2줄. 무너지면 가운데 판자부터 떨어진다
    const x0 = 240, x1 = 840, n = 10, sag = (x) => 30 * Math.sin(Math.PI * (x - x0) / (x1 - x0));
    let planks = "";
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + 0.5) * (x1 - x0) / n, mid = 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
      const kk = Math.max(0, Math.min(1, (brk - (1 - mid) * 0.5) * 2)), dy = kk * kk * 700, rot = kk * (i % 2 ? 70 : -60);
      if (dy > 900) continue;
      planks += `<g transform="translate(${x} ${1100 + sag(x) + dy}) rotate(${rot})"><rect x="-28" y="-6" width="56" height="22" rx="4" fill="${mix(C.plank, "#5A4430", st)}" stroke="${C.line}" stroke-width="4"/><path d="M-18 4 h30" stroke="${C.plankDk}" stroke-width="3"/></g>`;
    }
    const rail = (yo) => {
      if (brk < 0.25) return `<path d="M${x0} ${1100 - yo} Q540 ${1100 - yo + 70} ${x1} ${1100 - yo}" stroke="${C.rope}" stroke-width="7" fill="none"/>`;
      const d = Math.min(1, (brk - 0.25) * 2) * 400;
      return `<path d="M${x0} ${1100 - yo} Q${x0 + 160} ${1100 - yo + 60 + d * 0.6} ${x0 + 240} ${1100 - yo + d}" stroke="${C.rope}" stroke-width="7" fill="none"/><path d="M${x1} ${1100 - yo} Q${x1 - 160} ${1100 - yo + 60 + d * 0.6} ${x1 - 240} ${1100 - yo + d}" stroke="${C.rope}" stroke-width="7" fill="none"/>`;
    };
    s += rail(110) + planks + rail(40);
    [x0, x1].forEach((px) => { s += `<rect x="${px - 12}" y="970" width="24" height="140" rx="6" fill="${mix(C.plankDk, "#3E3024", st)}" stroke="${C.line}" stroke-width="5"/>`; });
    if (st > 0) s += `<rect width="1080" height="1920" fill="#1A2030" opacity="${(0.25 * st).toFixed(2)}"/>`;
    if (h > 0 && st < 0.5) s += `<rect width="1080" height="1920" fill="#FF8A4A" opacity="${(0.08 * h).toFixed(3)}"/>`;
    return s;
  };
  W.bridgeY = (x) => 1100 + 30 * Math.sin(Math.PI * (x - 240) / 600);   // 다리 위 발 높이
})(typeof window !== "undefined" ? window : globalThis);
// ===== Cozy Critters No.4 Grandma's Knitting (2026-11-11): 털실 공·풀린 실·뜨개 바구니·작은 목도리·뜨개바늘·복도. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", yarn: "#E0605A", yarnHi: "#F28A80", yarnDk: "#B8443E", wood: "#B07A4A", woodDk: "#8A5A34", basket: "#C99A5A", basketDk: "#9A7038" };
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 털실 공: r=반지름(풀릴수록 작아짐), rot=굴러간 각도
  W.yarnBall = (x, y, r = 50, rot = 0, color = C.yarn) => {
    if (r < 4) return "";
    let s = `<g transform="translate(${x} ${y - r}) rotate(${rot})"><circle r="${r}" fill="${color}" stroke="${C.line}" stroke-width="5"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${-r * 0.9} ${-r * 0.5 + i * r * 0.25} Q0 ${-r * 0.9 + i * r * 0.45} ${r * 0.9} ${-r * 0.4 + i * r * 0.22}" fill="none" stroke="${C.yarnDk}" stroke-width="3" opacity="0.7"/>`;
    s += `<path d="M${-r * 0.3} ${-r * 0.85} Q${r * 0.5} ${-r * 0.2} ${r * 0.2} ${r * 0.9}" fill="none" stroke="${C.yarnHi}" stroke-width="4" opacity="0.8"/></g>`;
    return s;
  };
  // 풀린 실: 점 배열을 부드러운 곡선으로
  W.yarnLine = (pts, color = C.yarn, w = 6) => {
    if (pts.length < 2) return "";
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` Q${(x0 + x1) / 2 + (i % 2 ? 30 : -30)} ${(y0 + y1) / 2 + (i % 2 ? -24 : 24)} ${x1} ${y1}`; }
    return `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  // 뜨개 바구니(등나무): (x,y)=바닥 가운데
  W.knitBasket = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-120 -110 L120 -110 L100 0 L-100 0 Z" fill="${C.basket}" stroke="${C.line}" stroke-width="6" stroke-linejoin="round"/>` +
    [-80, -40, 0, 40, 80].map((dx) => `<path d="M${dx} -106 L${dx * 0.85} -4" stroke="${C.basketDk}" stroke-width="4"/>`).join("") + `<path d="M-116 -70 H116 M-110 -36 H110" stroke="${C.basketDk}" stroke-width="4"/>` +
    `<rect x="-130" y="-124" width="260" height="22" rx="10" fill="${C.basketDk}" stroke="${C.line}" stroke-width="5"/></g>`;
  // 뜨개바늘 한 쌍
  W.needles = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-150 -30 L130 20" stroke="${C.line}" stroke-width="12" stroke-linecap="round"/><path d="M-150 -30 L130 20" stroke="#D9C4A0" stroke-width="7" stroke-linecap="round"/><circle cx="-156" cy="-31" r="12" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/>` +
    `<path d="M-150 30 L130 -20" stroke="${C.line}" stroke-width="12" stroke-linecap="round"/><path d="M-150 30 L130 -20" stroke="#D9C4A0" stroke-width="7" stroke-linecap="round"/><circle cx="-156" cy="31" r="12" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/></g>`;
  // 작은 목도리: prog 0~1(떠진 길이), 줄무늬·술. (x,y)=왼쪽 끝 가운데
  W.tinyScarf = (x, y, s = 1, prog = 1, rot = 0) => {
    const L = 40 + 360 * Math.max(0, Math.min(1, prog));
    let g = `<path d="M0 -40 Q${L / 2} -54 ${L} -40 L${L} 40 Q${L / 2} 54 0 40 Z" fill="${C.yarn}" stroke="${C.line}" stroke-width="6"/>`;
    for (let x2 = 40; x2 < L - 10; x2 += 60) g += `<path d="M${x2} -44 V44" stroke="#FFF3DC" stroke-width="14" opacity="0.9"/>`;
    for (let yy = -30; yy <= 30; yy += 15) g += `<path d="M6 ${yy} q8 6 16 0 M${L - 22} ${yy} q8 6 16 0" stroke="${C.yarnDk}" stroke-width="3" fill="none"/>`;
    if (prog >= 1) for (let yy = -32; yy <= 32; yy += 16) g += `<path d="M${L} ${yy} l26 ${yy * 0.2}" stroke="${C.yarn}" stroke-width="6" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${g}</g>`;
  };
  // 복도: 나무 벽판·문 두 개·창빛 줄무늬·긴 러그. o: hour(0~1.6), id
  W.hallway = (t, o = {}) => {
    const h = o.hour || 0, id = o.id || "hw";
    const wall = mix(mix("#F2DDBA", "#E8B890", Math.min(1, h)), "#4A4060", Math.max(0, h - 1) / 0.6), floor = mix(mix("#B8865A", "#A0704A", Math.min(1, h)), "#4A3A3A", Math.max(0, h - 1) / 0.6);
    let s = `<rect width="1080" height="1920" fill="${wall}"/>`;
    s += `<rect x="0" y="700" width="1080" height="420" fill="${mix(C.wood, "#3E3040", Math.max(0, h - 1) / 0.6)}" opacity="0.55"/><rect x="0" y="690" width="1080" height="18" fill="${C.woodDk}"/>`;
    [[200, 260], [780, 240]].forEach(([dx, w]) => { s += `<rect x="${dx - w / 2}" y="420" width="${w}" height="700" rx="10" fill="${mix("#C99A6A", "#4A3A40", Math.max(0, h - 1) / 0.6)}" stroke="${C.line}" stroke-width="7"/><rect x="${dx - w / 2 + 26}" y="450" width="${w - 52}" height="280" rx="6" fill="none" stroke="${C.woodDk}" stroke-width="5"/><rect x="${dx - w / 2 + 26}" y="770" width="${w - 52}" height="300" rx="6" fill="none" stroke="${C.woodDk}" stroke-width="5"/><circle cx="${dx + w / 2 - 34}" cy="780" r="12" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/>`; });
    s += `<rect x="440" y="300" width="200" height="140" rx="8" fill="#FFFDF2" stroke="${C.line}" stroke-width="6"/><circle cx="540" cy="370" r="44" fill="none" stroke="${C.woodDk}" stroke-width="5"/>`;
    s += `<rect x="0" y="1120" width="1080" height="800" fill="${floor}"/>`;
    for (let y = 1170; y < 1920; y += 90) s += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="${C.woodDk}" stroke-width="4" opacity="0.6"/>`;
    s += `<path d="M300 1920 L420 1140 L660 1140 L780 1920 Z" fill="${mix("#7A9A6A", "#3E4A4A", Math.max(0, h - 1) / 0.6)}" stroke="${C.line}" stroke-width="6"/><path d="M330 1920 L440 1160 M750 1920 L640 1160" stroke="#E8D6A8" stroke-width="8" opacity="0.7"/>`;
    if (h <= 1) for (let i = 0; i < 3; i++) s += `<path d="M${120 + i * 300} 1140 L${200 + i * 300} 1140 L${300 + i * 300} 1920 L${180 + i * 300} 1920 Z" fill="${mix("#FFF4D0", "#FFB070", h)}" opacity="0.18"/>`;
    else s += W.lantern(940, 560, 0.8, 1, t);
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== 시즌 1 13화 Lina's First Swing (2026-11-11): 짚 허수아비(반으로 갈라짐 k)·진짜 검으로 바꾸기(소품)·바람 베기 궤적. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", straw: "#E2C06A", strawDk: "#B8943E", post: "#8C5A3C", sack: "#C9A87A" };
  // 짚 허수아비: (x,y)=말뚝 바닥, split 0~1(사선으로 갈라져 윗부분이 미끄러져 떨어짐)
  W.strawDummy = (x, y, s = 1, split = 0, t = 0) => {
    const k = Math.max(0, Math.min(1, split));
    const top = `<g><circle cx="0" cy="-330" r="56" fill="${C.sack}" stroke="${C.line}" stroke-width="6"/><path d="M-22 -340 l14 10 m0 -10 l-14 10 M10 -340 l14 10 m0 -10 l-14 10" stroke="${C.line}" stroke-width="5"/>` +
      `<path d="M-90 -260 L90 -260 L70 -170 L-70 -170 Z" fill="${C.straw}" stroke="${C.line}" stroke-width="6"/>` +
      `<path d="M-60 -250 l10 70 M-20 -255 l6 80 M20 -255 l-4 80 M60 -250 l-10 70" stroke="${C.strawDk}" stroke-width="4"/>` +
      `<path d="M-150 -240 L150 -240" stroke="${C.post}" stroke-width="22" stroke-linecap="round"/><path d="M-170 -250 l-24 -14 M-170 -240 l-28 0 M-170 -230 l-24 14 M170 -250 l24 -14 M170 -240 l28 0 M170 -230 l24 14" stroke="${C.straw}" stroke-width="6" stroke-linecap="round"/></g>`;
    const bottom = `<rect x="-14" y="-170" width="28" height="170" fill="${C.post}" stroke="${C.line}" stroke-width="5"/><path d="M-70 -170 L70 -170 L50 -110 L-50 -110 Z" fill="${C.straw}" stroke="${C.line}" stroke-width="6"/>`;
    if (k <= 0) return `<g transform="translate(${x} ${y}) scale(${s})">${bottom}${top}</g>`;
    const dx = k * 120, dy = k * k * 260, rot = k * 38;
    const clipT = `<clipPath id="sdT${Math.round(x)}"><path d="M-260 -420 L260 -420 L260 -290 L-260 -200 Z"/></clipPath>`, clipB = `<clipPath id="sdB${Math.round(x)}"><path d="M-260 -200 L260 -290 L260 20 L-260 20 Z"/></clipPath>`;
    const straws = Array.from({ length: 8 }, (_, i) => { const a = i * 0.8 + t * 3, r = 60 + k * 160 + (i % 3) * 30; return `<path d="M${Math.cos(a) * r} ${-245 + Math.sin(a) * r * 0.5} l${10 + i} ${-6 + i}" stroke="${C.straw}" stroke-width="5" stroke-linecap="round" opacity="${(1 - k * 0.6).toFixed(2)}"/>`; }).join("");
    return `<g transform="translate(${x} ${y}) scale(${s})">${clipT}${clipB}<g clip-path="url(#sdB${Math.round(x)})">${bottom}${top}</g>` +
      `<g transform="translate(${dx} ${dy}) rotate(${rot} 0 -245)" clip-path="url(#sdT${Math.round(x)})">${bottom}${top}</g>${straws}</g>`;
  };
  // Lina 의 연습용 나무검을 진짜 강철 검으로 바꿔 그린다(소품만 교체, 캐릭터 그림은 그대로).
  W.steelBlade = (svg) => svg.replace(/<rect x="-8" y="70" width="16" height="118" rx="6" fill="#B07A4A"/g, '<rect x="-9" y="70" width="18" height="168" rx="3" fill="#DDE3F2"')
    .replace(/<rect x="-22" y="80" width="44" height="12" rx="5" fill="#8C5A3C"/g, '<rect x="-24" y="80" width="48" height="12" rx="5" fill="#FFD166"');
  // 바람 베기 궤적(초록 반짝 초승달): (cx,cy) 중심, r, a0→a1(도), k 진행
  W.windSlash = (cx, cy, r, a0, a1, k, t = 0) => {
    if (k <= 0) return "";
    const a = (d) => d * Math.PI / 180, e = a0 + (a1 - a0) * Math.min(1, k);
    const p = (d, rr) => `${(cx + Math.cos(a(d)) * rr).toFixed(1)} ${(cy + Math.sin(a(d)) * rr).toFixed(1)}`;
    const op = k > 1 ? Math.max(0, 2 - k) : 1;
    let s = `<path d="M${p(a0, r)} A${r} ${r} 0 0 1 ${p(e, r)} L${p(e, r * 0.86)} A${r * 0.86} ${r * 0.86} 0 0 0 ${p(a0, r * 0.95)} Z" fill="#9CF0C8" opacity="${(0.85 * op).toFixed(2)}" stroke="#2E8A6A" stroke-width="4"/>`;
    for (let i = 0; i < 6; i++) { const d = a0 + (e - a0) * (i / 5); s += `<circle cx="${(cx + Math.cos(a(d)) * (r + 20 + Math.sin(t * 9 + i) * 10)).toFixed(1)}" cy="${(cy + Math.sin(a(d)) * (r + 20)).toFixed(1)}" r="7" fill="#DFFFEF" opacity="${op.toFixed(2)}"/>`; }
    return W.glow(cx, cy, r * 0.8, "#9CF0C8", 0.35 * op) + s;
  };
  // 초록 반짝이(지팡이 끝 등)
  W.greenSparkles = (t, x, y, n = 8, r = 60, op = 1) => op <= 0 ? "" : Array.from({ length: n }, (_, i) => { const a = i * 2.4 + t * 2, rr = r * (0.4 + ((i * 37) % 10) / 15); return `<path transform="translate(${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}) rotate(${(t * 90 + i * 40) % 360})" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" fill="#7FF0B8" stroke="#2E8A6A" stroke-width="2" opacity="${(op * (0.6 + 0.4 * Math.sin(t * 6 + i))).toFixed(2)}"/>`; }).join("");
})(typeof window !== "undefined" ? window : globalThis);
// ===== Wuxia Tales No.4 Bamboo Leaf Duel (2026-11-12): 대나무 숲·대나무 잎·떨어지는 잎·찻잔 위 잎 더미. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", bam: "#7FA85A", bamHi: "#A8CC78", bamDk: "#557A3E", leaf: "#6FA650", leafHi: "#9CCB6E", moss: "#5E7A4E" };
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  W.bambooLeaf = (x, y, s = 1, rot = 0, color = C.leaf) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})" d="M-34 0 Q-6 -12 34 0 Q-6 12 -34 0 Z" fill="${color}" stroke="${C.line}" stroke-width="${3 / s}"/>`;
  const stalk = (x, w, h, k, top = 0) => {
    const c = mix(C.bam, "#3E5A44", h), ch = mix(C.bamHi, "#5A7A5E", h), cd = mix(C.bamDk, "#2E4234", h);
    let s = `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${1920 - top}" fill="${c}" stroke="${C.line}" stroke-width="${3 + k * 3}"/>` + `<rect x="${x - w / 2 + w * 0.15}" y="${top}" width="${w * 0.18}" height="${1920 - top}" fill="${ch}" opacity="0.7"/>`;
    for (let y = top + 140 + (x * 7) % 90; y < 1920; y += 230) s += `<rect x="${x - w / 2 - 3}" y="${y}" width="${w + 6}" height="${10 + k * 4}" rx="4" fill="${cd}" stroke="${C.line}" stroke-width="${2 + k * 2}"/>`;
    return s;
  };
  // 대나무 숲: 먹빛 하늘(wxSky) + 먼 대나무(흐림) + 가운데 대나무 + 앞 대나무(굵고 진함) + 이끼 바닥. o: hour, id
  W.bambooGrove = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "bg", base: 1000, moonX: 820 });
    let far = ""; for (let i = 0; i < 12; i++) far += stalk(40 + i * 92, 22, h, 0, 0);
    s += `<g opacity="0.45" filter="url(#blur6)">${far}</g>`;
    let mid = ""; [[130, 34], [330, 30], [610, 36], [820, 32], [980, 34]].forEach(([x, w]) => { mid += stalk(x, w, h, 0.5); });
    s += `<g opacity="0.85">${mid}</g>`;
    for (let i = 0; i < 14; i++) s += W.bambooLeaf((i * 173) % 1080, 120 + (i * 97) % 420, 1.2 + (i % 3) * 0.3, -30 + (i * 47) % 60, mix(C.leaf, "#3E5A44", h));
    s += `<path d="M0 1130 Q540 1090 1080 1130 V1920 H0 Z" fill="${mix(C.moss, "#2E3A34", h)}"/>`;
    for (let i = 0; i < 20; i++) s += W.bambooLeaf((i * 131) % 1080, 1180 + (i * 89) % 600, 0.9, (i * 61) % 180, mix("#C9B86A", "#5A5A4A", h));
    s += stalk(-10, 70, h, 1) + stalk(1090, 76, h, 1);
    s += `<rect x="0" y="1600" width="1080" height="320" fill="${mix("#3E4A3E", "#1E2230", h)}" opacity="0.5" filter="url(#blur18)"/>`;
    return s;
  };
  // 떨어지는 잎(결정적): 영역 x0~x1, y 범위 위→아래, n 장
  W.leafRain = (t, n = 14, x0 = 0, x1 = 1080, y0 = 0, y1 = 1150, speed = 1) => {
    let s = "";
    for (let i = 0; i < n; i++) { const ph = (t * 0.22 * speed + i * 0.137) % 1, x = x0 + ((i * 211) % (x1 - x0)) + Math.sin(t * 2 + i) * 40, y = y0 + ph * (y1 - y0);
      s += W.bambooLeaf(x, y, 0.9 + (i % 3) * 0.2, Math.sin(t * 3 + i) * 50 + i * 20); }
    return s;
  };
  // 찻잔 위 잎 더미(가지런히 쌓임): (x,y)=찻잔 받침 위 가운데, n = 쌓인 장수(0~), s
  W.leafStack = (x, y, s = 1, n = 100) => {
    const layers = Math.min(30, Math.ceil(n / 4));
    let g = "";
    for (let i = 0; i < layers; i++) g += W.bambooLeaf(0, -i * 7, 1.1, (i % 2 ? 4 : -4), i % 3 ? "#6FA650" : "#9CCB6E");
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ===== Season 1 EP.14 Mochi Ate the Map 소품(2026-11-12) =====
(function (root) {
  const W = root.W, L = "#22223B";
  // 보물 상자: (x,y)=바닥 가운데, 폭 약 300·s, open(0~1) 뚜껑 열림 + 금빛, t 반짝임
  W.treasureChest = (x, y, s = 1, open = 0, t = 0) => {
    const k = Math.max(0, Math.min(1, open)), lid = -110 * k;
    let g = "";
    if (k > 0) g += W.glow(0, -170, 170, "#FFE08A", 0.8 * k) + [0, 1, 2, 3, 4, 5].map((i) => { const a = -150 + i * 24; return `<path d="M0 -120 L${(Math.cos(a * Math.PI / 180) * 330).toFixed(1)} ${(-120 + Math.sin(a * Math.PI / 180) * 330).toFixed(1)}" stroke="#FFE7A0" stroke-width="${18 - (i % 2) * 8}" stroke-linecap="round" opacity="${(0.45 * k * (0.7 + 0.3 * Math.sin(t * 5 + i))).toFixed(2)}"/>`; }).join("");
    g += `<rect x="-150" y="-130" width="300" height="130" rx="14" fill="#8A5530" stroke="${L}" stroke-width="7"/>` +
      `<rect x="-150" y="-130" width="300" height="26" fill="#6E4024" stroke="${L}" stroke-width="5"/>` +
      `<rect x="-120" y="-130" width="26" height="130" fill="#D9A23A" stroke="${L}" stroke-width="5"/><rect x="94" y="-130" width="26" height="130" fill="#D9A23A" stroke="${L}" stroke-width="5"/>`;
    if (k > 0.2) g += [[-70, -132], [-20, -142], [30, -136], [80, -130], [5, -158], [-45, -160]].map(([cx, cy], i) => W.coin(cx, cy, 1.1, t * 2 + i)).join("");
    g += `<g transform="translate(0 -130) rotate(${lid * 0.6} -150 0) translate(0 ${lid * 0.15})"><path d="M-156 0 Q-156 -90 0 -96 Q156 -90 156 0 Z" fill="#9A6236" stroke="${L}" stroke-width="7"/>` +
      `<path d="M-124 -4 Q-122 -70 -94 -80 L-94 0 Z M124 -4 Q122 -70 94 -80 L94 0 Z" fill="#D9A23A" stroke="${L}" stroke-width="5"/>` +
      `<rect x="-24" y="-20" width="48" height="44" rx="8" fill="#FFD166" stroke="${L}" stroke-width="5"/><circle cx="0" cy="0" r="7" fill="${L}"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 지렁이: 분홍 S자, t 로 꿈틀
  W.worm = (x, y, s = 1, t = 0) => {
    const w = Math.sin(t * 6) * 10;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0 Q-20 ${-20 - w} 0 0 T40 ${-6 + w * 0.5}" fill="none" stroke="${L}" stroke-width="22" stroke-linecap="round"/>` +
      `<path d="M-40 0 Q-20 ${-20 - w} 0 0 T40 ${-6 + w * 0.5}" fill="none" stroke="#F29AA8" stroke-width="13" stroke-linecap="round"/><circle cx="${40}" cy="${-8 + w * 0.5}" r="2.6" fill="${L}"/></g>`;
  };
  // 삽: 손잡이 + 날, (x,y)=날 끝, rot
  W.shovel = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-6" y="-260" width="12" height="200" rx="5" fill="#B88A5A" stroke="${L}" stroke-width="5"/><rect x="-26" y="-270" width="52" height="16" rx="6" fill="#8A5A3A" stroke="${L}" stroke-width="4"/><path d="M-34 -64 L34 -64 L28 -10 Q0 10 -28 -10 Z" fill="#A9B4C6" stroke="${L}" stroke-width="5"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Tiny Fables No.5 One Leaf Umbrella 소품(2026-11-13) =====
(function (root) {
  const W = root.W, L = "#22223B";
  // 커다란 잎 우산: (x,y)=줄기 아래 끝(손 위치), s, tilt(도, + 오른쪽으로 기울어짐). 잎 폭 약 360·s
  W.bigLeaf = (x, y, s = 1, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt.toFixed(1)}) scale(${s})">` +
    `<path d="M0 0 Q4 -120 0 -230" stroke="#5A7A3A" stroke-width="12" fill="none" stroke-linecap="round"/>` +
    `<path d="M-190 -220 Q-120 -330 0 -340 Q120 -330 190 -220 Q100 -250 0 -232 Q-100 -250 -190 -220 Z" fill="#6FB04E" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="M-150 -250 Q-60 -310 0 -312 Q60 -310 150 -250" fill="none" stroke="#9CD27A" stroke-width="10" stroke-linecap="round" opacity="0.7"/>` +
    `<path d="M0 -232 L0 -338 M0 -290 L-90 -260 M0 -290 L90 -260 M0 -315 L-60 -300 M0 -315 L60 -300" stroke="#4E8A36" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  // 비 오는 날 어둡게 + 빗줄기. k(0~1) 비 세기
  W.rainTint = (t, k = 1) => k <= 0 ? "" : `<rect width="1080" height="1920" fill="#33405E" opacity="${(0.32 * k).toFixed(2)}"/>` + W.rain(t, k, "#CFE2FF");
  // 젖은 몸에서 떨어지는 물방울(캐릭터 머리 위 y 기준)
  W.wetDrops = (t, x, y, s = 1) => [0, 1, 2, 3].map((i) => { const ph = (t * 1.3 + i * 0.25) % 1; return `<path d="M${(x + (i - 1.5) * 50 * s).toFixed(1)} ${(y + ph * 140 * s).toFixed(1)} q-9 14 0 20 q9 -6 0 -20" fill="#9AD4F0" stroke="${L}" stroke-width="3" opacity="${(1 - ph).toFixed(2)}"/>`; }).join("");
  // 무지개: (cx, cy) 원 중심, r 바깥 반지름, k 나타남(0~1)
  W.rainbow = (cx, cy, r, k = 1) => k <= 0 ? "" : `<g opacity="${(0.75 * k).toFixed(2)}">` + ["#F28B82", "#FBBC6A", "#FFE38A", "#9CD27A", "#8AC4F0", "#B39DDB"].map((c, i) => `<path d="M${cx - (r - i * 26)} ${cy} A${r - i * 26} ${r - i * 26} 0 0 1 ${cx + (r - i * 26)} ${cy}" fill="none" stroke="${c}" stroke-width="26"/>`).join("") + `</g>`;
  // 잎 위에서 튀는 빗방울 (잎 가장자리 y 기준)
  W.leafSplash = (t, x, y, w = 300) => [0, 1, 2, 3, 4].map((i) => { const ph = (t * 2.2 + i * 0.2) % 1, px = x - w / 2 + (i + 0.5) * w / 5; return `<circle cx="${(px + (i % 2 ? 1 : -1) * ph * 30).toFixed(1)}" cy="${(y - Math.sin(Math.PI * ph) * 40).toFixed(1)}" r="5" fill="#E6F2FF" opacity="${(1 - ph).toFixed(2)}"/>`; }).join("");
})(typeof window !== "undefined" ? window : globalThis);
// ===== Cozy Critters No.5 First Snow 소품(2026-11-14) =====
(function (root) {
  const W = root.W, L = "#22223B";
  // 눈사람: (x,y)=바닥 가운데, 높이 약 520·s. o.nose(0~1 당근 코 꽂힘), o.scarf(색), o.face(true)
  W.snowman = (x, y, s = 1, o = {}) => {
    const nose = o.nose === undefined ? 1 : o.nose;
    let g = `<ellipse cx="0" cy="6" rx="190" ry="26" fill="#9FB4D2" opacity="0.5"/>` +
      `<circle cx="0" cy="-140" r="150" fill="#FFFFFF" stroke="#B8C8E0" stroke-width="6"/><path d="M-110 -200 Q-140 -140 -110 -60" stroke="#DCE6F2" stroke-width="18" fill="none" stroke-linecap="round"/>` +
      `<circle cx="0" cy="-360" r="110" fill="#FFFFFF" stroke="#B8C8E0" stroke-width="6"/><path d="M-80 -400 Q-104 -360 -80 -300" stroke="#DCE6F2" stroke-width="14" fill="none" stroke-linecap="round"/>` +
      [[-150], [150]].map(([sx]) => `<path d="M${sx * 0.9} -300 L${sx * 1.6} -400 M${sx * 1.4} -370 l${sx * 0.25} -40 M${sx * 1.4} -370 l${sx * 0.3} 6" stroke="#6E4A2A" stroke-width="10" stroke-linecap="round" fill="none"/>`).join("") +
      [-90, -140, -190].map((cy) => `<circle cx="0" cy="${cy}" r="12" fill="#3E3A4A"/>`).join("");
    if (o.scarf !== false) g += `<path d="M-100 -270 Q0 -235 100 -270 L104 -246 Q0 -212 -104 -246 Z" fill="${o.scarf || "#E8706A"}" stroke="#B04A44" stroke-width="5"/><path d="M60 -250 l24 90 l-34 4 l-12 -86 Z" fill="${o.scarf || "#E8706A"}" stroke="#B04A44" stroke-width="5"/>`;
    if (o.face !== false) g += `<circle cx="-38" cy="-385" r="13" fill="#3E3A4A"/><circle cx="38" cy="-385" r="13" fill="#3E3A4A"/>` + [-40, -20, 0, 20, 40].map((dx, i) => `<circle cx="${dx}" cy="${-322 + Math.abs(dx) * -0.35}" r="6" fill="#3E3A4A"/>`).join("");
    if (nose > 0) g += `<path d="M0 -360 L${(90 * W.easeOut(Math.min(1, nose))).toFixed(1)} -350 L0 -340 Z" fill="#F28A3A" stroke="#C0601E" stroke-width="4"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 눈사람 머리 꼭대기 좌표(앉을 자리)
  W.snowmanTop = (x, y, s = 1) => [x, y - 462 * s];
  // 장갑 낀 할머니 손(손목부터): (x,y)=손끝, rot, s
  W.mittenHand = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="20" y="-34" width="260" height="68" rx="30" fill="#8A6AB8"/><rect x="10" y="-40" width="40" height="80" rx="14" fill="#F4E6CC" stroke="#C9B48A" stroke-width="4"/>` +
    `<path d="M10 -36 Q-70 -40 -80 0 Q-70 40 10 36 Z" fill="#E8706A"/><ellipse cx="-30" cy="-40" rx="22" ry="16" fill="#E8706A"/><path d="M-60 -10 h50 M-60 10 h50" stroke="#C9504A" stroke-width="4" stroke-dasharray="6 6"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Wuxia Tales No.5 The Teahouse Rumor 소품(2026-11-15): 무협 장터 거리·고기칼·만두 찜통·외상 장부·가리키는 손·파리 =====
(function (root) {
  const W = root.W, L = "#22223B";
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 장터 거리: 먹빛 하늘 + 양옆 기와집(주홍 기둥·옥색 깃발) + 돌길. o: hour, id, flip(좌우 반전 배치)
  W.wxStreet = (t, o = {}) => {
    const h = o.hour || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "ws", base: 980, moonX: 540 });
    const house = (x, w, top) => `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${1140 - top}" fill="${mix("#E8DCC4", "#7A7488", h)}" stroke="${L}" stroke-width="6"/>` +
      `<rect x="${x - w / 2 + 20}" y="${top + 60}" width="${w - 40}" height="${1140 - top - 60}" fill="${mix("#B8955A", "#5A4A48", h)}" stroke="${L}" stroke-width="5"/>` +
      `<rect x="${x - w / 2}" y="${top}" width="26" height="${1140 - top}" fill="#C9583A" stroke="${L}" stroke-width="5"/><rect x="${x + w / 2 - 26}" y="${top}" width="26" height="${1140 - top}" fill="#C9583A" stroke="${L}" stroke-width="5"/>` + W.wxRoof(x, top + 10, w + 60, 1, h);
    const L1 = o.flip ? 880 : 150, L2 = o.flip ? 150 : 880;
    s += house(L1, 380, 620) + house(L2, 340, 680);
    const sw = Math.sin(t * 1.6) * 5;
    s += `<g transform="translate(${L1 + (o.flip ? -120 : 120)} 560) rotate(${sw})"><path d="M0 0 V30" stroke="${L}" stroke-width="4"/><path d="M-40 30 H40 L36 230 Q0 244 -36 230 Z" fill="#4FA58E" stroke="${L}" stroke-width="5"/></g>`;
    s += `<path d="M0 1130 Q540 1100 1080 1130 V1920 H0 Z" fill="${mix("#B8AE9C", "#5A5868", h)}"/>`;
    for (let i = 0; i < 14; i++) s += `<ellipse cx="${(i * 157) % 1080}" cy="${1220 + (i * 97) % 600}" rx="${50 + (i % 3) * 14}" ry="16" fill="${mix("#A49A88", "#4A4858", h)}" opacity="0.7"/>`;
    s += W.lantern(L1 + (o.flip ? -60 : 60), 760, 0.8, h > 0.5 ? 1 : 0.3, t) + W.lantern(L2 + (o.flip ? 60 : -60), 800, 0.8, h > 0.5 ? 1 : 0.3, t);
    s += `<rect x="0" y="1600" width="1080" height="320" fill="${mix("#3E4A3E", "#1E2230", h)}" opacity="0.4" filter="url(#blur18)"/>`;
    return s;
  };
  // 넓적한 고기칼(등에 메는 큰 칼처럼 보이게): (x,y)=손잡이 끝, s, rot
  W.cleaver = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-12" y="-10" width="24" height="110" rx="8" fill="#6E4A2A" stroke="${L}" stroke-width="5"/>` +
    `<path d="M-60 -10 L60 -10 L60 -230 Q0 -250 -60 -230 Z" fill="#C9D2E2" stroke="${L}" stroke-width="7"/><path d="M-50 -30 L-50 -220" stroke="#FFFFFF" stroke-width="8" opacity="0.6"/><circle cx="30" cy="-200" r="12" fill="${L}"/></g>`;
  // 대나무 찜통 + 만두: open(0~1) 뚜껑, t 김
  W.steamer = (x, y, s = 1, open = 0, t = 0) => {
    let g = `<ellipse cx="0" cy="-10" rx="150" ry="34" fill="#C9A06A" stroke="${L}" stroke-width="6"/><rect x="-150" y="-110" width="300" height="100" fill="#D9B07A" stroke="${L}" stroke-width="6"/><path d="M-150 -70 H150" stroke="#A8804A" stroke-width="6"/>`;
    if (open > 0.2) g += [-80, -20, 40, 100, -50, 10, 70].map((dx, i) => `<path d="M${dx - 30} ${i < 4 ? -110 : -126} q30 -40 60 0 Z" fill="#FFF8EE" stroke="${L}" stroke-width="4"/>`).join("") +
      [0, 1, 2].map((i) => { const ph = (t * 0.6 + i / 3) % 1; return `<path d="M${-60 + i * 60} ${-150 - ph * 120} q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="${(0.8 * (1 - ph) * open).toFixed(2)}"/>`; }).join("");
    g += `<g transform="translate(${150 * open} ${-110 - 60 * open}) rotate(${30 * open})"><ellipse cx="0" cy="0" rx="156" ry="30" fill="#E2BC86" stroke="${L}" stroke-width="6"/><path d="M-120 -4 Q0 -40 120 -4" fill="none" stroke="#A8804A" stroke-width="5"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 외상 장부: 위에서 주르륵 펼쳐지는 두루마리, k(0~1) 길이, 줄마다 '顧 ✕ 차' 대신 'GU' + 눈금
  W.creditScroll = (x, y, s = 1, k = 1) => {
    const len = 80 + 900 * Math.max(0, Math.min(1, k));
    let g = `<rect x="-150" y="0" width="300" height="${len}" fill="#F4E6CC" stroke="${L}" stroke-width="6"/>`;
    for (let r = 0; r * 90 + 70 < len; r++) g += `<text x="-120" y="${r * 90 + 60}" font-family="Pretendard" font-weight="800" font-size="36" fill="#8A5A34">GU</text>` + `<path d="${[0, 1, 2, 3].map((i) => `M${-20 + i * 22} ${r * 90 + 30} v36`).join(" ")} M-28 ${r * 90 + 62} L62 ${r * 90 + 34}" stroke="#C9452E" stroke-width="6" stroke-linecap="round"/>`;
    g += `<rect x="-176" y="-24" width="352" height="34" rx="16" fill="#8A5A34" stroke="${L}" stroke-width="5"/><rect x="-176" y="${len - 10}" width="352" height="34" rx="16" fill="#8A5A34" stroke="${L}" stroke-width="5"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 가리키는 손(소매째): (x,y)=손가락 끝, rot(도, 0 = 오른쪽을 가리킴), sleeve 색
  W.pointHand = (x, y, s = 1, rot = 0, sleeve = "#6B8F5A") => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-330" y="-34" width="240" height="68" rx="20" fill="${sleeve}" stroke="${L}" stroke-width="5"/>` +
    `<path d="M-100 -26 Q-60 -34 -40 -16 L0 -14 Q14 -8 0 -2 L-40 0 Q-36 26 -70 30 Q-100 30 -100 10 Z" fill="#F2C9A0" stroke="${L}" stroke-width="5"/></g>`;
  // 파리: (x,y), t 날갯짓
  W.fly = (x, y, s = 1, t = 0) => { const w = Math.sin(t * 60) * 0.5 + 0.5; return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-8" cy="-10" rx="12" ry="${6 + 6 * w}" fill="#DCE6F2" stroke="${L}" stroke-width="2" opacity="0.8"/><ellipse cx="8" cy="-10" rx="12" ry="${6 + 6 * w}" fill="#DCE6F2" stroke="${L}" stroke-width="2" opacity="0.8"/><ellipse cx="0" cy="0" rx="12" ry="9" fill="#2B2735"/><circle cx="10" cy="-2" r="4" fill="#C9452E"/></g>`; };
})(typeof window !== "undefined" ? window : globalThis);
// ===== Tiny Fables No.6 The Bragging Contest 소품(2026-11-16): 대회 현수막·금메달 =====
(function (root) {
  const W = root.W, L = "#22223B";
  // 대회 현수막: 두 막대 + 늘어진 천 + 글자. (x,y)=막대 아래 가운데, w 폭, t 흔들림
  W.contestBanner = (x, y, w = 600, text = "BRAG CONTEST", t = 0) => {
    const sw = Math.sin(t * 2) * 6;
    return `<g transform="translate(${x} ${y})"><rect x="${-w / 2 - 12}" y="-460" width="20" height="460" rx="6" fill="#8E6A44" stroke="${L}" stroke-width="5"/><rect x="${w / 2 - 8}" y="-460" width="20" height="460" rx="6" fill="#8E6A44" stroke="${L}" stroke-width="5"/>` +
      `<path d="M${-w / 2} -440 Q0 ${-400 + sw} ${w / 2} -440 L${w / 2} -340 Q0 ${-300 + sw} ${-w / 2} -340 Z" fill="#F2A43A" stroke="${L}" stroke-width="6"/>` +
      [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${-w / 2 + 30 + i * (w - 60) / 6} ${-340 + sw * 0.6 + 34} l-14 26 h28 Z" fill="${i % 2 ? "#E8706A" : "#7DBB5A"}" stroke="${L}" stroke-width="3"/>`).join("") +
      W.text(0, -372 + sw * 0.5, text, 56, "#FFFFFF", { sw: 10 }) + `</g>`;
  };
  // 금메달: (x,y)=메달 가운데, s, swing(도)
  W.medal = (x, y, s = 1, swing = 0) => `<g transform="translate(${x} ${y}) rotate(${swing}) scale(${s})"><path d="M-40 -150 L-10 -40 L10 -40 L40 -150 L18 -150 L0 -70 L-18 -150 Z" fill="#E8706A" stroke="${L}" stroke-width="5"/>` +
    `<circle r="58" fill="#FFD166" stroke="${L}" stroke-width="7"/><circle r="40" fill="none" stroke="#E0A848" stroke-width="6"/><path d="M0 -24 L7 -7 L25 -7 L11 4 L16 22 L0 11 L-16 22 L-11 4 L-25 -7 L-7 -7 Z" fill="#FFF3C4" stroke="#C98B3A" stroke-width="3"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Cozy Critters No.6 The Midnight Fridge 소품(2026-11-17): 할머니 집 부엌(밤)·냉장고·우유병·우유 그릇·할머니 다리(슬리퍼)·할머니 손 =====
(function (root) {
  const W = root.W, L = "#22223B";
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 밤 부엌: o.lamp(0 달빛만 ~ 1 따뜻한 전등), o.fridgeX(냉장고 가운데 x, 기본 780), o.open(0~1 문 열림 + 빛), o.id
  W.cozyKitchen = (t, o = {}) => {
    const lamp = o.lamp || 0, fx = o.fridgeX === undefined ? 780 : o.fridgeX, op = Math.max(0, Math.min(1, o.open || 0)), id = o.id || "ck";
    const wall = mix("#3A4466", "#E8C9A0", lamp), tile = mix("#465278", "#F2DDB8", lamp), floor = mix("#2E3450", "#C9A07A", lamp);
    let s = `<rect width="1080" height="1920" fill="${wall}"/>`;
    for (let y = 700; y < 1150; y += 60) for (let x = (y / 60) % 2 ? 0 : 30; x < 1080; x += 60) s += `<rect x="${x}" y="${y}" width="56" height="56" rx="6" fill="${tile}" opacity="0.6"/>`;
    // 창문 + 달
    s += `<rect x="90" y="300" width="300" height="300" rx="16" fill="${mix("#1E2A4A", "#F6E7C8", lamp * 0.5)}" stroke="${L}" stroke-width="8"/><circle cx="300" cy="380" r="46" fill="#FFF3C4"/><circle cx="318" cy="368" r="40" fill="${mix("#1E2A4A", "#F6E7C8", lamp * 0.5)}"/>` + W.stars(t, 0.6 * (1 - lamp), 600).replace(/<circle/g, '<circle clip-path="url(#' + id + 'win)"') +
      `<defs><clipPath id="${id}win"><rect x="98" y="308" width="284" height="284"/></clipPath></defs><path d="M240 300 V600 M90 450 H390" stroke="${L}" stroke-width="8"/>`;
    s += W.glow(300, 380, 120, "#FFF3C4", 0.35 * (1 - lamp));
    // 조리대(왼쪽)
    s += `<rect x="-20" y="880" width="560" height="270" fill="${mix("#5A4A5A", "#B8845A", lamp)}" stroke="${L}" stroke-width="7"/><rect x="-20" y="860" width="580" height="34" rx="8" fill="${mix("#7A7A9A", "#F4E6CC", lamp)}" stroke="${L}" stroke-width="6"/>` +
      [60, 260].map((x) => `<rect x="${x}" y="920" width="180" height="200" rx="10" fill="none" stroke="${L}" stroke-width="5" opacity="0.6"/><circle cx="${x + 150}" cy="1020" r="9" fill="${L}"/>`).join("");
    // 바닥
    s += `<rect x="0" y="1150" width="1080" height="770" fill="${floor}"/>`;
    for (let y = 1150; y < 1920; y += 110) for (let x = (y / 110) % 2 ? 0 : 110; x < 1080; x += 220) s += `<rect x="${x}" y="${y}" width="110" height="110" fill="${mix("#262A42", "#B8906A", lamp)}" opacity="0.7"/>`;
    // 냉장고
    const fw = 300, ftop = 500;
    if (op > 0) s += `<path d="M${fx - fw / 2} 1150 L${fx + fw / 2} 1150 L${fx + 340} 1920 L${fx - 520} 1920 Z" fill="#FFF3C4" opacity="${(0.28 * op).toFixed(2)}" filter="url(#blur18)"/>`;
    s += `<rect x="${fx - fw / 2}" y="${ftop}" width="${fw}" height="${1150 - ftop}" rx="22" fill="${mix("#B8C4DA", "#F4F8FC", lamp)}" stroke="${L}" stroke-width="8"/>`;
    if (op > 0) {
      s += `<rect x="${fx - fw / 2 + 16}" y="${ftop + 16}" width="${fw - 32}" height="${1150 - ftop - 32}" rx="12" fill="#FFF8DC"/>` + W.glow(fx, ftop + 200, 220, "#FFF3C4", 0.8 * op) +
        [ftop + 180, ftop + 360, ftop + 520].map((y) => `<rect x="${fx - fw / 2 + 16}" y="${y}" width="${fw - 32}" height="10" fill="#D6E2F0"/>`).join("") +
        `<rect x="${fx - 100}" y="${ftop + 110}" width="70" height="70" rx="10" fill="#F2A43A" stroke="${L}" stroke-width="4"/><circle cx="${fx + 60}" cy="${ftop + 320}" r="34" fill="#E8706A" stroke="${L}" stroke-width="4"/><rect x="${fx - 30}" y="${ftop + 440}" width="110" height="70" rx="12" fill="#9CD27A" stroke="${L}" stroke-width="4"/>`;
      const dw = fw * (1 - op * 0.85);   // 문: 왼쪽 경첩에서 열려 폭이 줄어든다
      s += `<rect x="${fx - fw / 2 - (fw - dw) * 0.15}" y="${ftop - 10}" width="${dw}" height="${1150 - ftop + 10}" rx="20" fill="${mix("#9AA8C4", "#E6EEF8", lamp)}" stroke="${L}" stroke-width="8" transform="translate(${-op * 40} 0)"/>`;
    } else {
      s += `<path d="M${fx - fw / 2} ${ftop + 230} H${fx + fw / 2}" stroke="${L}" stroke-width="6"/><rect x="${fx - fw / 2 + 24}" y="${ftop + 70}" width="16" height="110" rx="8" fill="${L}"/><rect x="${fx - fw / 2 + 24}" y="${ftop + 290}" width="16" height="150" rx="8" fill="${L}"/>` +
        `<circle cx="${fx + 60}" cy="${ftop + 90}" r="22" fill="#E8706A"/><rect x="${fx + 20}" y="${ftop + 130}" width="60" height="44" fill="#FFF3C4" stroke="${L}" stroke-width="3" transform="rotate(6 ${fx + 50} ${ftop + 150})"/>`;
    }
    if (lamp > 0.3) s += `<line x1="540" y1="0" x2="540" y2="160" stroke="${L}" stroke-width="5"/><path d="M470 160 Q540 110 610 160 Z" fill="#F2A43A" stroke="${L}" stroke-width="5"/>` + W.glow(540, 190, 260, "#FFD58A", 0.6 * lamp);
    s += `<rect width="1080" height="1920" fill="#101830" opacity="${(0.32 * (1 - lamp)).toFixed(2)}"/>`;
    return s;
  };
  W.kitchenFridgeTop = (fx = 780) => [fx, 500];
  // 우유병: (x,y)=바닥 가운데
  W.milkBottle = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-40 0 L-40 -150 Q-40 -180 -22 -196 L-22 -230 L22 -230 L22 -196 Q40 -180 40 -150 L40 0 Z" fill="#FFFFFF" stroke="${L}" stroke-width="6"/>` +
    `<rect x="-26" y="-246" width="52" height="20" rx="6" fill="#7FB8E8" stroke="${L}" stroke-width="5"/><rect x="-40" y="-110" width="80" height="60" fill="#BFE0F8"/><path d="M-26 -90 h52" stroke="#5A8AC8" stroke-width="6"/></g>`;
  // 우유 그릇: fill(0~1)
  W.milkBowl = (x, y, s = 1, fill = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 -40 Q-70 10 0 12 Q70 10 70 -40 Z" fill="#E8706A" stroke="${L}" stroke-width="6"/>` +
    (fill > 0 ? `<ellipse cx="0" cy="-40" rx="${(64 * Math.min(1, fill)).toFixed(1)}" ry="${(14 * Math.min(1, fill)).toFixed(1)}" fill="#FFFFFF"/>` : "") + `<ellipse cx="0" cy="-40" rx="70" ry="16" fill="none" stroke="${L}" stroke-width="6"/></g>`;
  // 할머니 다리(무릎 아래, 털실 양말 + 슬리퍼): (x,y)=바닥 가운데
  W.grandmaLegs = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 -420 L90 -420 L110 -230 L-110 -230 Z" fill="#8A6AB8" stroke="${L}" stroke-width="6"/>` +
    [-50, 50].map((dx) => `<rect x="${dx - 22}" y="-232" width="44" height="190" rx="18" fill="#F2D2A8" stroke="${L}" stroke-width="5"/><rect x="${dx - 26}" y="-110" width="52" height="70" rx="14" fill="#E8706A" stroke="${L}" stroke-width="5"/><path d="M${dx - 60} -10 Q${dx - 62} -52 ${dx} -52 Q${dx + 62} -52 ${dx + 60} -10 Z" fill="#F4B9B0" stroke="${L}" stroke-width="5"/><circle cx="${dx}" cy="-50" r="14" fill="#FFFFFF" stroke="${L}" stroke-width="4"/>`).join("") + `</g>`;
  // 할머니 손(소매째): (x,y)=손 끝, rot
  W.grandmaHand = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-330" y="-40" width="250" height="80" rx="30" fill="#8A6AB8" stroke="${L}" stroke-width="6"/><rect x="-100" y="-46" width="36" height="92" rx="14" fill="#F4E6CC" stroke="${L}" stroke-width="5"/>` +
    `<path d="M-66 -34 Q0 -44 18 -10 Q22 14 -6 30 Q-40 40 -66 30 Z" fill="#F2D2A8" stroke="${L}" stroke-width="5"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);
// ===== Wuxia Tales No.6 Lightness Skill 소품(2026-11-18): 호리병·지붕 위 풍경 =====
(function (root) {
  const W = root.W, L = "#22223B";
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 사부의 호리병(허리에 차는 것과 같은 색): (x,y)=가운데, s, rot
  W.gourd = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><circle cx="0" cy="-34" r="26" fill="#C98B4A" stroke="${L}" stroke-width="6"/><circle cx="0" cy="12" r="40" fill="#C98B4A" stroke="${L}" stroke-width="6"/>` +
    `<path d="M-30 -2 Q0 8 30 -2" stroke="#D9534F" stroke-width="6" fill="none"/><rect x="-8" y="-72" width="16" height="16" rx="4" fill="#9A6532" stroke="${L}" stroke-width="4"/><ellipse cx="-14" cy="0" rx="10" ry="16" fill="#E2B070" opacity="0.6"/></g>`;
  // 지붕 위 풍경: 먹빛 하늘 + 높이가 다른 기와지붕 줄지어(앞줄 지붕 꼭대기 y = o.ridge, 기본 1150) + 먼 지붕. o: hour, id, shift(가로 이동)
  W.wxRooftops = (t, o = {}) => {
    const h = o.hour || 0, ridge = o.ridge || 1150, sh = o.shift || 0;
    let s = W.wxSky(t, { hour: h, id: o.id || "wr", base: 900, moonX: o.moonX === undefined ? 820 : o.moonX });
    for (let i = 0; i < 6; i++) s += `<g opacity="0.55">${W.wxRoof(((i * 230 + sh * 0.3) % 1300) - 110, 960 + (i % 2) * 30, 260, 0.8, h)}</g>`;
    const tile = mix("#4A566A", "#2E3444", h), tileHi = mix("#6A7A90", "#3E4658", h);
    [[-60, 0, 520], [520, 40, 560], [1050, -20, 480]].forEach(([x0, dy, w]) => {
      const x = x0 + sh, y = ridge + dy;
      s += `<path d="M${x} ${y} L${x + w} ${y} L${x + w + 60} ${y + 260} L${x - 60} ${y + 260} Z" fill="${tile}" stroke="${L}" stroke-width="7"/>`;
      for (let k = 1; k < 9; k++) s += `<path d="M${x + (w * k) / 9} ${y + 6} L${x + (w * k) / 9 + (k - 4.5) * 12} ${y + 256}" stroke="${tileHi}" stroke-width="6"/>`;
      s += `<rect x="${x - 10}" y="${y - 18}" width="${w + 20}" height="26" rx="10" fill="${mix("#C9583A", "#7A3A2E", h)}" stroke="${L}" stroke-width="6"/>` +
        `<path d="M${x - 10} ${y - 6} q-40 -10 -50 -46" stroke="${L}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${x + w + 10} ${y - 6} q40 -10 50 -46" stroke="${L}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    });
    s += `<rect x="0" y="${ridge + 260}" width="1080" height="${1920 - ridge - 260}" fill="${mix("#2E3444", "#1A1E2A", h)}"/>`;
    return s;
  };
  // ---- Cozy Critters No.7 'Mirror Rival' (2026-11-20) ----
  // 바닥에 세운 전신 거울(나무 테 + 다리). x = 가운데, y = 바닥(다리 끝), w·h = 유리 크기. inner = 거울 속 그림(유리 모양으로 잘림), id 는 장면마다 다르게.
  // 거울 속은 살짝 푸르게·어둡게, 위에 대각선 반사광 두 줄. 반사 대상은 장면에서 flip 으로 그려 inner 로 넘긴다.
  W.standMirror = (x, y, w, h, inner = "", id = "mir", tint = 0.12) => {
    const top = y - 40 - h, l = x - w / 2, rr = Math.min(w / 2, 90);
    const glass = `M${l} ${top + rr} Q${l} ${top} ${x} ${top} Q${l + w} ${top} ${l + w} ${top + rr} L${l + w} ${top + h} L${l} ${top + h} Z`;
    let s = `<defs><clipPath id="${id}C"><path d="${glass}"/></clipPath><linearGradient id="${id}G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EAF4FA"/><stop offset="1" stop-color="#B8CCD8"/></linearGradient></defs>`;
    s += `<path d="M${l + 30} ${y - 40} L${l + 10} ${y} M${l + w - 30} ${y - 40} L${l + w - 10} ${y}" stroke="#8A5A34" stroke-width="16" stroke-linecap="round"/>`;
    s += `<ellipse cx="${x}" cy="${y + 4}" rx="${w * 0.6}" ry="16" fill="#000" opacity="0.15"/>`;
    s += `<path d="${glass}" fill="none" stroke="#B9855A" stroke-width="34" stroke-linejoin="round"/><path d="${glass}" fill="none" stroke="#8A5A34" stroke-width="6" stroke-linejoin="round" transform="translate(0 0)"/>`;
    s += `<g clip-path="url(#${id}C)"><path d="${glass}" fill="url(#${id}G)"/>${inner}<rect x="${l}" y="${top}" width="${w}" height="${h}" fill="#5A8AA8" opacity="${tint}"/>`;
    s += `<path d="M${l + w * 0.15} ${top + h} L${l + w * 0.75} ${top} L${l + w * 0.92} ${top} L${l + w * 0.32} ${top + h} Z" fill="#FFFFFF" opacity="0.16"/><path d="M${l + w * 0.42} ${top + h} L${l + w} ${top + h * 0.3} L${l + w} ${top + h * 0.42} L${l + w * 0.52} ${top + h} Z" fill="#FFFFFF" opacity="0.1"/></g>`;
    s += `<circle cx="${x}" cy="${top - 4}" r="12" fill="#D9A86A" stroke="#8A5A34" stroke-width="4"/>`;
    return s;
  };
  // 거울 속 방(벽·마루 이어지는 반사 배경). hr = 시간대
  W.mirrorRoom = (l, top, w, h, floorY, hr = 0) => `<rect x="${l}" y="${top}" width="${w}" height="${h}" fill="${mix("#EAD2B0", "#E0B48C", hr)}"/>` +
    `<rect x="${l}" y="${floorY - 250}" width="${w}" height="250" fill="${mix("#CFA87E", "#BE8E62", hr)}"/><rect x="${l}" y="${floorY}" width="${w}" height="${h}" fill="${mix("#B8804C", "#9E6234", hr)}"/>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Wuxia Tales No.7 'The Secret Manual' (2026-11-21): 비급서·찻주전자·화로·반으로 갈린 잎. 전부 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  // 비급서: open 0 = 덮인 책(옥색 표지 'SECRET MANUAL'), 1 = 펼친 두 쪽(왼쪽 찻주전자 + 1. BREW TEA, 오른쪽 모래시계 + 2. WAIT). (x,y) = 책 아래 가운데
  W.manual = (x, y, s = 1, open = 0) => {
    let g;
    if (open < 0.5) {
      g = `<rect x="-130" y="-190" width="260" height="190" rx="10" fill="#4FA58E" stroke="${L}" stroke-width="7"/><rect x="-118" y="-180" width="16" height="170" fill="#E0603A"/>` +
        [-150, -110, -70, -30].map((yy) => `<path d="M-130 ${yy} h-12" stroke="${L}" stroke-width="5"/>`).join("") +
        `<rect x="-80" y="-160" width="180" height="120" rx="6" fill="#F4E6CC" stroke="${L}" stroke-width="5"/>` +
        `<text x="10" y="-112" font-family="Pretendard" font-weight="800" font-size="30" fill="#8A3A2A" text-anchor="middle">SECRET</text><text x="10" y="-72" font-family="Pretendard" font-weight="800" font-size="30" fill="#8A3A2A" text-anchor="middle">MANUAL</text>`;
    } else {
      g = `<path d="M-300 -10 Q-150 -40 0 -10 Q150 -40 300 -10 L300 -300 Q150 -330 0 -300 Q-150 -330 -300 -300 Z" fill="#F4E6CC" stroke="${L}" stroke-width="7"/><path d="M0 -300 V-10" stroke="#C9A878" stroke-width="5"/>`;
      // 왼쪽: 찻주전자
      g += `<g transform="translate(-150 -200)"><ellipse cx="0" cy="0" rx="62" ry="48" fill="none" stroke="#5A4A3A" stroke-width="6"/><path d="M58 -6 Q96 -24 104 -48" fill="none" stroke="#5A4A3A" stroke-width="6"/><path d="M-60 -14 Q-96 0 -60 24" fill="none" stroke="#5A4A3A" stroke-width="6"/><path d="M-22 -46 Q0 -64 22 -46" fill="none" stroke="#5A4A3A" stroke-width="6"/>` +
        `<path d="M110 -60 q-8 -14 0 -26 q8 -12 0 -24" fill="none" stroke="#8AA8B8" stroke-width="5"/></g>` +
        `<text x="-150" y="-60" font-family="Pretendard" font-weight="800" font-size="34" fill="#5A4A3A" text-anchor="middle">1. BREW TEA</text>`;
      // 오른쪽: 모래시계
      g += `<g transform="translate(150 -200)"><path d="M-40 -60 H40 M-40 60 H40 M-32 -60 Q-32 -10 0 0 Q32 -10 32 -60 M-32 60 Q-32 10 0 0 Q32 10 32 60" fill="none" stroke="#5A4A3A" stroke-width="6"/><path d="M-22 56 Q0 30 22 56 Z" fill="#D9A86A"/></g>` +
        `<text x="150" y="-60" font-family="Pretendard" font-weight="800" font-size="34" fill="#5A4A3A" text-anchor="middle">2. WAIT</text>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 찻주전자(옆모습, 주둥이 오른쪽). tilt 0~1 = 0~40도 기울임, pour 0~1 = 물줄기 길이. (x,y) = 바닥 가운데
  W.teapot = (x, y, s = 1, tilt = 0, pour = 0) => {
    let g = `<ellipse cx="0" cy="-60" rx="74" ry="58" fill="#7A5A8A" stroke="${L}" stroke-width="6"/><path d="M66 -70 Q110 -84 124 -118 L132 -112 Q122 -70 70 -46 Z" fill="#7A5A8A" stroke="${L}" stroke-width="5"/>` +
      `<path d="M-70 -84 Q-118 -62 -70 -30" fill="none" stroke="${L}" stroke-width="10"/><path d="M-70 -84 Q-118 -62 -70 -30" fill="none" stroke="#7A5A8A" stroke-width="5"/>` +
      `<ellipse cx="0" cy="-114" rx="34" ry="10" fill="#9A7AAA" stroke="${L}" stroke-width="5"/><circle cx="0" cy="-128" r="9" fill="#E0603A" stroke="${L}" stroke-width="4"/><path d="M-50 -66 Q0 -48 50 -66" fill="none" stroke="#B89AC8" stroke-width="5" opacity="0.7"/>`;
    const rot = 40 * Math.max(0, Math.min(1, tilt));
    let st = "";
    if (pour > 0) st = `<path d="M${x + 128 * s} ${y - 112 * s} q${30 * s} ${10 * s} ${34 * s} ${160 * pour * s}" fill="none" stroke="#C9A060" stroke-width="${8 * s}" stroke-linecap="round" opacity="0.85"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot.toFixed(1)}) scale(${s})">${g}</g>` + (rot > 20 ? st : "");
  };
  // 흙 화로 + 주전자 김. (x,y) = 바닥 가운데
  W.brazier = (x, y, s = 1, t = 0) => {
    const f = Math.sin(t * 9) * 4, f2 = Math.sin(t * 7 + 1) * 5;
    let g = `<path d="M-70 0 L-60 -90 L60 -90 L70 0 Z" fill="#B0603A" stroke="${L}" stroke-width="6"/><rect x="-28" y="-60" width="56" height="34" rx="6" fill="#3A2A22"/>` +
      `<path d="M-18 -30 Q-10 ${-58 + f} 0 -34 Q8 ${-62 + f2} 18 -30 Z" fill="#FFB14A"/><ellipse cx="0" cy="-92" rx="76" ry="12" fill="#8A4A2A" stroke="${L}" stroke-width="5"/>` +
      `<path d="M-56 -100 Q-58 -170 0 -172 Q58 -170 56 -100 Z" fill="#5A5E6E" stroke="${L}" stroke-width="6"/><path d="M50 -140 L92 -168" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M50 -140 L92 -168" stroke="#5A5E6E" stroke-width="6" stroke-linecap="round"/>`;
    for (let i = 0; i < 3; i++) { const ph = (t * 0.45 + i / 3) % 1; g += `<path d="M${-10 + i * 12} ${-180 - ph * 110} q-14 -16 0 -32 q14 -16 0 -32" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="${(0.65 * Math.sin(Math.PI * ph)).toFixed(2)}"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 반으로 갈린 잎: k 0 = 붙어 있음, 1 = 두 쪽이 벌어지며 떨어짐
  W.splitLeaf = (x, y, s = 1, rot = 0, k = 0) => {
    const d = 26 * k, fall = 60 * k * k, c = "#7FB069";
    const half = (sgn) => `<path transform="translate(${(sgn * d).toFixed(1)} ${(fall + sgn * 6 * k).toFixed(1)}) rotate(${(sgn * 25 * k).toFixed(1)})" d="${sgn < 0 ? "M-34 0 Q-20 -10 0 -10 L0 10 Q-20 10 -34 0 Z" : "M34 0 Q20 -10 0 -10 L0 10 Q20 10 34 0 Z"}" fill="${c}" stroke="${L}" stroke-width="3"/>`;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})">${half(-1)}${half(1)}${k > 0 && k < 0.5 ? `<path d="M0 -18 V18" stroke="#FFF8E0" stroke-width="4" opacity="${(1 - 2 * k).toFixed(2)}"/>` : ""}</g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== 시즌 1 15화 Too Young for the Academy (2026-11-21): 왕립 마법학교 시험 벽보·게시판·가짜 수염. 전부 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  // 벽보(종이 한 장, 360×500). (x,y) = 위 가운데. rule = RULE 1 줄 강조(0~1), ex = 맨 아래 예외 줄 강조(0~1)
  W.academyNotice = (x, y, s = 1, rule = 0, ex = 0) => {
    let g = `<path d="M-180 0 L180 0 L176 500 L-176 504 Z" fill="#F6ECD4" stroke="${L}" stroke-width="6"/><circle cx="0" cy="18" r="9" fill="#C0392B" stroke="${L}" stroke-width="3"/>`;
    g += `<circle cx="0" cy="92" r="40" fill="none" stroke="#7B5CD6" stroke-width="7"/><path d="M0 62 L9 84 L32 86 L14 100 L20 122 L0 110 L-20 122 L-14 100 L-32 86 L-9 84 Z" fill="#FFD166" stroke="#7B5CD6" stroke-width="3"/>`;
    g += `<text x="0" y="170" font-family="Pretendard" font-weight="800" font-size="34" fill="#3A2A5A" text-anchor="middle">ROYAL ACADEMY</text><text x="0" y="210" font-family="Pretendard" font-weight="800" font-size="28" fill="#3A2A5A" text-anchor="middle">ENTRANCE EXAM</text>`;
    if (rule > 0) g += `<rect x="-160" y="236" width="320" height="56" rx="10" fill="#FFD166" opacity="${(0.75 * rule).toFixed(2)}"/>`;
    g += `<text x="0" y="276" font-family="Pretendard" font-weight="800" font-size="34" fill="#C0392B" text-anchor="middle">RULE 1: AGE 10+</text>`;
    for (let i = 0; i < 5; i++) g += `<rect x="-140" y="${314 + i * 26}" width="${280 - (i % 2) * 60}" height="9" rx="4" fill="#B8A88A"/>`;
    if (ex > 0) g += `<rect x="-168" y="452" width="336" height="40" rx="8" fill="#FFD166" opacity="${(0.8 * ex).toFixed(2)}"/>`;
    g += `<text x="0" y="470" font-family="Pretendard" font-weight="700" font-size="13" fill="#5A4A3A" text-anchor="middle">EXCEPTION: A LETTER OF RECOMMENDATION</text><text x="0" y="486" font-family="Pretendard" font-weight="700" font-size="13" fill="#5A4A3A" text-anchor="middle">FROM AN ACTIVE MAGE</text>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 나무 게시판(기둥 둘 + 판 + 지붕). (x,y) = 기둥 아래 가운데, 판 위쪽 = y - 820·s
  W.noticeBoard = (x, y, s = 1, inner = "") => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-250" y="-860" width="30" height="860" fill="#8A5A34" stroke="${L}" stroke-width="6"/><rect x="220" y="-860" width="30" height="860" fill="#8A5A34" stroke="${L}" stroke-width="6"/>` +
    `<rect x="-240" y="-820" width="480" height="600" fill="#B8865A" stroke="${L}" stroke-width="7"/><path d="M-290 -820 L0 -900 L290 -820 Z" fill="#7A4A2A" stroke="${L}" stroke-width="7"/>` +
    `<rect x="-200" y="-760" width="70" height="90" fill="#E8DCC0" stroke="${L}" stroke-width="3" transform="rotate(-6 -165 -715)"/><rect x="140" y="-500" width="70" height="80" fill="#E0D4B8" stroke="${L}" stroke-width="3" transform="rotate(5 175 -460)"/></g>` + inner;
  // 가짜 수염(흰 솜 수염 + 귀걸이 끈). (x,y) = 윗입술 가운데, droop 0~1 = 한쪽이 떨어져 기울어짐
  W.fakeBeard = (x, y, s = 1, droop = 0) => `<g transform="translate(${x} ${y}) rotate(${(-18 * droop).toFixed(1)} 50 0) scale(${s})"><path d="M-46 -6 Q-80 -40 -92 -70 M46 -6 Q80 -40 92 -70" fill="none" stroke="#8A7A6A" stroke-width="3"/>` +
    `<path d="M-56 -8 Q0 -26 56 -8 Q66 40 40 80 Q20 120 0 130 Q-20 120 -40 80 Q-66 40 -56 -8 Z" fill="#FFFFFF" stroke="#C9C2B8" stroke-width="4"/>` +
    [[-30, 30], [0, 60], [28, 34], [-10, 96], [16, 92]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="16" fill="#F4F1EC"/>`).join("") + `<path d="M-40 -10 Q-20 4 0 -6 Q20 4 40 -10" fill="none" stroke="#D9D2C8" stroke-width="6"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Tiny Fables No.8 'Counting Stars' (2026-11-22): 세는 별·구름·잎 이불. 전부 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  // 반짝이는 큰 별(다섯 꼭지). lit 0~1 = 센 별 금빛 고리
  W.bigStar = (x, y, r = 18, t = 0, lit = 0) => {
    const tw = 0.85 + 0.15 * Math.sin(t * 3 + x * 0.05);
    let p = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p += `${i ? "L" : "M"}${(x + Math.cos(a) * rr * tw).toFixed(1)} ${(y + Math.sin(a) * rr * tw).toFixed(1)} `; }
    let s = `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#FFF3C4" opacity="0.18"/><path d="${p}Z" fill="#FFF3C4" stroke="#FFD166" stroke-width="2"/>`;
    if (lit > 0) s += `<circle cx="${x}" cy="${y}" r="${r * (1.4 + 0.6 * (1 - lit))}" fill="none" stroke="#FFD166" stroke-width="5" opacity="${lit.toFixed(2)}"/>`;
    return s;
  };
  // 밤 구름(몽실 세 덩이). op = 불투명도
  W.nightCloud = (x, y, s = 1, op = 0.9) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><ellipse cx="0" cy="0" rx="170" ry="60" fill="#5A5A8A"/><circle cx="-70" cy="-30" r="60" fill="#6A6A9A"/><circle cx="30" cy="-55" r="80" fill="#6A6A9A"/><circle cx="110" cy="-20" r="55" fill="#5E5E8E"/><path d="M-150 10 Q0 40 160 10" fill="none" stroke="#8A8AB8" stroke-width="6" opacity="0.6"/></g>`;
  // 잎 이불: (x,y) = 아래 가운데, w = 폭, k 0~1 = 덮이는 정도(위에서 아래로 내려옴)
  W.leafBlanket = (x, y, w = 420, k = 1, h = 150) => {
    if (k <= 0) return "";
    const lift = (1 - k) * 160;
    return `<g transform="translate(${x} ${y - lift})"><path d="M${-w / 2} 0 Q${-w / 2 - 20} ${-h * 0.7} ${-w * 0.2} ${-h} Q0 ${-h - 30} ${w * 0.2} ${-h} Q${w / 2 + 20} ${-h * 0.7} ${w / 2} 0 Q0 24 ${-w / 2} 0 Z" fill="#6FB04E" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>` +
      `<path d="M${-w * 0.42} -10 Q0 ${-h * 0.75} ${w * 0.42} -10" fill="none" stroke="#4E8A36" stroke-width="6"/><path d="M${-w * 0.3} ${-h * 0.6} Q0 ${-h * 0.9} ${w * 0.3} ${-h * 0.6}" fill="none" stroke="#9CD27A" stroke-width="8" opacity="0.7"/>` +
      [-0.25, 0, 0.25].map((u) => `<path d="M${w * u} ${-h * 0.82} L${w * u * 1.2} -8" stroke="#4E8A36" stroke-width="4"/>`).join("") + `</g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== 시즌 1 16화 The Old Man at Dawn (2026-11-22): 노인의 큰 손(모자 토닥이기). 순수 함수.
(function (root) {
  const L = "#22223B";
  // (x,y) = 손바닥 가운데. 소매는 왼쪽(-x)으로 뻗음(rot 180 이면 오른쪽에서 들어옴). 갈색 조끼 소매 + 회청색 목도리색 소맷단 + 주름진 손
  root.W.oldHand = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-420 -60 L-90 -50 L-90 50 L-420 60 Z" fill="#8A6A4A" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>` +
    `<rect x="-112" y="-56" width="36" height="112" rx="10" fill="#6B7FA6" stroke="${L}" stroke-width="6"/>` +
    `<path d="M-80 -44 Q-10 -62 40 -40 Q78 -22 70 6 Q64 30 30 40 Q-30 54 -80 40 Z" fill="#F2D2B8" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M10 -40 Q60 -50 96 -30 M20 -14 Q70 -16 104 -2 M18 12 Q62 16 92 26" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M-40 -20 q10 6 20 0 M-44 4 q10 6 20 0" fill="none" stroke="#C9A88A" stroke-width="3"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Cozy Critters No.8 'Fetch, But Make It Weird' (2026-11-23): 물어 오는 물건들. (x,y) = 물건 가운데. 순수 함수.
(function (root) {
  const L = "#22223B";
  const g = (x, y, s, rot, inner) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
  root.W.fetchThing = (kind, x, y, s = 1, rot = 0) => {
    if (kind === "ball") return g(x, y, s, rot, `<circle r="26" fill="#E8574A" stroke="${L}" stroke-width="5"/><path d="M-22 -8 Q0 8 22 -8" fill="none" stroke="#FFF3DC" stroke-width="5"/>`);
    if (kind === "slipper") return g(x, y, s, rot, `<path d="M-60 0 Q-64 -26 -30 -28 L46 -22 Q70 -18 66 2 Q62 22 40 22 L-36 22 Q-58 20 -60 0 Z" fill="#F4A7B9" stroke="${L}" stroke-width="5"/><path d="M-6 -26 Q20 -40 50 -20" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"/><circle cx="22" cy="-30" r="9" fill="#FFFFFF" stroke="${L}" stroke-width="3"/>`);
    if (kind === "sock") return g(x, y, s, rot, `<path d="M-14 -50 L14 -50 L16 6 Q40 8 44 24 Q44 40 20 40 L-10 38 Q-20 36 -18 20 Z" fill="#7FC8A9" stroke="${L}" stroke-width="5"/><rect x="-16" y="-50" width="32" height="14" fill="#FFF3DC" stroke="${L}" stroke-width="4"/><path d="M-16 -20 H16 M-16 -6 H16" stroke="#FFF3DC" stroke-width="5"/>`);
    if (kind === "spoon") return g(x, y, s, rot, `<rect x="-6" y="-60" width="12" height="70" rx="6" fill="#C9CED6" stroke="${L}" stroke-width="4"/><ellipse cx="0" cy="26" rx="20" ry="28" fill="#DDE2EA" stroke="${L}" stroke-width="5"/><ellipse cx="-6" cy="18" rx="6" ry="10" fill="#FFFFFF" opacity="0.7"/>`);
    if (kind === "remote") return g(x, y, s, rot, `<rect x="-18" y="-56" width="36" height="112" rx="12" fill="#3A3A4A" stroke="${L}" stroke-width="5"/><circle cx="0" cy="-36" r="7" fill="#E8574A"/>` + [-12, 2, 16, 30].map((yy) => `<circle cx="-7" cy="${yy}" r="4" fill="#9AA0B0"/><circle cx="7" cy="${yy}" r="4" fill="#9AA0B0"/>`).join(""));
    if (kind === "glasses") return g(x, y, s, rot, `<circle cx="-34" cy="0" r="28" fill="#DDEBFF" fill-opacity="0.7" stroke="#8A5A34" stroke-width="7"/><circle cx="34" cy="0" r="28" fill="#DDEBFF" fill-opacity="0.7" stroke="#8A5A34" stroke-width="7"/><path d="M-6 -4 Q0 -10 6 -4" fill="none" stroke="#8A5A34" stroke-width="6"/><path d="M-62 -4 L-92 -16 M62 -4 L92 -16" stroke="#8A5A34" stroke-width="6" stroke-linecap="round"/><path d="M-44 -12 L-30 -18 M24 -12 L38 -18" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`);
    if (kind === "treat") return g(x, y, s, rot, `<path d="M-20 -8 Q-28 -16 -20 -22 Q-12 -24 -10 -14 L10 -14 Q12 -24 20 -22 Q28 -16 20 -8 Q28 0 20 8 Q12 10 10 2 L-10 2 Q-12 10 -20 8 Q-28 0 -20 -8 Z" fill="#E8C08A" stroke="${L}" stroke-width="4"/>`);
    return "";
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== 시즌 1 17화 The Rival with Golden Hair (2026-11-23): 왕립 마법학교 정문·금박 책·전생 원고. 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join(""); };
  // 정문: 하늘(hour 0 아침 → 1 노을) + 탑 둘 + 아치 문 + 보라 별 깃발 + 돌바닥(y 1150~)
  W.academyGate = (t, o = {}) => {
    const h = o.hour || 0, id = o.id || "ag";
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#8EC5E8", "#F0956A", h)}"/><stop offset="1" stop-color="${mix("#E8F4FF", "#FFD2A0", h)}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id}S)"/>`;
    s += W.glow(o.sunX === undefined ? 860 : o.sunX, 380 + h * 200, 200, mix("#FFF6D8", "#FFB46A", h), 0.8);
    const stone = mix("#C9C2D6", "#B89A9A", h * 0.6), dk = mix("#8A84A0", "#7A5A6A", h * 0.6);
    [[120, 260], [960, 260]].forEach(([x, y]) => { s += `<rect x="${x - 90}" y="${y}" width="180" height="${1150 - y}" fill="${stone}" stroke="${L}" stroke-width="7"/><path d="M${x - 110} ${y} L${x} ${y - 170} L${x + 110} ${y} Z" fill="#6A4AA8" stroke="${L}" stroke-width="7"/>` +
      `<rect x="${x - 26}" y="${y + 90}" width="52" height="80" rx="26" fill="#3A3058" stroke="${L}" stroke-width="5"/><path d="M${x} ${y - 170} V${y - 240}" stroke="${L}" stroke-width="5"/><path d="M${x} ${y - 240} L${x + 60} ${y - 222} L${x} ${y - 204} Z" fill="#FFD166" stroke="${L}" stroke-width="4"/>`; });
    s += `<rect x="210" y="520" width="660" height="630" fill="${stone}" stroke="${L}" stroke-width="7"/>`;
    for (let y = 580; y < 1150; y += 70) s += `<path d="M210 ${y} H870" stroke="${dk}" stroke-width="3" opacity="0.6"/>`;
    s += `<path d="M380 1150 V760 Q540 600 700 760 V1150 Z" fill="#3A2A20" stroke="${L}" stroke-width="8"/><path d="M400 1150 V770 Q540 630 680 770 V1150" fill="none" stroke="#FFD166" stroke-width="5" opacity="0.6"/>`;
    s += `<path d="M540 1150 V700" stroke="#2A1E16" stroke-width="6"/>`;
    [300, 780].forEach((x) => { s += `<path d="M${x - 50} 560 H${x + 50} V760 L${x} 730 L${x - 50} 760 Z" fill="#6A4AA8" stroke="${L}" stroke-width="5"/><path d="M${x} 610 L${x + 9} 632 L${x + 32} 634 L${x + 14} 648 L${x + 20} 670 L${x} 658 L${x - 20} 670 L${x - 14} 648 L${x - 32} 634 L${x - 9} 632 Z" fill="#FFD166"/>`; });
    s += `<rect x="0" y="1150" width="1080" height="770" fill="${mix("#B8AFC2", "#9A8088", h * 0.6)}"/>`;
    for (let y = 1200; y < 1920; y += 80) s += `<path d="M0 ${y} H1080" stroke="${dk}" stroke-width="3" opacity="0.5"/>`;
    for (let i = 0; i < 12; i++) s += `<path d="M${(i * 97) % 1080} ${1150 + (i * 53) % 700} v60" stroke="${dk}" stroke-width="3" opacity="0.4"/>`;
    return s;
  };
  // 마법진(원 + 별 + 룬 점). 책·원고에 같은 그림을 써서 '같은 이론'임을 보인다
  W.theoryCircle = (x, y, r, color = "#7B5CD6") => {
    let p = ""; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; p += `${i ? "L" : "M"}${(x + Math.cos(a) * r * 0.8).toFixed(1)} ${(y + Math.sin(a) * r * 0.8).toFixed(1)} `; }
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${r / 14}"/><circle cx="${x}" cy="${y}" r="${r * 0.86}" fill="none" stroke="${color}" stroke-width="${r / 30}"/><path d="${p}Z" fill="none" stroke="${color}" stroke-width="${r / 20}"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${(x + Math.cos(i * Math.PI / 3) * r * 0.93).toFixed(1)}" cy="${(y + Math.sin(i * Math.PI / 3) * r * 0.93).toFixed(1)}" r="${r / 16}" fill="${color}"/>`).join("");
  };
  // 금박 책(펼침): (x,y) = 책 아래 가운데. 왼쪽 쪽 'CH.1' + 글줄, 오른쪽 쪽 마법진
  W.goldBook = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-230 0 Q-115 -26 0 0 Q115 -26 230 0 L230 -260 Q115 -286 0 -260 Q-115 -286 -230 -260 Z" fill="#B8862A" stroke="${L}" stroke-width="7"/>` +
    `<path d="M-214 -12 Q-108 -34 0 -12 L0 -252 Q-108 -274 -214 -252 Z M214 -12 Q108 -34 0 -12 L0 -252 Q108 -274 214 -252 Z" fill="#FFF3DC" stroke="${L}" stroke-width="4"/>` +
    `<text x="-108" y="-212" font-family="Pretendard" font-weight="800" font-size="30" fill="#5A3A8A" text-anchor="middle">CH.1</text>` +
    [0, 1, 2, 3, 4].map((i) => `<rect x="-190" y="${-180 + i * 30}" width="${160 - (i % 2) * 30}" height="8" rx="4" fill="#9A8AAA"/>`).join("") + W.theoryCircle(108, -136, 70) + `</g>`;
  // 전생 원고(누런 종이 + 손글씨 줄 + 같은 마법진). (x,y) = 종이 가운데
  W.pastManuscript = (x, y, s = 1, k = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-220 -280 L220 -270 L210 280 L-214 270 Z" fill="#E8D2A0" stroke="#5A3A20" stroke-width="7"/>` +
    `<text x="-120" y="-220" font-family="Pretendard" font-weight="800" font-size="36" fill="#5A3A20" text-anchor="middle">CH.1</text>` +
    [0, 1, 2, 3].map((i) => `<path d="M-180 ${-160 + i * 34} q40 -10 80 0 t80 0 t80 0" fill="none" stroke="#6A4A2A" stroke-width="5" opacity="${Math.max(0, Math.min(1, k * 4 - i)).toFixed(2)}"/>`).join("") +
    W.theoryCircle(0, 120, 110, "#6A4A2A") + `</g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Wuxia Tales No.8 'Rain Without Getting Wet' (2026-11-24): 기름종이 우산·우산 아래 빗줄기 가림. 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  // 기름종이 우산(위에서 비스듬히 본 모양). (x,y) = 손잡이 아래 끝, s, tilt(도). 폭 약 520·s
  W.paperUmbrella = (x, y, s = 1, tilt = 0, color = "#C9583A") => {
    let ribs = ""; for (let i = -4; i <= 4; i++) ribs += `<path d="M0 -460 L${i * 64} -330" stroke="#8A3A22" stroke-width="4"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})"><path d="M0 0 V-460" stroke="#6A4A2A" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M-260 -330 Q-200 -440 0 -470 Q200 -440 260 -330 Q195 -350 130 -334 Q65 -352 0 -334 Q-65 -352 -130 -334 Q-195 -350 -260 -330 Z" fill="${color}" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>` +
      ribs + `<path d="M-180 -400 Q0 -450 180 -400" fill="none" stroke="#F2B88A" stroke-width="8" opacity="0.6"/><circle cx="0" cy="-470" r="10" fill="#6A4A2A" stroke="${L}" stroke-width="4"/>` +
      [-195, -65, 65, 195].map((u) => `<circle cx="${u}" cy="-336" r="4" fill="#B8D8FF"/>`).join("") + `</g>`;
  };
  // 빗줄기(쏟아짐). 우산 아래 가림 영역(dry: [x0, x1, yTop])에는 그리지 않는다
  W.rainShield = (t, k = 1, dry = null) => {
    let s = "";
    for (let i = 0; i < 110; i++) {
      const x = (i * 97 + Math.sin(i) * 30) % 1080, ph = (t * 1.6 + i * 0.137) % 1, y = -60 + ph * 2000;
      if (dry && x > dry[0] && x < dry[1] && y > dry[2] && y < 1150) continue;
      s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l-10 46" stroke="#CFE2FF" stroke-width="4" stroke-linecap="round" opacity="${(0.55 * k).toFixed(2)}"/>`;
    }
    return `<rect width="1080" height="1920" fill="#33405E" opacity="${(0.3 * k).toFixed(2)}"/>` + s;
  };
  // 땅에 튀는 빗방울 고리
  W.splashes = (t, n = 10, y0 = 1160, y1 = 1600) => { let s = ""; for (let i = 0; i < n; i++) { const ph = (t * 1.4 + i * 0.29) % 1, x = (i * 211) % 1080, y = y0 + (i * 131) % (y1 - y0); s += `<ellipse cx="${x}" cy="${y}" rx="${(8 + 30 * ph).toFixed(1)}" ry="${(3 + 9 * ph).toFixed(1)}" fill="none" stroke="#CFE2FF" stroke-width="3" opacity="${(0.7 * (1 - ph)).toFixed(2)}"/>`; } return s; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.18 'Entrance Exam: Light a Candle' (2026-11-24): 시험용 초(받침·녹음·불꽃)·거대한 불길. 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  // 시험용 초: (x,y) = 받침 바닥 가운데. o.flame 0~1(불꽃 크기), o.melt 0~1(녹은 정도: 키가 줄고 촛농 웅덩이), o.steady 1이면 흔들림 거의 없음
  W.examCandle = (x, y, s = 1, t = 0, o = {}) => {
    const fl = o.flame || 0, m = W.clamp(o.melt || 0), st = o.steady ? 0.15 : 1;
    const h = 150 * (1 - 0.88 * m), wob = 1 + st * (0.07 * Math.sin(t * 13 + x) + 0.04 * Math.sin(t * 7.3 + x));
    let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
    if (m > 0) g += `<path d="M${-34 - 50 * m} 0 Q${-30 - 40 * m} ${-14 - 6 * m} 0 ${-16 - 6 * m} Q${30 + 40 * m} ${-14 - 6 * m} ${34 + 50 * m} 0 Z" fill="#F1E6D0" stroke="${L}" stroke-width="5"/>`;
    g += `<ellipse cx="0" cy="-6" rx="46" ry="12" fill="#C9973A" stroke="${L}" stroke-width="5"/><rect x="-24" y="-24" width="48" height="18" rx="5" fill="#E0B04A" stroke="${L}" stroke-width="5"/>`;
    g += `<path d="M-20 -24 V${-24 - h} Q0 ${-30 - h} 20 ${-24 - h} V-24 Z" fill="#F7EEDC" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
    if (m > 0.05) g += `<path d="M-20 ${-24 - h + 8} q-6 ${20 + 30 * m} 2 ${30 + 40 * m} M14 ${-24 - h + 6} q8 ${16 + 20 * m} 2 ${26 + 30 * m}" fill="none" stroke="#E8DCC4" stroke-width="8" stroke-linecap="round"/>`;
    g += `<rect x="-11" y="${-24 - h + 4}" width="8" height="${h - 12}" rx="4" fill="#FFFFFF" opacity="0.5"/>`;
    g += `<path d="M0 ${-26 - h} v-16" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`;
    if (fl > 0) {
      const f = fl * wob, b = -40 - h;
      g += `<ellipse cx="0" cy="${b - 30 * f}" rx="${60 * fl}" ry="${80 * fl}" fill="#FFD166" opacity="0.35" filter="url(#blur40)"/>` +
        `<path d="M0 ${b + 6} Q${-16 * fl} ${b - 20 * f} 0 ${b - 62 * f} Q${16 * fl} ${b - 20 * f} 0 ${b + 6} Z" fill="#FFB347" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M0 ${b} Q${-8 * fl} ${b - 14 * f} 0 ${b - 36 * f} Q${8 * fl} ${b - 14 * f} 0 ${b} Z" fill="#FFF3C4"/>`;
    }
    return g + `</g>`;
  };
  // 거대한 불길: (x,y) = 불길 바닥 가운데, w 폭, hgt 높이, k 0~1(세기)
  W.blaze = (x, y, w, hgt, t = 0, k = 1) => {
    if (k <= 0) return "";
    let s = W.glow(x, y - hgt * 0.45 * k, w * 0.75, "#FF9A3C", 0.55 * k);
    const n = 7;
    [["#E8553A", 1], ["#FFB347", 0.72], ["#FFE9A8", 0.42]].forEach(([c, sc]) => {
      let d = `M${x - w / 2 * sc} ${y}`;
      for (let i = 0; i < n; i++) {
        const xa = x - w / 2 * sc + (w * sc) * (i + 0.5) / n, xb = x - w / 2 * sc + (w * sc) * (i + 1) / n;
        const tip = hgt * k * sc * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7 + t * 9 + sc * 3))) * (i === 3 ? 1.15 : 1);
        d += ` Q${(xa - w * sc / n * 0.3).toFixed(1)} ${(y - tip * 0.6).toFixed(1)} ${(xa + 6 * Math.sin(t * 11 + i)).toFixed(1)} ${(y - tip).toFixed(1)} Q${(xa + w * sc / n * 0.1).toFixed(1)} ${(y - tip * 0.45).toFixed(1)} ${xb.toFixed(1)} ${y}`;
      }
      s += `<path d="${d} Z" fill="${c}" stroke="${sc === 1 ? L : "none"}" stroke-width="6" stroke-linejoin="round" opacity="${sc === 1 ? 0.95 : 1}"/>`;
    });
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== Tiny Fables No.9 'The Borrowed Carrot' (2026-11-25): 당근·당근밭·물뿌리개·튀는 흙. 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  const greens = (sc) => `<path d="M0 0 C-30 -40 -50 -70 -44 -96 C-26 -80 -12 -50 0 0 Z M0 0 C-6 -50 -2 -90 12 -112 C22 -86 14 -46 0 0 Z M0 0 C20 -36 44 -60 58 -78 C60 -50 34 -24 0 0 Z" fill="#6FB24E" stroke="${L}" stroke-width="${5 / sc}" stroke-linejoin="round"/>`;
  // 당근: (x,y) = 잎이 붙은 꼭지, rot(도, 0 이면 뿌리가 아래), k 0~1 = 남은 길이(0 이면 꼭지·잎만), bite 1이면 끝이 베어 문 모양
  W.carrot = (x, y, s = 1, rot = 0, k = 1) => {
    const len = 230 * W.clamp(k);
    let g = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` + greens(s);
    if (len > 6) {
      const w = 34 * Math.min(1, 0.5 + len / 230);
      const tip = k > 0.97 ? `Q${-w * 0.6} ${len * 0.85} 0 ${len} Q${w * 0.6} ${len * 0.85}` : `L${-w * 0.7} ${len} Q0 ${len - 18} ${w * 0.7} ${len} L`;
      g += `<path d="M${-w} 4 Q${-w * 1.05} ${len * 0.45} ${-w * 0.7} ${len * 0.75} ${tip} ${w * 0.7} ${len * 0.75} Q${w * 1.05} ${len * 0.45} ${w} 4 Q0 -8 ${-w} 4 Z" fill="#F08A2E" stroke="${L}" stroke-width="${6 / s}" stroke-linejoin="round"/>`;
      for (let i = 1; i < 4; i++) if (len > i * 55) g += `<path d="M${-w * 0.7} ${i * 55} q10 4 18 0 M${w * 0.2} ${i * 55 + 22} q10 4 16 0" stroke="#B85E1A" stroke-width="${4 / s}" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${-w * 0.5} 20 Q${-w * 0.55} ${len * 0.4} ${-w * 0.25} ${len * 0.7}" stroke="#FFC27A" stroke-width="${8 / s}" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    } else g += `<ellipse cx="0" cy="6" rx="26" ry="12" fill="#F08A2E" stroke="${L}" stroke-width="${6 / s}"/>`;
    return g + `</g>`;
  };
  // 당근밭: 흙 이랑 rows 줄, x0~x1, 맨 앞 이랑 y. k 0~1 자라남(잎 크기·당근 머리 보임)
  W.carrotPatch = (x0, x1, y, rows = 3, k = 1, t = 0, gap = 70) => {
    let s = "";
    for (let r = rows - 1; r >= 0; r--) {
      const yy = y - r * gap, sc = 1 - r * 0.15, w = x1 - x0;
      s += `<path d="M${x0 + r * 30} ${yy} Q${x0 + w / 2} ${yy - 34 * sc} ${x1 - r * 30} ${yy} Q${x0 + w / 2} ${yy + 22 * sc} ${x0 + r * 30} ${yy} Z" fill="#7A5434" stroke="${L}" stroke-width="5"/>`;
      const n = Math.round(w / (110 * sc));
      for (let i = 0; i < n; i++) {
        const cx = x0 + r * 30 + (w - r * 60) * (i + 0.5) / n, sw = Math.sin(t * 1.8 + i + r) * 4;
        if (k <= 0) continue;
        s += `<g transform="translate(${cx.toFixed(1)} ${(yy - 14 * sc).toFixed(1)}) scale(${(sc * 0.9 * W.easeOut(k)).toFixed(3)}) rotate(${sw.toFixed(1)})">${greens(1)}<path d="M-30 6 Q0 -14 30 6 Q0 22 -30 6 Z" fill="#F08A2E" stroke="${L}" stroke-width="5"/></g>`;
      }
    }
    return s;
  };
  // 물뿌리개: (x,y) = 손잡이 아래, tilt(도), pour 0~1 물줄기, t
  W.wateringCan = (x, y, s = 1, tilt = 0, pour = 0, t = 0) => {
    let g = `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">` +
      `<path d="M-60 -10 L-50 -100 L50 -100 L60 -10 Z" fill="#6FA8C9" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>` +
      `<path d="M50 -80 L130 -130 L140 -118 L60 -50 Z" fill="#6FA8C9" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="138" cy="-126" rx="14" ry="20" transform="rotate(-30 138 -126)" fill="#9CC6DE" stroke="${L}" stroke-width="5"/>` +
      `<path d="M-40 -100 Q0 -160 40 -100" fill="none" stroke="${L}" stroke-width="10"/><rect x="-36" y="-80" width="16" height="50" rx="8" fill="#FFFFFF" opacity="0.4"/>`;
    if (pour > 0) for (let i = 0; i < 7; i++) { const ph = (t * 2.2 + i / 7) % 1; g += `<circle cx="${(150 + ph * 60 + (i % 3) * 8).toFixed(1)}" cy="${(-120 + ph * ph * 260).toFixed(1)}" r="${(7 * pour).toFixed(1)}" fill="#8FD3FF" stroke="${L}" stroke-width="2" opacity="${(1 - ph * 0.6).toFixed(2)}"/>`; }
    return g + `</g>`;
  };
  // 튀는 흙덩이: (x,y) 파는 자리, k 세기, t
  W.dirtFly = (t, x, y, k = 1, n = 8) => {
    if (k <= 0) return "";
    let s = "";
    for (let i = 0; i < n; i++) { const ph = (t * 1.8 + i / n) % 1, dir = i % 2 ? 1 : -1; s += `<circle cx="${(x + dir * (40 + ph * (120 + i * 14))).toFixed(1)}" cy="${(y - 220 * ph + 300 * ph * ph).toFixed(1)}" r="${(8 + (i % 3) * 4).toFixed(1)}" fill="#7A5434" stroke="${L}" stroke-width="3" opacity="${(k * (1 - ph * 0.5)).toFixed(2)}"/>`; }
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.19 'Duel in the Courtyard' (2026-11-25): 불덩이·방패 마법진·구경꾼 실루엣. 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  // 불덩이: (x,y) 가운데, r 반지름, dir 1이면 오른쪽으로 날아감(꼬리는 왼쪽), t
  W.fireball = (x, y, r = 40, t = 0, dir = 1) => {
    const w = 1 + 0.08 * Math.sin(t * 20 + x * 0.05);
    const tail = (c, k) => `<path d="M${x + dir * r * 0.6} ${y - r * k} Q${x - dir * r * 2.2 * w} ${y - r * 0.9 * k} ${x - dir * r * 3.4 * w} ${y} Q${x - dir * r * 2.2 * w} ${y + r * 0.9 * k} ${x + dir * r * 0.6} ${y + r * k} Z" fill="${c}"/>`;
    return W.glow(x, y, r * 2.6, "#FF9A3C", 0.6) + tail("#E8553A", 1) + tail("#FFB347", 0.7) +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFB347" stroke="${L}" stroke-width="6"/><circle cx="${x + dir * r * 0.15}" cy="${y - r * 0.1}" r="${r * 0.6}" fill="#FFE9A8"/>`;
  };
  // 방패 마법진(옆에서 본 세로 타원): (x,y) 가운데, r, k 0~1 세기, hit 0~1 맞은 번쩍임
  W.shieldRune = (x, y, r, t = 0, k = 1, hit = 0) => k <= 0 ? "" :
    W.glow(x, y, r * 1.4, "#B9A9F5", 0.5 * k + 0.4 * hit) + W.magicCircle(x, y, r, t * 40, k, 0.35, "#B9A9F5") +
    `<ellipse cx="${x}" cy="${y}" rx="${r * 0.35}" ry="${r}" fill="#B9A9F5" opacity="${(0.18 * k + 0.35 * hit).toFixed(3)}" stroke="#FFFFFF" stroke-width="4"/>`;
  // 구경꾼 줄(뒷모습 작은 실루엣): y 바닥, n 명
  W.crowdRow = (y, n = 7, t = 0, x0 = 40, x1 = 1040, s = 0.7) => {
    let out = ""; const cols = ["#6B7FA6", "#8A6A9A", "#5E8A6A", "#A07850", "#7A6AA8"], hair = ["#5A3D2B", "#22223B", "#C9A27E", "#7A3B2B"];
    for (let i = 0; i < n; i++) out += W.villagerBack(x0 + (x1 - x0) * i / (n - 1), y + (i % 2) * 14, s, cols[i % 5], hair[i % 4], 0.3 * Math.max(0, Math.sin(t * 6 + i)), t);
    return out;
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== Cozy Critters No.9 'The Thunder Night' (2026-11-26): 밤 거실(창밖 비·번개, 어두운 틴트, 스탠드 불빛)·이불 더미. 순수 함수.
(function (root) {
  const W = root.W, L = "#22223B";
  // cozyRoom 위에 덧그리는 밤: 창(windowX, cozyRoom 과 같은 위치) 안 밤하늘·빗줄기·번개, 방 전체 남색 틴트, 스탠드 불빛. flash 0~1 번개 번쩍임
  W.cozyNight = (t, o = {}) => {
    const wx = o.windowX === undefined ? 90 : o.windowX, f = W.clamp(o.flash || 0), id = o.id || "cn";
    let s = `<defs><clipPath id="${id}W"><rect x="${wx}" y="330" width="320" height="400" rx="14"/></clipPath><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141A3A"/><stop offset="1" stop-color="#2A3366"/></linearGradient></defs>`;
    s += `<g clip-path="url(#${id}W)"><rect x="${wx}" y="330" width="320" height="400" fill="url(#${id}S)"/>`;
    for (let i = 0; i < 26; i++) { const x = wx + (i * 53) % 340, y = 330 + ((i * 97 + t * 900) % 440); s += `<path d="M${x} ${y} l-10 34" stroke="#9FB6E8" stroke-width="3" opacity="0.7"/>`; }
    if (f > 0.05) s += `<rect x="${wx}" y="330" width="320" height="400" fill="#E6ECFF" opacity="${(0.7 * f).toFixed(2)}"/><path d="M${wx + 200} 330 l-40 110 l46 -6 l-56 150 l100 -180 l-46 6 l40 -80 Z" fill="#FFF8DC" stroke="${L}" stroke-width="4" opacity="${f.toFixed(2)}"/>`;
    s += `<path d="M${wx + 160} 330 V730 M${wx} 530 H${wx + 320}" stroke="#7A5434" stroke-width="12"/></g>`;
    s += `<rect width="1080" height="1920" fill="#141A3A" opacity="${(0.55 * (1 - 0.7 * f)).toFixed(3)}"/>`;
    if (o.lampX !== undefined) s += W.glow(o.lampX, o.lampY || 1000, 380, "#FFC46A", 0.55) + `<g transform="translate(${o.lampX} ${(o.lampY || 1000) + 150})"><rect x="-8" y="-140" width="16" height="140" fill="#7A5434"/><path d="M-60 -140 L60 -140 L40 -220 L-40 -220 Z" fill="#FFE2A8" stroke="${L}" stroke-width="5"/><ellipse cx="0" cy="0" rx="50" ry="12" fill="#7A5434"/></g>`;
    if (f > 0) s += `<rect width="1080" height="1920" fill="#E6ECFF" opacity="${(0.28 * f).toFixed(3)}"/>`;
    return s;
  };
  // 이불 더미(속에 누가 숨음): (x,y) 바닥 가운데, w 폭, shake 0~1 떨림, t, peek 0~1 이불 끝에서 눈 두 개
  W.blanketLump = (x, y, w = 360, shake = 0, t = 0, peek = 0) => {
    const dx = Math.sin(t * 40) * 6 * shake, h = w * 0.42;
    let s = `<g transform="translate(${(x + dx).toFixed(1)} ${y})"><ellipse cx="0" cy="6" rx="${w * 0.55}" ry="${w * 0.08}" fill="#000" opacity="0.18"/>`;
    s += `<path d="M${-w / 2} 0 Q${-w / 2} ${-h} 0 ${-h * 1.05} Q${w / 2} ${-h} ${w / 2} 0 Z" fill="#6B8FD6" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>`;
    for (let i = -2; i <= 2; i++) s += `<path d="M${i * w * 0.18} ${-h * 0.95 + Math.abs(i) * h * 0.18} Q${i * w * 0.2 + 10} ${-h * 0.5} ${i * w * 0.22} 0" fill="none" stroke="#557ACB" stroke-width="5" opacity="0.7"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${(-w * 0.35 + i * w * 0.14).toFixed(1)}" cy="${(-h * (0.35 + 0.25 * Math.sin(i * 1.3)) ).toFixed(1)}" r="${w * 0.025}" fill="#FFF3C4" opacity="0.8"/>`;
    if (peek > 0) s += `<ellipse cx="${w * 0.36}" cy="${-h * 0.2}" rx="${w * 0.12}" ry="${w * 0.07 * peek}" fill="#1E1A33"/>` + [-1, 1].map((k) => `<circle cx="${w * 0.36 + k * w * 0.045}" cy="${-h * 0.2}" r="${w * 0.022 * peek}" fill="#FFFFFF"/>`).join("");
    if (shake > 0.3) s += [-1, 1].map((k) => `<path d="M${k * (w / 2 + 20)} ${-h * 0.6} q${k * 14} 10 0 20 q${k * -14} 10 0 20" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="0.8"/>`).join("");
    return s + `</g>`;
  };
  // 떨림 선(캐릭터 옆 '덜덜' 표시): (x,y) 중심, h 높이, k 세기
  W.shiverLines = (x, y, h = 160, k = 1) => k <= 0 ? "" : [-1, 1].map((s) => `<path d="M${x + s * 0} ${y - h / 2} q${s * 16} ${h / 8} 0 ${h / 4} q${s * -16} ${h / 8} 0 ${h / 4} q${s * 16} ${h / 8} 0 ${h / 4} q${s * -16} ${h / 8} 0 ${h / 4}" transform="translate(${s * 0} 0)" fill="none" stroke="#FFFFFF" stroke-width="6" opacity="${k.toFixed(2)}"/>`).join("");
})(typeof window !== "undefined" ? window : globalThis);
// ===== Wuxia Tales No.9 The Challenger (2026-11-27): 대나무 빗자루·이끼 낀 돌·날아가는 삿갓. 전부 순수 함수. =====
(function (root) {
  const W = root.W, P = W.P, C = { line: "#22223B", bamboo: "#C9A65A", bambooDk: "#8C6E34", straw: "#D9B86A", strawDk: "#A8843E", moss: "#6E9A4E", mossHi: "#9CC46E" };
  // 대나무 빗자루: (x1,y1)=손잡이 끝, (x2,y2)=빗자루 머리(바닥 쪽), s=두께 배율
  W.broom = (x1, y1, x2, y2, s = 1) => {
    const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI - 90;
    const L = Math.hypot(x2 - x1, y2 - y1);
    return `<g transform="translate(${x1} ${y1}) rotate(${a.toFixed(1)}) scale(${s})">` +
      `<rect x="-7" y="0" width="14" height="${(L / s).toFixed(1)}" rx="6" fill="${C.bamboo}" stroke="${C.line}" stroke-width="4"/>` +
      [0.25, 0.5, 0.75].map((k) => `<line x1="-7" y1="${(k * L / s).toFixed(1)}" x2="7" y2="${(k * L / s).toFixed(1)}" stroke="${C.bambooDk}" stroke-width="3"/>`).join("") +
      `<g transform="translate(0 ${(L / s).toFixed(1)})"><path d="M-14 -10 L14 -10 L46 70 Q0 84 -46 70 Z" fill="${C.straw}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M-6 -4 L-24 72 M6 -4 L22 72 M0 -4 V76" stroke="${C.strawDk}" stroke-width="3"/><rect x="-16" y="-16" width="32" height="12" rx="4" fill="#C9583A" stroke="${C.line}" stroke-width="3"/></g></g>`;
  };
  // 이끼 낀 돌 얼룩(미끄러운 자리): (x,y) 가운데, w 폭, shine(0~1 반짝임)
  W.mossPatch = (x, y, w = 140, shine = 0) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${w / 7}" fill="${C.moss}" stroke="${C.line}" stroke-width="4"/>` +
    `<ellipse cx="${x - w * 0.12}" cy="${y - w * 0.03}" rx="${w * 0.28}" ry="${w * 0.06}" fill="${C.mossHi}"/>` +
    (shine > 0 ? `<path d="M${x + w * 0.2} ${y - 18} l6 -16 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 Z" fill="#FFFFFF" opacity="${shine.toFixed(2)}"/>` : "");
  // 날아가는 삿갓(떠돌이 검객 W.wanderer 와 같은 모양): (x,y), s, rot
  W.flyingHat = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-120 0 Q0 -110 120 0 Q0 16 -120 0 Z" fill="${C.straw}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M-80 -14 Q0 -70 80 -14 M-40 -2 L-14 -80 M40 -2 L14 -80" stroke="${C.strawDk}" stroke-width="3" fill="none"/><circle cx="0" cy="-86" r="7" fill="${C.strawDk}"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Cozy Critters No.10 'Birthday Cake Mission' (2026-12-03) 추가: 밀가루 봉지·밀가루 구름·밀가루 가루·달걀·크림 그릇·크림 덩이·생일 케이크 =====
(function (root) {
  const W = root.W, L = "#22223B";
  const R = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // 밀가루 봉지(종이 자루, 'FLOUR' 글자): (x,y)=바닥 가운데, tip(0 세움 ~ 1 옆으로 쓰러짐)
  W.flourBag = (x, y, s = 1, tip = 0) => `<g transform="translate(${x} ${y}) rotate(${(-80 * tip).toFixed(1)}) scale(${s})"><path d="M-70 0 L-62 -190 Q-40 -214 0 -206 Q40 -214 62 -190 L70 0 Z" fill="#F4E6CC" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M-62 -190 Q-30 -170 0 -186 Q30 -170 62 -190" fill="none" stroke="${L}" stroke-width="5"/><rect x="-48" y="-130" width="96" height="56" rx="10" fill="#F2A43A" stroke="${L}" stroke-width="4"/>` +
    `<text x="0" y="-92" text-anchor="middle" font-family="Pretendard, sans-serif" font-weight="800" font-size="26" fill="#FFF8F0">FLOUR</text></g>`;
  // 밀가루 구름: k 0→1 동안 부풀며 옅어지는 흰 덩이들(같은 seed 면 같은 모양)
  W.flourCloud = (x, y, k, s = 1, seed = 7) => { if (k <= 0 || k >= 1) return ""; const r = R(seed); let g = "";
    for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = (40 + r() * 110) * (0.4 + k), rr = (50 + r() * 50) * (0.5 + k * 0.9);
      g += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d * 0.7 - k * 60).toFixed(1)}" r="${rr.toFixed(1)}" fill="#FFFFFF"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${(0.95 * (1 - k * k)).toFixed(2)}">${g}</g>`; };
  // 밀가루 가루(흰 점 얼룩): 가운데 (x,y), 반지름 w×h, k 불투명도
  W.flourDust = (x, y, w, h, k = 1, seed = 11) => { if (k <= 0) return ""; const r = R(seed); let g = "";
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); g += `<circle cx="${(x + Math.cos(a) * d * w).toFixed(1)}" cy="${(y + Math.sin(a) * d * h).toFixed(1)}" r="${(4 + r() * 9).toFixed(1)}" fill="#FFFFFF"/>`; }
    return `<g opacity="${(0.85 * k).toFixed(2)}">${g}</g>`; };
  // 달걀: state 0 온전, 1 깨져 바닥에 철퍼덕(흰자 + 노른자 + 껍질 조각)
  W.egg = (x, y, s = 1, state = 0, rot = 0) => state < 1 ? `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="-34" rx="26" ry="34" fill="#FFF3E0" stroke="${L}" stroke-width="5"/><ellipse cx="-8" cy="-46" rx="7" ry="10" fill="#FFFFFF" opacity="0.8"/></g>` :
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 0 Q-70 -18 -40 -22 Q-20 -36 6 -24 Q40 -34 58 -14 Q74 2 40 6 Q0 14 -40 8 Z" fill="#FFFFFF" stroke="${L}" stroke-width="4"/><ellipse cx="-2" cy="-10" rx="20" ry="14" fill="#F7B733" stroke="${L}" stroke-width="4"/>` +
    `<path d="M48 -30 l16 -10 l6 18 Z M-58 -26 l-14 -14 l20 -2 Z" fill="#FFF3E0" stroke="${L}" stroke-width="4" stroke-linejoin="round"/></g>`;
  // 크림 그릇(분홍 크림): fill 0~1
  W.creamBowl = (x, y, s = 1, fill = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 -70 Q-110 10 0 14 Q110 10 110 -70 Z" fill="#8FC3E8" stroke="${L}" stroke-width="6"/>` +
    (fill > 0 ? `<path d="M${(-100 * fill).toFixed(1)} -70 Q${(-60 * fill).toFixed(1)} ${(-70 - 40 * fill).toFixed(1)} 0 ${(-70 - 52 * fill).toFixed(1)} Q${(60 * fill).toFixed(1)} ${(-70 - 40 * fill).toFixed(1)} ${(100 * fill).toFixed(1)} -70 Z" fill="#FFC8D6" stroke="${L}" stroke-width="5"/>` : "") +
    `<ellipse cx="0" cy="-70" rx="110" ry="20" fill="none" stroke="${L}" stroke-width="6"/></g>`;
  // 크림 덩이(캐릭터 위에 얹는 분홍 크림)
  W.creamBlob = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-36 6 Q-44 -14 -22 -18 Q-18 -38 2 -34 Q22 -42 28 -20 Q48 -16 38 6 Q0 16 -36 6 Z" fill="#FFC8D6" stroke="${L}" stroke-width="4"/><path d="M-10 -22 q8 -6 14 0" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  // 생일 케이크(접시 + 분홍 2단): (x,y)=접시 바닥 가운데. o.mess(0 반듯 ~ 1 윗단 기울고 크림 흘러내림·스프링클 흩어짐), o.prints(윗단 옆면에 찍힌 동물 발자국 0~6),
  // o.heart(0~1 윗단 옆면 발자국을 두르는 하얀 아이싱 하트가 그려짐), o.candle(0~1 초가 꽂힘), o.flame(0~1 불꽃), o.t(불꽃 흔들림)
  W.birthdayCake = (x, y, s = 1, o = {}) => { const m = o.mess || 0, t = o.t || 0, r = R(31);
    let g = `<ellipse cx="0" cy="-6" rx="230" ry="34" fill="#FFFFFF" stroke="${L}" stroke-width="6"/>`;
    g += `<path d="M-180 -20 L-180 -140 Q0 -170 180 -140 L180 -20 Q0 6 -180 -20 Z" fill="#F7A8B8" stroke="${L}" stroke-width="6"/>` +
      `<path d="M-180 -140 Q-150 -110 -120 -136 Q-90 -108 -60 -138 Q-30 -110 0 -140 Q30 -110 60 -138 Q90 -108 120 -136 Q150 -110 180 -140" fill="#FFF0F4" stroke="${L}" stroke-width="5"/>`;
    const tx = 30 * m, rot = -9 * m;
    let top = `<path d="M-120 -140 L-120 -240 Q0 -264 120 -240 L120 -140 Q0 -120 -120 -140 Z" fill="#FFC8D6" stroke="${L}" stroke-width="6"/>` +
      `<ellipse cx="0" cy="-246" rx="122" ry="22" fill="#FFF0F4" stroke="${L}" stroke-width="5"/>`;
    if (m > 0) top += [-100, 100].map((dx, i) => `<path d="M${dx - 18} -232 Q${dx} ${-232 + (60 + i * 25) * m} ${dx + 18} -232 Z" fill="#FFF0F4" stroke="${L}" stroke-width="4"/>`).join("");
    const pc = Math.min(6, Math.floor(o.prints || 0)), pp = [[-48, -206], [-6, -184], [36, -210], [62, -176], [-70, -176], [10, -222]];
    for (let i = 0; i < pc; i++) { const [px, py] = pp[i]; top += `<g transform="translate(${px} ${py}) scale(0.9)" fill="#B07A4A" opacity="0.9"><ellipse cx="0" cy="6" rx="12" ry="10"/><circle cx="-12" cy="-9" r="5"/><circle cx="0" cy="-13" r="5"/><circle cx="12" cy="-9" r="5"/></g>`; }
    const hk = Math.max(0, Math.min(1, o.heart || 0));
    if (hk > 0) { const hp = "M0 -150 C-60 -166 -112 -196 -98 -222 C-84 -244 -26 -238 0 -216 C26 -238 84 -244 98 -222 C112 -196 60 -166 0 -150 Z", da = `stroke-dasharray="${(600 * hk).toFixed(0)} 700"`;
      top += `<path d="${hp}" fill="none" stroke="${L}" stroke-width="14" stroke-linecap="round" ${da}/><path d="${hp}" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" ${da}/>`; }
    const ck = Math.max(0, Math.min(1, o.candle || 0));
    if (ck > 0) { const cy = -250 - 80 * ck; top += `<rect x="-10" y="${cy}" width="20" height="80" rx="6" fill="#8FD3FF" stroke="${L}" stroke-width="4"/><path d="M-10 ${cy + 20} l20 -10 M-10 ${cy + 44} l20 -10" stroke="#FFFFFF" stroke-width="4"/>`;
      const fk = Math.max(0, Math.min(1, o.flame || 0)); if (fk > 0) top += W.glow(0, cy - 26, 70, "#FFD58A", 0.8 * fk) + `<path transform="translate(0 ${cy - 6}) scale(${(fk * (1 + 0.08 * Math.sin(t * 13))).toFixed(3)})" d="M0 0 Q-16 -18 0 -44 Q16 -18 0 0 Z" fill="#FFB347" stroke="#E8703A" stroke-width="3"/>`; }
    g += `<g transform="translate(${tx.toFixed(1)} 0) rotate(${rot.toFixed(1)} 0 -140)">${top}</g>`;
    const sc = ["#FFD166", "#7DBB5A", "#8FD3FF", "#FF8FA8"]; for (let i = 0; i < 14; i++) { const sx = (r() - 0.5) * (220 + 260 * m), sy = -150 - r() * 90 * (1 - m) + (m ? r() * 140 : 0); g += `<rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="12" height="5" rx="2" fill="${sc[i % 4]}" transform="rotate(${(r() * 180).toFixed(0)} ${sx.toFixed(1)} ${sy.toFixed(1)})"/>`; }
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== Wuxia Tales No.10 "Master's Birthday" (2026-12-05) 추가: 생신 복숭아 찐빵 접시 =====
(function (root) {
  const W = root.W, L = "#22223B";
  // 복숭아 찐빵(수타오) 세 개를 담은 흰 접시: (x,y)=접시 바닥 가운데, n(1~3, 먹으면 줄어듦)
  W.peachBuns = (x, y, s = 1, n = 3) => { const bun = (bx, by) => `<g transform="translate(${bx} ${by})"><path d="M-46 0 Q-56 -50 -10 -80 Q0 -96 6 -84 Q54 -60 46 0 Q0 14 -46 0 Z" fill="#FFF1E6" stroke="${L}" stroke-width="5"/>` +
      `<path d="M-30 -20 Q-34 -60 0 -84 Q-6 -50 -30 -20 Z" fill="#F7A8B8" opacity="0.85"/><path d="M6 -84 Q2 -50 -8 -14" fill="none" stroke="#E88AA0" stroke-width="4"/>` +
      `<path d="M8 -84 Q30 -100 44 -88 Q30 -78 8 -84 Z" fill="#7DBB5A" stroke="${L}" stroke-width="4"/></g>`;
    const pos = [[-60, -14], [60, -14], [0, -40]].slice(0, Math.max(0, Math.min(3, n)));
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="130" ry="28" fill="#FFFFFF" stroke="${L}" stroke-width="6"/><ellipse cx="0" cy="-4" rx="100" ry="18" fill="none" stroke="#8FC3E8" stroke-width="4"/>` + pos.map(([bx, by]) => bun(bx, by)).join("") + `</g>`; };
})(typeof window !== "undefined" ? window : globalThis);
// The First Frost(Tiny Fables No.11, 2026-12-13): 새벽 서리 덧칠 · 도토리 꽉 찬 나무 구멍 · 커다란 단풍잎
(function (root) {
  const W = root.W, L = "#22223B";
  // 새벽 서리(배경 위·캐릭터 아래에 겹친다): 차가운 새벽빛 + 땅의 흰 서리 + 반짝이는 서리 결정. k 1 서리 가득 → 0 다 녹음. o: horizon
  W.frost = (t, k = 1, o = {}) => {
    if (k <= 0) return "";
    const hz = o.horizon || 980, id = o.id || "fr";
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8C8F0"/><stop offset="0.45" stop-color="#F6D8E4"/><stop offset="1" stop-color="#DDEBFA"/></linearGradient></defs>`;
    s += `<rect width="1080" height="${hz + 40}" fill="url(#${id})" opacity="${(0.42 * k).toFixed(3)}"/>`;
    s += `<path d="M0 ${hz} Q540 ${hz - 30} 1080 ${hz} V1920 H0 Z" fill="#F4F8FF" opacity="${(0.4 * k).toFixed(3)}"/>`;
    for (let i = 0; i < 70; i++) {
      const x = (i * 173 + 31) % 1080, y = hz + 30 + ((i * 229) % (1920 - hz - 40)), r = 4 + (y - hz) / 90;
      const tw = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);
      s += `<path transform="translate(${x} ${y})" d="M0 ${-r * 1.6} L${r * 0.3} ${-r * 0.3} L${r * 1.6} 0 L${r * 0.3} ${r * 0.3} L0 ${r * 1.6} L${-r * 0.3} ${r * 0.3} L${-r * 1.6} 0 L${-r * 0.3} ${-r * 0.3} Z" fill="#FFFFFF" opacity="${(k * tw).toFixed(2)}"/>`;
    }
    s += `<rect y="1660" width="1080" height="260" fill="#FFFFFF" opacity="${(0.2 * k).toFixed(3)}"/>`;
    return s;
  };
  // 나무 줄기의 구멍: (x,y)=구멍 가운데. n 안에 보이는 도토리 수(0~5). burst 0~1 이면 도토리 n 개가 밖으로 튀어나옴(펑)
  W.treeHole = (x, y, s = 1, n = 0, burst = 0) => {
    let g = `<ellipse cx="0" cy="0" rx="62" ry="84" fill="#A87A48" stroke="#4A3020" stroke-width="7"/><ellipse cx="0" cy="4" rx="44" ry="64" fill="#1E140A"/>`;
    const spots = [[0, 34, 6], [-18, 6, -18], [18, 2, 22], [0, -26, -6], [-8, -50, 14]];
    spots.slice(0, Math.max(0, Math.min(5, n))).forEach(([a, b, r]) => { g += W.acorn(a, b, 0.62, r); });
    if (burst > 0 && burst < 1.2) {
      const u = Math.min(1, burst);
      [[-1, 0.9], [-0.4, 1.3], [0.3, 1.2], [0.9, 0.8], [0.1, 1.5]].forEach(([dx, up], i) => {
        const px = dx * 220 * u, py = -up * 260 * u + 420 * u * u;
        g += W.acorn(px, py, 0.7, u * 360 * (i % 2 ? 1 : -1));
      });
      g += W.burst(0, -10, 90 + 60 * u, "#FFF3DC", Math.max(0, 0.8 - u));
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 커다란 단풍잎(반전 대상, 지침 1: 높이 약 320·s px). (x,y)=잎 가운데
  W.mapleLeaf = (x, y, s = 1, rot = 0, color = "#E8702E") => {
    const pts = [[0, -160], [36, -70], [110, -110], [90, -30], [160, -10], [80, 40], [100, 110], [24, 80], [8, 160], [-8, 160], [-24, 80], [-100, 110], [-80, 40], [-160, -10], [-90, -30], [-110, -110], [-36, -70]];
    const d = "M" + pts.map((p) => p.join(" ")).join(" L") + " Z";
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${W.glow(0, 0, 200, "#FFB46A", 0.35)}` +
      `<path d="${d}" fill="${color}" stroke="${L}" stroke-width="7" stroke-linejoin="round"/>` +
      `<path d="M0 150 L0 -140 M0 -10 L130 -20 M0 -10 L-130 -20 M0 40 L80 90 M0 40 L-80 90 M0 -50 L90 -95 M0 -50 L-90 -95" stroke="#B4471E" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      `<path d="M0 160 q4 30 -10 56" stroke="#8A4A24" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      `<path d="M-60 -60 Q-30 -110 0 -130" stroke="#FFC890" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.6"/></g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);
// The Frosty Window(Cozy Critters No.11, 2026-12-15): 성에 낀 창 유리 클로즈업(화면 가득)
(function (root) {
  const W = root.W, L = "#22223B";
  // 성에 고사리 무늬 한 다발: (x,y)에서 ang 방향으로 len 만큼 자라는 줄기 + 양옆 잔가지(결정적). k 0~1 자람
  W.frostFern = (x, y, ang, len, k = 1, seed = 1) => {
    if (k <= 0) return "";
    const L1 = len * W.clamp(k), ca = Math.cos(ang), sa = Math.sin(ang);
    let d = `M${x} ${y} L${(x + ca * L1).toFixed(1)} ${(y + sa * L1).toFixed(1)}`;
    const n = Math.floor(9 * W.clamp(k));
    for (let i = 1; i <= n; i++) {
      const u = i / 10 * len, bx = x + ca * u, by = y + sa * u, bl = (0.38 - 0.03 * i) * len * (0.8 + 0.4 * (((seed * 31 + i * 17) % 10) / 10));
      [-1, 1].forEach((sd) => { const a2 = ang + sd * 0.75; d += ` M${bx.toFixed(1)} ${by.toFixed(1)} l${(Math.cos(a2) * bl).toFixed(1)} ${(Math.sin(a2) * bl).toFixed(1)}`;
        for (let j = 1; j <= 2; j++) { const cx = bx + Math.cos(a2) * bl * j / 3, cy = by + Math.sin(a2) * bl * j / 3, a3 = a2 + sd * 0.7, b3 = bl * 0.3; d += ` M${cx.toFixed(1)} ${cy.toFixed(1)} l${(Math.cos(a3) * b3).toFixed(1)} ${(Math.sin(a3) * b3).toFixed(1)}`; } });
    }
    return `<path d="${d}" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9"/><path d="${d}" stroke="#DDF2FF" stroke-width="12" stroke-linecap="round" fill="none" opacity="0.35" filter="url(#blur6)"/>`;
  };
  // 성에 낀 창 클로즈업: 바깥(눈 마당·흐린 하늘·내리는 눈) → o.outside(바깥에 있는 것, 예: 창밖 Bean) → 입김 김서림(o.fog {x,y,r,k}) → 성에(o.frost 0~1, o.wipe {x,y,r} 지운 자리) → 하트(o.heart {x,y,k}) → 나무 창틀(십자 창살)
  // 창 안쪽 아래 창턱은 y 1500 부근(캐릭터는 호출 쪽에서 창틀 뒤에 겹쳐 그린다)
  W.frostWindow = (t, o = {}) => {
    const fk = o.frost === undefined ? 1 : o.frost, id = o.id || "fw";
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9DCF0"/><stop offset="0.55" stop-color="#EEF4FB"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>` +
      `<mask id="${id}M"><rect width="1080" height="1920" fill="#fff"/>${o.wipe ? `<circle cx="${o.wipe.x}" cy="${o.wipe.y}" r="${o.wipe.r}" fill="#000" filter="url(#blur18)"/>` : ""}</mask></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}S)"/>`;
    s += `<path d="M0 1150 Q300 1100 620 1140 T1080 1120 V1920 H0 Z" fill="#FFFFFF"/><path d="M0 1180 Q400 1150 1080 1175" stroke="#DCE6F2" stroke-width="10" fill="none"/>`;
    s += W.pineTree(880, 1160, 0.9, 0) + `<path d="M800 900 Q880 860 960 900 Q880 880 800 900 Z" fill="#FFFFFF"/>`;
    s += W.snowfall(t, 36, 1);
    s += o.outside || "";
    if (o.fog && o.fog.k > 0) s += `<circle cx="${o.fog.x}" cy="${o.fog.y}" r="${o.fog.r}" fill="#F4FAFF" opacity="${(0.75 * o.fog.k).toFixed(2)}" filter="url(#blur18)"/>`;
    let fr = `<rect width="1080" height="1920" fill="#EAF6FF" opacity="${(0.22 * fk).toFixed(3)}"/>`;
    const ferns = [[60, 1490, -1.0, 420, 1], [70, 230, 0.7, 380, 2], [1020, 250, 2.4, 400, 3], [1010, 1480, -2.2, 430, 4], [540, 1500, -1.57, 300, 5], [80, 860, -0.1, 300, 6], [1000, 860, 3.2, 300, 7]];
    ferns.forEach(([x, y, a, l, sd], i) => { fr += W.frostFern(x, y, a, l, W.clamp(fk * 1.4 - i * 0.06), sd); });
    if (o.swirl) { const sk = W.clamp(o.swirl.k); fr += `<path d="M${o.swirl.x} ${o.swirl.y} m-90 0 a90 90 0 1 1 90 90 a60 60 0 1 1 -60 -60 a30 30 0 1 1 30 30" stroke="#FFFFFF" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="1400" stroke-dashoffset="${(1400 * (1 - sk)).toFixed(0)}" opacity="${sk > 0 ? 0.95 : 0}"/>`; }
    s += `<g mask="url(#${id}M)">${fr}</g>`;
    if (o.heart && o.heart.k > 0) s += W.heart(o.heart.x, o.heart.y, 2.2 * W.pop(o.heart.k), "#FFB3C6", o.heart.k);
    const wood = "#B07A4A", dk = "#7A4F2E";
    s += `<path d="M0 0 H1080 V1920 H0 Z M70 110 H1010 V1500 H70 Z" fill="${wood}" fill-rule="evenodd" stroke="${dk}" stroke-width="8"/>`;
    s += `<rect x="520" y="110" width="40" height="1390" fill="${wood}" stroke="${dk}" stroke-width="6"/><rect x="70" y="790" width="940" height="36" fill="${wood}" stroke="${dk}" stroke-width="6"/>`;
    s += `<rect x="20" y="1490" width="1040" height="70" rx="12" fill="#C9935F" stroke="${dk}" stroke-width="7"/><rect x="0" y="1560" width="1080" height="360" fill="#F2DDBB"/><path d="M0 1600 H1080" stroke="#E2C79E" stroke-width="10"/>`;
    s += `<path d="M90 130 L300 130 L90 420 Z" fill="#FFFFFF" opacity="0.12"/>`;
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
// Snow Meditation(Wuxia No.11, 2026-12-17): 눈보라 덧칠 · 머리 위 눈 더미
(function (root) {
  const W = root.W;
  // 눈보라 덧칠(배경 위·캐릭터 아래): 차가운 푸른빛 + 땅의 눈 덮개(base 아래) + 굵은 눈. k 0~1 세기, o.base 땅 높이(기본 1080), o.n 눈송이 수
  W.wxSnow = (t, k = 1, o = {}) => {
    if (k <= 0) return "";
    const b = o.base || 1080;
    let s = `<rect width="1080" height="1920" fill="#C8D8F0" opacity="${(0.22 * k).toFixed(3)}"/>`;
    s += `<path d="M0 ${b + 10} Q270 ${b - 20} 540 ${b + 5} T1080 ${b - 5} V1920 H0 Z" fill="#F4F8FF" opacity="${(0.9 * k).toFixed(2)}"/>`;
    [[180, b + 260, 260], [760, b + 420, 320], [420, b + 620, 300]].forEach(([x, y, r]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.12}" fill="#C9D6EA" opacity="${(0.6 * k).toFixed(2)}"/>`; });
    return s;
  };
  // 위에 덮는 눈보라(캐릭터 앞): 굵은 눈송이 + 바람 줄
  W.wxBlizzard = (t, k = 1, n = 50) => k <= 0 ? "" : `<g opacity="${k.toFixed(2)}">${W.snowfall(t, n, 1)}` +
    [0, 1, 2, 3].map((i) => { const ph = (t * 0.9 + i * 0.27) % 1, y = 300 + i * 330; return `<path d="M${(-200 + ph * 1500).toFixed(0)} ${y} q120 -20 240 0" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="${(0.5 * Math.sin(ph * Math.PI)).toFixed(2)}"/>`; }).join("") + `</g>`;
  // 머리 위 눈 더미: (x,y)=더미 바닥 가운데, s 크기, k 0~1 쌓인 정도
  W.snowPile = (x, y, s = 1, k = 1) => k <= 0 ? "" : `<g transform="translate(${x} ${y}) scale(${(s * (0.3 + 0.7 * k)).toFixed(3)})">` +
    `<path d="M-90 0 Q-80 -50 -30 -60 Q0 -${(80 + 60 * k).toFixed(0)} 40 -60 Q85 -50 90 0 Z" fill="#FFFFFF" stroke="#B8C8E0" stroke-width="5"/><path d="M-50 -30 Q-20 -55 10 -50" stroke="#DCE6F2" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Tiny Fables No.12 'The Giant Snowball' (2026-12-19) 추가: 눈 덮인 들판·큰 눈덩이·눈집 =====
(function (root) {
  const W = root.W;
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 눈 쌓인 전나무(작은 우화 숲 느낌, 둥근 층 + 흰 눈 모자). (x,y)=밑동, s 크기
  W.snowPine = (x, y, s = 1, tint = 0) => {
    const g1 = mix("#4E7A5A", "#6E8AA6", tint), g2 = mix("#3E6448", "#5E7896", tint);
    let g = `<rect x="-14" y="-40" width="28" height="44" rx="6" fill="#7A5A44"/>`;
    [[0, 150, 120], [-110, 120, 95], [-200, 92, 70]].forEach(([yy, w, h], i) => {
      g += `<path d="M${-w} ${yy - 30} Q0 ${yy - 30 - h * 1.6} ${w} ${yy - 30} Q0 ${yy - 6} ${-w} ${yy - 30} Z" fill="${i % 2 ? g2 : g1}" stroke="#2E4A3A" stroke-width="5"/>`;
      g += `<path d="M${-w * 0.8} ${yy - 40} Q0 ${yy - 30 - h * 1.45} ${w * 0.8} ${yy - 40} Q${w * 0.4} ${yy - 52} 0 ${yy - 46} Q${-w * 0.4} ${yy - 52} ${-w * 0.8} ${yy - 40} Z" fill="#FFFFFF" opacity="0.95"/>`;
    });
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
  // 눈 덮인 들판: 겨울 하늘(o.hour 0 낮 · 1 노을) + 흰 언덕 + 먼 눈 전나무 + 눈밭(푸른 그늘). o: hour, horizon, pines([[x,s]...] 앞 전나무), hill(x: 오른쪽 둔덕), fall(눈 개수), id
  W.snowMeadow = (t, o = {}) => {
    const h = o.hour || 0, hz = o.horizon || 960, id = o.id || "sm";
    const s1 = mix("#A9CBEA", "#F3B08A", h), s2 = mix("#EAF2FA", "#FCE3C8", h);
    let s = `<defs><linearGradient id="${id}Sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>` +
      `<linearGradient id="${id}Gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#F4F8FC", "#FFF1E4", h)}"/><stop offset="1" stop-color="${mix("#DCE7F3", "#EED8CC", h)}"/></linearGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#${id}Sk)"/>`;
    const sx = o.sunX === undefined ? 800 : o.sunX;
    s += W.glow(sx, hz - 360 + h * 200, 200, mix("#FFFBE8", "#FFB27A", h), 0.8) + `<circle cx="${sx}" cy="${hz - 360 + h * 200}" r="60" fill="${mix("#FFFDF2", "#FFC48A", h)}"/>`;
    s += `<path d="M0 ${hz - 110} Q220 ${hz - 220} 460 ${hz - 120} T880 ${hz - 150} T1080 ${hz - 110} V${hz + 40} H0 Z" fill="${mix("#D6E3F0", "#E9CFC8", h)}"/>`;
    for (let i = 0; i < 9; i++) s += W.snowPine(i * 130 - 10 + (i % 2) * 30, hz - 50 - (i * 29) % 30, 0.34 + (i % 3) * 0.05, 0.6);
    s += `<path d="M0 ${hz - 30} Q300 ${hz - 90} 620 ${hz - 30} T1080 ${hz - 40} V${hz + 40} H0 Z" fill="${mix("#EDF3F9", "#F6E2D6", h)}"/>`;
    s += `<path d="M0 ${hz} Q540 ${hz - 30} 1080 ${hz} V1920 H0 Z" fill="url(#${id}Gr)"/>`;
    if (o.hill !== undefined) s += `<path d="M${o.hill - 380} ${hz + 260} Q${o.hill} ${hz - 40} ${o.hill + 520} ${hz + 220} V${hz + 400} H${o.hill - 380} Z" fill="${mix("#F8FBFE", "#FFF3EA", h)}" stroke="#C8D6EA" stroke-width="6"/>`;
    // 눈밭 그늘 물결
    [[200, 1260], [760, 1340], [420, 1560], [900, 1700]].forEach(([x, y]) => { s += `<path d="M${x - 150} ${y} Q${x} ${y - 26} ${x + 150} ${y}" stroke="${mix("#C8D8EA", "#E6C8BE", h)}" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.8"/>`; });
    (o.pines || []).forEach(([x, sc]) => { s += W.snowPine(x, hz + 120 + sc * 60, sc); });
    if (o.fall !== 0) s += W.snowfall(t, o.fall || 26, 0.85);
    return s;
  };
  // 굴린 자국(눈덩이가 지나간 길): x0→x1 를 y 에, 굵기 w
  W.snowTrail = (x0, x1, y, w = 60) => `<path d="M${x0} ${y} L${x1} ${y}" stroke="#C3D3E6" stroke-width="${w}" stroke-linecap="round" opacity="0.75"/><path d="M${x0} ${y - w * 0.32} L${x1} ${y - w * 0.32}" stroke="#E8F0F8" stroke-width="${w * 0.25}" stroke-linecap="round"/>`;
  // 큰 눈덩이: (x,y)=눈밭에 닿는 바닥 가운데, r 반지름, rot 굴러간 각도(도) — 소용돌이 결·박힌 잎·풀이 함께 돈다
  W.bigSnowball = (x, y, r, rot = 0, o = {}) => {
    const id = o.id || "bs";
    let g = `<ellipse cx="0" cy="${r * 0.02}" rx="${r * 1.05}" ry="${r * 0.16}" fill="#9FB4D2" opacity="0.5"/>`;
    g += `<defs><radialGradient id="${id}" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.7" stop-color="#EEF3FA"/><stop offset="1" stop-color="#C9D8EA"/></radialGradient></defs>`;
    g += `<circle cx="0" cy="${-r}" r="${r}" fill="url(#${id})" stroke="#9FB4D2" stroke-width="${Math.max(4, r * 0.03)}"/>`;
    let d = "";
    for (let i = 0; i < 4; i++) { const rr = r * (0.25 + i * 0.18); d += `<path d="M${-rr} 0 A${rr} ${rr * 0.8} 0 0 1 ${rr * 0.7} ${-rr * 0.5}" stroke="#D2DEEC" stroke-width="${r * 0.04}" fill="none" stroke-linecap="round"/>`; }
    [[0.55, -0.3, "#C98B4A"], [-0.4, 0.5, "#6FA650"], [0.1, 0.72, "#E0703A"]].forEach(([a, b, c]) => { d += `<ellipse cx="${a * r}" cy="${b * r}" rx="${r * 0.07}" ry="${r * 0.035}" fill="${c}" transform="rotate(${a * 90} ${a * r} ${b * r})"/>`; });
    g += `<g transform="translate(0 ${-r}) rotate(${rot.toFixed(1)})">${d}</g>`;
    return `<g transform="translate(${x} ${y})">${g}</g>`;
  };
  // 눈집: 언덕에 박힌 큰 눈덩이 = 둥근 지붕 + 아치 문 + 창 하나. (x,y)=바닥 가운데, s 크기(1 ≈ 폭 620), k 0~1 문 파임 정도, glow 0~1 안쪽 따뜻한 불빛
  W.snowHouse = (x, y, s = 1, k = 1, glow = 0) => {
    let g = `<ellipse cx="0" cy="8" rx="340" ry="40" fill="#9FB4D2" opacity="0.45"/>`;
    g += `<path d="M-310 0 A310 290 0 0 1 310 0 Z" fill="#F7FAFD" stroke="#9FB4D2" stroke-width="8"/>`;
    [[-200, -120], [-40, -230], [140, -170], [230, -60]].forEach(([a, b]) => { g += `<path d="M${a - 50} ${b} Q${a} ${b - 18} ${a + 50} ${b}" stroke="#D2DEEC" stroke-width="10" fill="none" stroke-linecap="round"/>`; });
    if (k > 0) {
      const dw = 92 * k, dh = 150 * k;
      g += `<path d="M${-dw} 0 V${-dh * 0.55} A${dw} ${dh * 0.45} 0 0 1 ${dw} ${-dh * 0.55} V0 Z" fill="${mix("#2E3A5C", "#F2B25A", glow)}" stroke="#9FB4D2" stroke-width="7"/>`;
      g += `<circle cx="180" cy="-150" r="${30 * k}" fill="${mix("#3A4A6E", "#FFD27A", glow)}" stroke="#9FB4D2" stroke-width="6"/>`;
      if (glow > 0) g += W.glow(0, -60, 170, "#FFC86A", 0.5 * glow);
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ── Cozy Critters No.12 Rainy Day Walk (2026-12-21): 비 오는 창·목줄·옷장·노란 우비·웅덩이·비 오는 마당 ──
(function (root) {
  const W = root.W, C = root.Adam.COLORS, P = W.P;
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 비 오는 창: cozyRoom 창 자리(wx) 위에 회색 하늘 + 빗줄기 + 유리 물방울 + 창살·커튼을 다시 그림. 방 전체는 살짝 어둡게(gloom 0~1). o.outside = 창밖 그림(SVG, 빗줄기 아래)
  W.rainWindow = (t, wx = 90, o = {}) => {
    const g = o.gloom === undefined ? 1 : o.gloom, id = o.id || "rw";
    let s = `<defs><linearGradient id="${id}S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7E8CA8"/><stop offset="1" stop-color="#B7C3D6"/></linearGradient><clipPath id="${id}C"><rect x="${wx}" y="330" width="320" height="400" rx="14"/></clipPath></defs>`;
    s += `<rect width="1080" height="1920" fill="#3A4560" opacity="${(0.16 * g).toFixed(2)}"/>`;
    s += `<rect x="${wx}" y="330" width="320" height="400" rx="14" fill="url(#${id}S)"/>`;
    let r = `<path d="M${wx - 20} 700 Q${wx + 60} 640 ${wx + 140} 690 T${wx + 340} 680 V740 H${wx - 20} Z" fill="#6E8A6A" opacity="0.8"/>`;
    for (let i = 0; i < 26; i++) {
      const x = wx + ((i * 53) % 340), y = 300 + (((i * 97) + t * 900) % 470);
      r += `<line x1="${x}" y1="${y.toFixed(0)}" x2="${x - 8}" y2="${(y + 34).toFixed(0)}" stroke="#E8F0FF" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const ph = (t * 0.25 + i * 0.31) % 1, x = wx + 24 + ((i * 71) % 280), y = 350 + ((i * 113) % 200) + ph * 180;
      r += `<path d="M${x} ${y.toFixed(1)} q-7 12 0 16 q7 -4 0 -16 Z" fill="#FFFFFF" opacity="0.75"/><path d="M${x} ${(y - 30 * ph).toFixed(1)} V${y.toFixed(1)}" stroke="#FFFFFF" stroke-width="2" opacity="0.35"/>`;
    }
    s += `<g clip-path="url(#${id}C)">${o.outside || ""}${r}</g>`;
    s += `<path d="M${wx + 160} 330 V730 M${wx} 530 H${wx + 320}" stroke="#B9855A" stroke-width="12"/>`;
    s += `<path d="M${wx - 30} 300 Q${wx + 40} 520 ${wx + 10} 760 L${wx - 40} 760 Z M${wx + 350} 300 Q${wx + 280} 520 ${wx + 310} 760 L${wx + 360} 760 Z" fill="#E8A7A0" opacity="0.85"/>`;
    return s;
  };
  // 목줄: (x,y)=손잡이 고리(입에 무는 곳), 줄은 (ex,ey)까지 늘어지고 끝에 고리쇠
  W.leash = (x, y, ex, ey, s = 1, color = "#E2574C") => {
    const mx = (x + ex) / 2, my = Math.max(y, ey) + 60 * s, d = `M${x} ${y} Q${mx} ${my} ${ex} ${ey}`;
    return `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="${16 * s}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${9 * s}" stroke-linecap="round"/>` +
      `<ellipse cx="${x}" cy="${y}" rx="${26 * s}" ry="${15 * s}" fill="none" stroke="${C.line}" stroke-width="${16 * s}"/><ellipse cx="${x}" cy="${y}" rx="${26 * s}" ry="${15 * s}" fill="none" stroke="${color}" stroke-width="${9 * s}"/>` +
      `<circle cx="${ex}" cy="${ey}" r="${10 * s}" fill="#C9CED8" stroke="${C.line}" stroke-width="${5 * s}"/>`;
  };
  // 벽 고리(현관): hung=1 이면 목줄이 걸려 늘어져 있음
  W.leashHook = (x, y, s = 1, hung = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-30" width="140" height="40" rx="10" fill="#A9805C" stroke="${C.line}" stroke-width="6"/>` +
    (hung ? W.leash(4, 50, -20, 260, 1) : "") +
    `<path d="M0 0 V26 Q0 44 18 40" fill="none" stroke="${C.line}" stroke-width="12" stroke-linecap="round"/><path d="M0 0 V26 Q0 44 18 40" fill="none" stroke="#C9CED8" stroke-width="6" stroke-linecap="round"/></g>`;
  // 옷장(문 두 짝): open 0~1, 안쪽 따뜻한 빛 + 옷걸이의 작은 노란 우비(coat=1). (x,y)=바닥 가운데
  W.closet = (x, y, s = 1, open = 0, coat = 1) => {
    let g = `<rect x="-230" y="-720" width="460" height="720" rx="18" fill="#B57A4E" stroke="${C.line}" stroke-width="10"/>`;
    g += `<rect x="-206" y="-696" width="412" height="672" rx="8" fill="#5A3A26"/>`;
    if (open > 0) {
      g += `<rect x="-206" y="-696" width="412" height="672" fill="#FFD98A" opacity="${(0.55 * open).toFixed(2)}"/><ellipse cx="0" cy="-380" rx="190" ry="300" fill="#FFF1B8" opacity="${(0.5 * open).toFixed(2)}" filter="url(#blur18)"/>`;
      g += `<path d="M-200 -620 H200" stroke="#8A6A4A" stroke-width="10"/>`;
      if (coat) g += `<g transform="translate(0 -620)"><path d="M0 0 V20 M-60 52 L0 20 L60 52" fill="none" stroke="#6A5040" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M-70 50 Q-96 160 -84 280 L84 280 Q96 160 70 50 Q36 38 0 46 Q-36 38 -70 50 Z" fill="#FFD23F" stroke="${C.line}" stroke-width="7" stroke-linejoin="round"/>` +
        `<path d="M-46 66 Q-60 160 -52 260" fill="none" stroke="#FFF3B0" stroke-width="12" stroke-linecap="round" opacity="0.8"/><path d="M0 60 V276" stroke="#E0A92A" stroke-width="5"/>` +
        [110, 170, 230].map((cy) => `<circle cx="14" cy="${cy}" r="9" fill="#E2574C" stroke="${C.line}" stroke-width="4"/>`).join("") + `</g>`;
    }
    const door = (side) => {
      const w = 206 * Math.max(0.12, 1 - open * 0.88), x0 = side < 0 ? -206 : 206 - w;
      return `<rect x="${x0}" y="-696" width="${w}" height="672" rx="6" fill="#C98F5A" stroke="${C.line}" stroke-width="7"/><rect x="${x0 + w * 0.14}" y="-650" width="${w * 0.72}" height="260" rx="6" fill="none" stroke="#A9714A" stroke-width="5"/><rect x="${x0 + w * 0.14}" y="-350" width="${w * 0.72}" height="280" rx="6" fill="none" stroke="#A9714A" stroke-width="5"/>` +
        `<circle cx="${side < 0 ? x0 + w - 22 : x0 + 22}" cy="-380" r="11" fill="${P.gold}" stroke="${C.line}" stroke-width="4"/>`;
    };
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}${door(-1)}${door(1)}</g>`;
  };
  // Bean 노란 우비 덧그림(서기·걷기 자세 몸 좌표에 맞춤): Bean 과 같은 x,y,scale,flip. dy = 자세 들썩임(몸 좌표 px)
  W.raincoat = (x, y, sc = 1, flip = false, dy = 0) => {
    const k = `fill="#FFD23F" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"`;
    return `<g transform="translate(${x} ${y + dy * sc}) scale(${sc * (flip ? -1 : 1)} ${sc})">` +
      `<path d="M-86 -48 Q-88 -100 -20 -100 L14 -100 Q44 -96 52 -66 L60 -26 Q40 -18 20 -24 Q-4 -14 -30 -24 Q-60 -16 -88 -26 Z" ${k}/>` +
      `<path d="M-64 -86 Q-10 -96 40 -88" fill="none" stroke="#FFF3B0" stroke-width="9" stroke-linecap="round" opacity="0.85"/>` +
      [-56, -22, 12].map((cx) => `<circle cx="${cx}" cy="-60" r="6" fill="#E2574C" stroke="${C.line}" stroke-width="3"/>`).join("") +
      `<path d="M2 -160 Q62 -212 122 -160 Q128 -146 118 -138 Q62 -182 6 -138 Q-4 -146 2 -160 Z" ${k}/></g>`;
  };
  // 웅덩이(+ 첨벙 물보라 k 0~1)
  W.puddle = (x, y, w = 300, k = 0, t = 0) => {
    let s = `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${w * 0.14}" fill="#6F86A8" stroke="#4E6488" stroke-width="5"/><ellipse cx="${x - w * 0.12}" cy="${y - w * 0.03}" rx="${w * 0.22}" ry="${w * 0.04}" fill="#C9DAF0" opacity="0.7"/>`;
    for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; s += `<ellipse cx="${x + (i - 1) * w * 0.22}" cy="${y + (i % 2) * 8}" rx="${(6 + w * 0.12 * ph).toFixed(1)}" ry="${(2 + w * 0.03 * ph).toFixed(1)}" fill="none" stroke="#DDE8F8" stroke-width="3" opacity="${(0.8 * (1 - ph)).toFixed(2)}"/>`; }
    if (k > 0 && k < 1) {
      for (let i = 0; i < 12; i++) {
        const a = Math.PI * (0.1 + 0.8 * i / 11), r = w * (0.2 + 0.55 * k), hh = Math.sin(Math.PI * k) * (120 + (i % 3) * 40);
        s += `<circle cx="${(x - Math.cos(a) * r).toFixed(1)}" cy="${(y - hh * Math.sin(a)).toFixed(1)}" r="${(12 - 6 * k + (i % 2) * 4).toFixed(1)}" fill="#DDEBFF" stroke="#7A93B8" stroke-width="3" opacity="${(1 - k * 0.6).toFixed(2)}"/>`;
      }
      const h = 90 * Math.sin(Math.PI * k);
      s += `<path d="M${x - w * 0.45} ${y} Q${x - w * 0.3} ${y - h} ${x - w * 0.12} ${y} M${x + w * 0.12} ${y} Q${x + w * 0.3} ${y - h} ${x + w * 0.45} ${y}" fill="none" stroke="#DDEBFF" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`;
    }
    return s;
  };
  // 비 오는 마당(할머니 집 앞): 하늘 + 집 벽(오른쪽, 창) + 나무 울타리 + 젖은 풀밭 + 디딤돌. o.rain 0~1(0 = 비 갠 오후), o.window = 창 안 그림(창 x 640~960, y 420~720)
  W.rainYard = (t, o = {}) => {
    const r = o.rain === undefined ? 1 : o.rain, m = (a, b) => mix(a, b, 1 - r);
    let s = `<defs><linearGradient id="ryS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m("#6F7E9C", "#9FD3F2")}"/><stop offset="1" stop-color="${m("#AEB9CC", "#FFF1D2")}"/></linearGradient>` +
      `<linearGradient id="ryG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m("#6E9A62", "#8CC27A")}"/><stop offset="1" stop-color="${m("#4E7A48", "#6AA25E")}"/></linearGradient><clipPath id="ryW"><rect x="640" y="420" width="320" height="300" rx="10"/></clipPath></defs>`;
    s += `<rect width="1080" height="1920" fill="url(#ryS)"/>`;
    if (r < 1) s += W.glow(220, 380, 260, "#FFF3C4", 0.6 * (1 - r));
    s += `<path d="M0 860 Q200 790 420 840 T1080 820 V1000 H0 Z" fill="${m("#7E9A86", "#9CC8A0")}" opacity="0.8"/>`;
    s += `<rect x="580" y="250" width="520" height="900" fill="#E8D2B0" stroke="${C.line}" stroke-width="10"/>`;
    for (let y = 300; y < 1150; y += 70) s += `<line x1="585" y1="${y}" x2="1080" y2="${y}" stroke="#D2B68E" stroke-width="4"/>`;
    s += `<path d="M540 260 L1080 140 V230 L560 330 Z" fill="#A0522D" stroke="${C.line}" stroke-width="10" stroke-linejoin="round"/>`;
    s += `<rect x="624" y="404" width="352" height="332" rx="16" fill="#B9855A" stroke="${C.line}" stroke-width="8"/><rect x="640" y="420" width="320" height="300" rx="10" fill="#FFE2A8"/>`;
    s += `<g clip-path="url(#ryW)">${o.window || ""}</g>`;
    s += `<rect x="640" y="420" width="320" height="300" rx="10" fill="#CFE2FF" opacity="${(0.18 * r).toFixed(2)}"/>` + (o.window ? "" : `<path d="M800 420 V720" stroke="#B9855A" stroke-width="10"/>`);
    s += `<rect x="610" y="736" width="380" height="30" rx="6" fill="#A9805C" stroke="${C.line}" stroke-width="7"/>`;
    s += `<path d="M640 770 Q700 800 760 770 T880 770 T980 770" fill="none" stroke="#7DB37A" stroke-width="18" stroke-linecap="round"/>`;
    for (let x = -10; x < 590; x += 74) s += `<path d="M${x} 1010 V870 L${x + 24} 846 L${x + 48} 870 V1010 Z" fill="${m("#C9B08A", "#E6D2AE")}" stroke="${C.line}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<rect x="-10" y="900" width="600" height="22" fill="${m("#B89A70", "#D9C09A")}" stroke="${C.line}" stroke-width="5"/>`;
    s += `<rect x="0" y="1000" width="1080" height="920" fill="url(#ryG)"/><line x1="0" y1="1000" x2="1080" y2="1000" stroke="${C.line}" stroke-width="6" opacity="0.5"/>`;
    [[300, 1100, 90], [420, 1260, 110], [300, 1450, 130], [470, 1660, 150]].forEach(([x, y, w]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.3}" fill="${m("#9AA3AE", "#C8C2B4")}" stroke="${C.line}" stroke-width="5"/>`; });
    for (let i = 0; i < 24; i++) { const x = (i * 149) % 1080, y = 1040 + (i * 97) % 820; s += `<path d="M${x} ${y} l-8 -26 M${x} ${y} l2 -30 M${x} ${y} l10 -24" stroke="#3E6A3A" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`; }
    if (r > 0) s += `<rect width="1080" height="1920" fill="#33405E" opacity="${(0.14 * r).toFixed(2)}"/>` + W.rain(t, r, "#DDE8F8") + W.splashes(t, Math.round(10 * r), 1060, 1800);
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ── Wuxia Tales No.12 Catch the Wind (2026-12-23): 연·연줄·바람 낙엽 ──
(function (root) {
  const W = root.W, C = root.Adam.COLORS, L = C.line;
  // 연(마름모 + 옥색·주홍 면 + 대나무 살 + 꼬리 리본). (x,y)=연 가운데(줄 매는 곳), s 크기(폭 약 220·s), rot(도), t 로 꼬리가 펄럭
  W.kite = (x, y, s = 1, rot = 0, t = 0) => {
    let tail = "", px = 0, py = 150;
    for (let i = 0; i < 5; i++) { const nx = Math.sin(t * 5 + i * 0.9) * 26, ny = 150 + (i + 1) * 46; tail += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} Q${((px + nx) / 2 + 14).toFixed(1)} ${((py + ny) / 2).toFixed(1)} ${nx.toFixed(1)} ${ny}" fill="none" stroke="${L}" stroke-width="5"/>` +
      `<path d="M${(nx - 20).toFixed(1)} ${ny - 12} L${(nx + 20).toFixed(1)} ${ny + 12} M${(nx + 20).toFixed(1)} ${ny - 12} L${(nx - 20).toFixed(1)} ${ny + 12}" stroke="${i % 2 ? "#4FA58E" : "#E0603A"}" stroke-width="12" stroke-linecap="round"/>`; px = nx; py = ny; }
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${tail}` +
      `<path d="M0 -150 L110 0 L0 150 L-110 0 Z" fill="#4FA58E" stroke="${L}" stroke-width="8" stroke-linejoin="round"/>` +
      `<path d="M0 -150 L110 0 L0 0 Z M0 150 L-110 0 L0 0 Z" fill="#E0603A"/>` +
      `<path d="M0 -150 L110 0 L0 150 L-110 0 Z" fill="none" stroke="${L}" stroke-width="8" stroke-linejoin="round"/>` +
      `<path d="M0 -150 V150 M-110 0 H110" stroke="#C9A27E" stroke-width="7"/><circle cx="0" cy="0" r="22" fill="#FFD166" stroke="${L}" stroke-width="5"/>` +
      `<path d="M-60 -60 Q0 -100 40 -90" fill="none" stroke="#FFFFFF" stroke-width="8" opacity="0.4" stroke-linecap="round"/></g>`;
  };
  // 연줄: 손(x1,y1) → 연(x2,y2), sag 처짐(px)
  W.kiteLine = (x1, y1, x2, y2, sag = 60) => `<path d="M${x1} ${y1} Q${((x1 + x2) / 2 - sag * 0.3).toFixed(1)} ${((y1 + y2) / 2 + sag).toFixed(1)} ${x2} ${y2}" fill="none" stroke="#F4E8CC" stroke-width="4" opacity="0.95"/>`;
  // 바람 낙엽(캐릭터 앞에 덮음): 흰 바람 줄 + 날리는 잎(옥색·주황). k 세기 0~1, dir 1 = 오른쪽으로 붐
  W.wxGust = (t, k = 1, dir = 1, n = 16) => {
    if (k <= 0) return "";
    let s = "";
    for (let i = 0; i < 7; i++) { const ph = (t * 0.9 + i * 0.27) % 1, y = 300 + ((i * 263) % 1200), x0 = dir > 0 ? -300 + ph * 1600 : 1380 - ph * 1600;
      s += `<path d="M${x0.toFixed(0)} ${y} q${120 * dir} -30 ${240 * dir} 0 t${240 * dir} 0" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="${(0.35 * k * Math.sin(Math.PI * ph)).toFixed(2)}"/>`; }
    for (let i = 0; i < n; i++) { const ph = (t * (0.45 + (i % 4) * 0.08) + i * 0.137) % 1, y = 250 + ((i * 197) % 1250) + Math.sin(t * 3 + i) * 60, x = dir > 0 ? -60 + ph * 1200 : 1140 - ph * 1200, r = (t * 400 + i * 50) % 360;
      s += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${(0.7 + (i % 3) * 0.25).toFixed(2)})" d="M-26 0 Q0 -14 26 0 Q0 14 -26 0 Z" fill="${["#E8A04A", "#7DB37A", "#D9784E", "#C9B04A"][i % 4]}" stroke="${L}" stroke-width="3" opacity="${k.toFixed(2)}"/>`; }
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
// ── Cozy Critters No.13 The Leaf Pile (2026-12-27): 낙엽 더미·갈퀴·흩어진 낙엽 ──
(function (root) {
  const W = root.W, C = root.Adam.COLORS, L = C.line;
  const COLS = ["#E8A04A", "#D9784E", "#C9B04A", "#B85A3A", "#E8C66A"];
  const leaf = (x, y, s, r, c, op = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${s.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M-26 0 Q0 -16 26 0 Q0 16 -26 0 Z" fill="${c}" stroke="${L}" stroke-width="2.5"/><path d="M-18 0 L18 0" stroke="#FFF3C4" stroke-width="2" opacity="0.6"/></g>`;
  // 낙엽 더미: (x,y)=바닥 가운데, s 크기(폭 약 520·s). burst 0~1 이면 낙엽이 위·옆으로 터져 날림(더미는 낮아짐). t 로 날리는 잎이 돔
  W.leafPile = (x, y, s = 1, burst = 0, t = 0) => {
    const h = 1 - 0.6 * Math.min(1, burst * 1.5);
    let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="270" ry="34" fill="#000" opacity="0.15"/>`;
    g += `<path d="M-260 0 Q-230 ${-150 * h} -60 ${-200 * h} Q60 ${-230 * h} 180 ${-150 * h} Q260 ${-80 * h} 260 0 Z" fill="#E0944E" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`;
    for (let i = 0; i < 34; i++) { const a = (i * 137.5) % 360, rr = (i % 7) / 7, px = Math.cos(a * Math.PI / 180) * 210 * rr, py = -Math.abs(Math.sin(a * Math.PI / 180)) * 160 * h * (1 - rr * 0.6) - 18; g += leaf(px, py, 2.2, (i * 53) % 360, COLS[i % 5]); }
    if (burst > 0 && burst < 1.2) { for (let i = 0; i < 30; i++) { const a = -Math.PI * (0.08 + 0.84 * (i / 29)), sp = 300 + (i % 5) * 90, k = Math.min(1, burst); const px = Math.cos(a) * sp * k, py = Math.sin(a) * sp * k + 380 * k * k - 120; g += leaf(px, py, 2.4, t * 300 + i * 40, COLS[i % 5], Math.max(0, 1 - Math.max(0, burst - 0.8) * 3)); } }
    return g + `</g>`;
  };
  // 갈퀴(나무 자루 + 부채꼴 살): (x,y)=자루 위 끝(손 자리), s, rot(도, 0 = 아래로 곧게)
  W.rake = (x, y, s = 1, rot = 0) => {
    let tines = ""; for (let i = -4; i <= 4; i++) tines += `<path d="M0 520 L${i * 22} 600" stroke="#8A8F9C" stroke-width="6" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 V520" stroke="${L}" stroke-width="20" stroke-linecap="round"/><path d="M0 0 V520" stroke="#B8875A" stroke-width="12" stroke-linecap="round"/>${tines}<path d="M-92 600 Q0 540 92 600" fill="none" stroke="#6E7280" stroke-width="8"/></g>`;
  };
  // 땅에 흩어진 낙엽(마당·들판 위 덧그림). y0~y1 범위, n 개, 결정적
  W.leafScatter = (n = 30, y0 = 1020, y1 = 1880) => { let s = ""; for (let i = 0; i < n; i++) s += leaf((i * 197) % 1080, y0 + (i * 131) % (y1 - y0), 0.9 + (i % 3) * 0.2, (i * 71) % 360, COLS[i % 5], 0.95); return s; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== Wuxia Tales No.13 'The Frozen Pond' (2026-12-29) 추가: 얼어붙은 연못·얼음 긁힘 자국 =====
(function (root) {
  const W = root.W, C = { line: "#22223B" };
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const [x, y] = [h(a), h(b)], kk = Math.min(1, Math.max(0, k)); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * kk).toString(16).padStart(2, "0")).join(""); };
  // 산 위 얼어붙은 연못: wxSky(먹색 산·노을↔밤) + 눈 덮인 둑 + 넓은 얼음판(옥빛 얼음, 금·반짝임) + 양옆 눈 맞은 소나무 + 둑 위 작은 정자 기둥. o: hour, id, base(얼음 윗선 y, 기본 1000), crack(0~1 금 개수), pine(false 면 소나무 뺌)
  W.wxPond = (t, o = {}) => {
    const h = o.hour || 0, b = o.base || 1000, id = o.id || "fp";
    let s = W.wxSky(t, { hour: h, id: id + "s", base: b - 40, moonX: o.moonX === undefined ? 820 : o.moonX });
    s += `<path d="M0 ${b - 30} Q540 ${b - 80} 1080 ${b - 30} V1920 H0 Z" fill="${mix("#F2F5FA", "#9AA6C0", h)}"/>`;
    s += `<defs><linearGradient id="${id}I" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#CFE9EF", "#6E86A8", h)}"/><stop offset="0.55" stop-color="${mix("#A9D6DE", "#4E6488", h)}"/><stop offset="1" stop-color="${mix("#8CC2CE", "#3A4C70", h)}"/></linearGradient></defs>`;
    s += `<path d="M-40 ${b + 20} Q540 ${b - 50} 1120 ${b + 20} L1120 1760 Q540 1840 -40 1760 Z" fill="url(#${id}I)" stroke="${mix("#FFFFFF", "#C8D2E6", h)}" stroke-width="14"/>`;
    // 얼음 결(가로 반짝 줄) + 금
    for (let i = 0; i < 7; i++) { const y = b + 70 + i * 95, ph = Math.sin(t * 0.8 + i) * 20; s += `<path d="M${100 + i * 37 + ph} ${y} q90 -10 180 0 M${600 - ph + (i % 3) * 40} ${y + 40} q70 -8 140 0" stroke="#FFFFFF" stroke-width="5" opacity="${(0.45 - h * 0.2).toFixed(2)}" fill="none" stroke-linecap="round"/>`; }
    const cr = o.crack === undefined ? 0.6 : o.crack;
    [[300, b + 260, 1], [780, b + 420, 0.8], [520, b + 560, 0.6]].forEach(([x, y, k], i) => { if (cr >= k * 0.8) s += `<path d="M${x} ${y} l40 -18 l30 24 l46 -10 M${x + 40} ${y - 18} l10 -36 M${x + 70} ${y + 6} l-14 34" stroke="${mix("#F4FBFF", "#AAB8D0", h)}" stroke-width="4" fill="none" opacity="0.8"/>`; });
    // 반짝임(별 모양, 시간에 따라 깜빡)
    for (let i = 0; i < 6; i++) { const x = 140 + (i * 173) % 820, y = b + 120 + (i * 131) % 560, k = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7); if (k > 0.55) s += `<path d="M${x} ${y - 16 * k} L${x + 4} ${y - 4} L${x + 16 * k} ${y} L${x + 4} ${y + 4} L${x} ${y + 16 * k} L${x - 4} ${y + 4} L${x - 16 * k} ${y} L${x - 4} ${y - 4} Z" fill="#FFFFFF" opacity="${(0.9 * k).toFixed(2)}"/>`; }
    // 앞쪽 눈 둑
    s += `<path d="M-20 1780 Q260 1700 540 1760 Q820 1820 1100 1740 V1940 H-20 Z" fill="${mix("#FFFFFF", "#B6C0D6", h)}" stroke="${mix("#D6E0EE", "#8A96B0", h)}" stroke-width="6"/>`;
    if (o.pine !== false) s += W.snowPine(90, b - 10, 0.9, h * 0.8) + W.snowPine(1000, b - 30, 1.05, h * 0.8);
    // 둑 위 작은 정자(붉은 기둥 둘 + 기와지붕), 먼 뒤
    const px = o.pavX === undefined ? 760 : o.pavX;
    if (px !== null) s += `<g opacity="0.95"><rect x="${px - 70}" y="${b - 210}" width="18" height="170" fill="${mix("#C9583A", "#5A2A28", h)}" stroke="${C.line}" stroke-width="4"/><rect x="${px + 52}" y="${b - 210}" width="18" height="170" fill="${mix("#C9583A", "#5A2A28", h)}" stroke="${C.line}" stroke-width="4"/>` + W.wxRoof(px, b - 200, 220, 0.75, h) + `</g>`;
    s += `<rect x="-60" y="${b - 60}" width="1200" height="60" fill="${mix("#F4EDE0", "#9AA8C4", h)}" opacity="0.35" filter="url(#blur18)"/>`;
    return s;
  };
  // 얼음 위 미끄러진 자국(흰 긁힘 줄 + 얼음 가루). (x,y)=시작, len 길이(+오른쪽), k 0~1 보이는 정도
  W.iceSkid = (x, y, len, k = 1) => k <= 0 ? "" : `<g opacity="${k.toFixed(2)}"><path d="M${x} ${y} q${len / 2} -10 ${len} 0 M${x + 10} ${y + 14} q${len / 2} -8 ${len - 20} 0" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round"/>` +
    [0, 1, 2, 3].map((i) => `<circle cx="${x + len + 10 + i * 14 * Math.sign(len || 1)}" cy="${y - 10 - (i % 2) * 14}" r="${6 - i}" fill="#FFFFFF"/>`).join("") + `</g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Tiny Fables No.14 'Fog Hide-and-Seek' (2026-12-31) 추가: 짙은 숲 안개 · 안개 속 흰 꽃 반짝임 =====
(function (root) {
  const W = root.W;
  // 짙은 안개: 화면을 가로지르며 천천히 흐르는 흰 띠 여러 겹 + 전체를 덮는 흐린 막. k 0~1 짙기, o.y0~y1 띠가 놓이는 높이, o.tint 안개 색, o.id
  W.fogBank = (t, k = 1, o = {}) => {
    if (k <= 0) return "";
    const y0 = o.y0 === undefined ? 600 : o.y0, y1 = o.y1 === undefined ? 1700 : o.y1, c = o.tint || "#F2F4F8", n = o.n || 7;
    let s = `<rect width="1080" height="1920" fill="${c}" opacity="${(0.38 * k).toFixed(3)}"/>`;
    for (let i = 0; i < n; i++) {
      const y = y0 + (y1 - y0) * (i / Math.max(1, n - 1)), sp = 18 + (i * 13) % 22, x = ((t * sp + i * 260) % 1700) - 600, w = 900 + (i * 170) % 500, h = 120 + (i * 37) % 90;
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${w / 2}" ry="${h / 2}" fill="${c}" opacity="${(0.55 * k).toFixed(3)}" filter="url(#blur18)"/>`;
      s += `<ellipse cx="${(x + 1300).toFixed(1)}" cy="${(y + 40).toFixed(1)}" rx="${w / 2.4}" ry="${h / 2.2}" fill="${c}" opacity="${(0.45 * k).toFixed(3)}" filter="url(#blur18)"/>`;
    }
    return s;
  };
  // 안개 속에서 반짝이는 작은 흰 꽃(Moss 등딱지 꽃을 알아보게 하는 신호). (x,y) 가운데, s 크기, k 0~1
  W.fogFlower = (x, y, s = 1, k = 1) => k <= 0 ? "" : W.glow(x, y, 90 * s, "#FFFFFF", 0.7 * k) +
    `<g transform="translate(${x} ${y}) scale(${(s * (0.6 + 0.4 * k)).toFixed(3)})" opacity="${k.toFixed(2)}">` +
    [0, 1, 2, 3, 4].map((i) => { const a = i * 72 * Math.PI / 180; return `<ellipse cx="${(Math.cos(a) * 16).toFixed(1)}" cy="${(Math.sin(a) * 16).toFixed(1)}" rx="13" ry="9" transform="rotate(${i * 72} ${(Math.cos(a) * 16).toFixed(1)} ${(Math.sin(a) * 16).toFixed(1)})" fill="#FFFFFF" stroke="#22223B" stroke-width="3"/>`; }).join("") +
    `<circle r="8" fill="#FFD166" stroke="#22223B" stroke-width="3"/></g>`;
})(typeof window !== "undefined" ? window : globalThis);

// ===== Cozy Critters No.14 'The Heater Spot' (2027-01-02) 추가: 작은 난로 · 바닥 담요 =====
(function (root) {
  const W = root.W, L = "#22223B";
  // 거실 작은 난로(크림색 둥근 몸통 + 주황으로 달아오른 창살 + 바닥 빛 웅덩이). (x,y)=바닥 가운데, s 크기, k 0~1 달아오름, t 깜빡임
  W.heater = (x, y, s = 1, k = 1, t = 0) => {
    const f = 1 + 0.05 * Math.sin(t * 7) + 0.03 * Math.sin(t * 13);
    let g = W.glow(x, y - 150 * s, 260 * s * f, "#FFB060", 0.55 * k) + `<ellipse cx="${x}" cy="${y + 8}" rx="${300 * s}" ry="${46 * s}" fill="#FFB25A" opacity="${(0.28 * k).toFixed(2)}" filter="url(#blur18)"/>`;
    g += `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<rect x="-20" y="-30" width="40" height="30" rx="6" fill="#8A6A4E" stroke="${L}" stroke-width="5"/>` +
      `<rect x="-120" y="-300" width="240" height="280" rx="60" fill="#F1E2C6" stroke="${L}" stroke-width="7"/>` +
      `<rect x="-86" y="-250" width="172" height="170" rx="34" fill="${k > 0.5 ? "#5A2A1E" : "#4A3A34"}" stroke="${L}" stroke-width="5"/>` +
      [0, 1, 2, 3].map((i) => `<rect x="-70" y="${-232 + i * 40}" width="140" height="16" rx="8" fill="#FF8A3D" opacity="${(0.35 + 0.65 * k * (0.8 + 0.2 * Math.sin(t * 6 + i))).toFixed(2)}"/>`).join("") +
      `<circle cx="-70" cy="-50" r="12" fill="#C9583A" stroke="${L}" stroke-width="4"/><circle cx="70" cy="-50" r="12" fill="#E8C98A" stroke="${L}" stroke-width="4"/></g>`;
    return g;
  };
  // 바닥에 깐 체크무늬 담요(원근으로 납작한 사각형). (x,y)=가운데, w 너비, color 바탕, k 0~1 펼쳐짐(0이면 안 보임), dy 살짝 위로(겹쳐 깔 때)
  W.floorBlanket = (x, y, w = 420, color = "#C95A5A", k = 1, id = "fb") => {
    if (k <= 0) return "";
    const h = w * 0.28 * k, ww = w * (0.6 + 0.4 * k);
    let s = `<defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${color}"/><rect width="40" height="10" fill="#FFFFFF" opacity="0.22"/><rect width="10" height="40" fill="#FFFFFF" opacity="0.22"/></pattern></defs>`;
    s += `<path d="M${x - ww / 2} ${y + h / 2} L${x - ww * 0.42} ${y - h / 2} L${x + ww * 0.42} ${y - h / 2} L${x + ww / 2} ${y + h / 2} Z" fill="url(#${id})" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<path d="M${x - ww / 2 + 10} ${y + h / 2 + 10} L${x + ww / 2 - 10} ${y + h / 2 + 10}" stroke="${L}" stroke-width="4" stroke-dasharray="8 10" opacity="0.5"/>`;
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== Cozy Critters No.14 추가(2027-01-02): 할머니가 들고 오는 개킨 담요 두 장 =====
(function (root) {
  const W = root.W, L = "#22223B";
  // 개킨 담요 두 장(빨강 체크 아래 · 파랑 체크 위). (x,y)=아래 담요 가운데 바닥, s 크기
  W.foldedBlankets = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` +
    [["#C95A5A", 0], ["#5A8AC9", -46]].map(([c, dy]) => `<rect x="-130" y="${dy - 46}" width="260" height="50" rx="16" fill="${c}" stroke="${L}" stroke-width="6"/><path d="M-110 ${dy - 30} H110 M-110 ${dy - 14} H110" stroke="#FFFFFF" stroke-width="5" opacity="0.35"/>`).join("") + `</g>`;
})(typeof window !== "undefined" ? window : globalThis);
