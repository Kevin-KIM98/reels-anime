// Adam (7살 몸의 대마법사) v2 — 2026-10-31 영주 승인. v1과 같은 좌표·opts 계약(x, y, scale, flip, expression, pose, p, mouth, wand, shade).
// 바뀐 점: 굵기가 다른 외곽선(바깥 굵게·안쪽 가늘게), 큰 눈(눈동자 색·하이라이트 2개), 머리카락 가닥·윤기,
//          모자·로브 주름, 물결 밑단·허리띠 버클, 벙어리장갑 손, 팔꿈치·무릎 관절, 새 표정 4개·새 동작 4개.
// 순수 함수: 같은 opts → 같은 SVG 문자열(시계·난수 없음).
(function (root) {
  const C = {
    robe: "#7B5CD6", robeLight: "#9A82E6", robeDark: "#5E45B5", star: "#FFD166", starDark: "#E0A93A", line: "#22223B",
    hair: "#22223B", hairLight: "#45457E", skin: "#FFE0C7", cheek: "#F4A7A0", pants: "#3A3A5C", boot: "#2A2A48",
    mouth: "#6B2A3A", tongue: "#E8828A", white: "#FFFFFF", wand: "#8C5A3C", leaf: "#7FBF6A", iris: "#8E78E8", tear: "#8FD3FF",
  };
  const SW_IN = 5, SW_SIL = 15; // 안쪽 선 / 실루엣 밑판 굵기 → 바깥 외곽선 ≈ 10, 안쪽 선 5
  const PIVOT = {
    neck: [0, -170], shoulderL: [-44, -156], shoulderR: [44, -156],
    hipL: [-20, -66], hipR: [20, -66], hatBrim: [0, -318], elbow: 30, knee: 28,
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "sparkle", "determined", "cry", "smug"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "cast", "carve", "run", "sit", "crouch", "pushup"];
  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);

  // 두 단계로 그린다: 'sil' = 모든 면을 선 색 + 굵은 선(실루엣 밑판), 'art' = 실제 색 + 가는 선 + 디테일
  let MODE = "art";
  const st = (fill) => MODE === "sil"
    ? `fill="${C.line}" stroke="${C.line}" stroke-width="${SW_SIL}" stroke-linejoin="round" stroke-linecap="round"`
    : `fill="${fill}" stroke="${C.line}" stroke-width="${SW_IN}" stroke-linejoin="round" stroke-linecap="round"`;
  const art = (s) => (MODE === "sil" ? "" : s);
  const ln = (d, color, w, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  // ---------- 동작: 위상 p → 관절 값. 각도는 +가 몸 바깥쪽(v1과 같음). 팔꿈치·무릎은 +가 바깥, -가 안쪽으로 접힘 ----------
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, sx: 1, sy: 1, rot: 0, armL: 10, armR: 10, elL: -14, elR: -14, hipL: 3, hipR: 3, kneeL: 0, kneeR: 0,
      liftL: 0, liftR: 0, head: 0, eyeX: 0, armRBack: false, robeSy: 1, feetFront: false };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 6; q.liftL = Math.max(0, w) * 12; q.liftR = Math.max(0, -w) * 12;
      q.kneeL = -Math.max(0, w) * 30; q.kneeR = -Math.max(0, -w) * 30;
      q.armL = 12 + w * 14; q.armR = 12 - w * 14; q.elL = -22 - Math.max(0, w) * 22; q.elR = -22 - Math.max(0, -w) * 22;
      q.head = w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") {
      q.armR = 150; q.elR = 20 + Math.sin(TAU * 2 * p) * 28; q.head = 4;
    } else if (name === "look") {
      q.head = s * 8; q.eyeX = s * 9; q.elL = q.elR = -40;
    } else if (name === "jump") {
      if (p < 0.2) { const k = Math.sin(Math.PI * (p / 0.2) * 0.5); q.dy = 14 * k; q.hipL = q.hipR = 3 + 22 * k; q.kneeL = q.kneeR = -44 * k; q.armL = q.armR = 10 + 25 * k; q.elL = q.elR = -30 * k; }
      else if (p < 0.8) { const u = (p - 0.2) / 0.6; q.dy = -140 * 4 * u * (1 - u); q.armL = q.armR = 140; q.elL = q.elR = 25; q.hipL = q.hipR = 12; q.kneeL = q.kneeR = -30; }
      else { const k = Math.sin(Math.PI * ((p - 0.8) / 0.2)); q.dy = 10 * k; q.hipL = q.hipR = 3 + 18 * k; q.kneeL = q.kneeR = -36 * k; q.armL = q.armR = 40; q.elL = q.elR = 10; }
    } else if (name === "cast") {
      const k = easeOut(clamp01(p / 0.3)), osc = p > 0.3 ? Math.sin(TAU * 6 * p) * 3 : 0;
      q.armR = 10 + 140 * k + osc; q.elR = 8 * k; q.armL = 10 + 26 * k; q.elL = -14 - 70 * k; q.head = -3 * k; q.dy = 0;
      q.hipL = q.hipR = 3 + 7 * k;
    } else if (name === "carve") {
      q.armR = 80 + Math.sin(TAU * 4 * p) * 14; q.elR = 12 + Math.sin(TAU * 4 * p + 1) * 14; q.armL = 14; q.elL = -46; q.head = 6; q.eyeX = 8;
    } else if (name === "run") {
      const w = Math.sin(TAU * p * 2);
      q.dy = -Math.abs(w) * 22; q.liftL = Math.max(0, w) * 44; q.liftR = Math.max(0, -w) * 44; q.rot = 5;
      q.kneeL = -Math.max(0, w) * 105; q.kneeR = -Math.max(0, -w) * 105; q.hipL = 10 + Math.max(0, w) * 34; q.hipR = 10 + Math.max(0, -w) * 34;
      q.armL = 40 + w * 48; q.armR = 40 - w * 48; q.elL = -100 + w * 20; q.elR = -100 - w * 20; q.head = 4 + w * 4; q.robeSy = 0.94;
    } else if (name === "sit") { // 바닥에 앉아 두 다리를 앞으로 뻗음: 정면에서는 로브 밑으로 부츠 밑창 두 개가 보이고, 손은 바닥을 짚는다
      q.dy = 46; q.feetFront = true; q.armL = q.armR = 46; q.elL = q.elR = 14; q.head = s * 2; q.robeSy = 0.96;
    } else if (name === "crouch") { // 다리를 넓게 벌리고 무릎을 굽힌 준비 자세: 로브가 접혀 올라가 벌어진 다리가 보이고, 주먹을 앞으로
      q.dy = 12 + s * 2; q.robeSy = 0.78; q.hipL = q.hipR = 55; q.kneeL = q.kneeR = -55; q.armL = q.armR = 26; q.elL = q.elR = -112; q.head = -3;
    } else if (name === "pushup") { // 발끝 기준으로 몸을 눕힌다. p 0→0.5 내려가고 0.5→1 올라온다
      q.side = true; q.d = (1 - Math.cos(TAU * p)) / 2; q.dy = 0;   // 0 = 위(팔 폄), 1 = 아래(팔꿈치 접음). 옆모습 전용 그림(pushupSide)
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  // ---------- 부품 ----------
  function leg(side, hip, knee, lift) {
    const [hx, hy] = side < 0 ? PIVOT.hipL : PIVOT.hipR;
    const r1 = side < 0 ? hip : -hip, r2 = side < 0 ? knee : -knee;
    return `<g transform="translate(${hx} ${hy - lift}) rotate(${r1})">` +
      `<rect x="-11" y="-6" width="22" height="36" rx="10" ${st(C.pants)}/>` +
      `<g transform="translate(0 ${PIVOT.knee}) rotate(${r2})">` +
        `<rect x="-11" y="-8" width="22" height="34" rx="10" ${st(C.pants)}/>` +
        `<ellipse cx="${side * 5}" cy="26" rx="21" ry="12" ${st(C.boot)}/>` +
        art(ln(`M-11 17 Q0 13 11 17`, C.hairLight, 3)) +
        art(`<ellipse cx="${side * 11}" cy="21" rx="6" ry="3" fill="${C.white}" opacity="0.3"/>`) +
      `</g></g>`;
  }

  // 앉은 자세에서 앞으로 뻗은 두 다리: 정면에서 보이는 부츠 밑창
  function soles() {
    return [-1, 1].map((sd) => `<g transform="translate(${sd * 34} -57) rotate(${sd * 8})">` +
      `<rect x="-12" y="-22" width="24" height="20" rx="8" ${st(C.pants)}/>` +
      `<ellipse cx="0" cy="4" rx="19" ry="24" ${st(C.boot)}/>` +
      art(`<ellipse cx="0" cy="6" rx="11" ry="15" fill="${C.hairLight}"/>` + ln("M-8 -2 h16 M-8 8 h16 M-7 18 h14", C.boot, 3)) + `</g>`).join("");
  }

  function wandSvg(side) {
    if (MODE === "sil") return `<line x1="0" y1="36" x2="${-side * 6}" y2="118" stroke="${C.line}" stroke-width="20" stroke-linecap="round"/>` +
      `<ellipse cx="${-side * 15}" cy="88" rx="11" ry="7" transform="rotate(${-side * 30} ${-side * 15} 88)" ${st(C.leaf)}/>`;
    return `<line x1="0" y1="36" x2="${-side * 6}" y2="118" stroke="${C.wand}" stroke-width="8" stroke-linecap="round"/>` +
      `<line x1="${-side * 1}" y1="44" x2="${-side * 5}" y2="110" stroke="#B07A50" stroke-width="2.5" stroke-linecap="round"/>` +
      `<ellipse cx="${-side * 15}" cy="88" rx="11" ry="7" transform="rotate(${-side * 30} ${-side * 15} 88)" ${st(C.leaf)}/>`;
  }

  function hand(side) {
    return `<ellipse cx="0" cy="44" rx="13" ry="12" ${st(C.skin)}/>` +
      `<ellipse cx="${-side * 11}" cy="38" rx="6" ry="7.5" ${st(C.skin)}/>` +
      art(ln(`M${side * 4} 50 q${side * 4} -3 ${side * 5} -9`, C.cheek, 2.5));
  }

  function arm(side, sh, el, wand) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const r1 = side < 0 ? sh : -sh, r2 = side < 0 ? el : -el;
    return `<g transform="translate(${x} ${y}) rotate(${r1})">` +
      `<path d="M-14 -8 L14 -8 L15 34 L-15 34 Z" ${st(C.robe)}/>` +
      `<g transform="translate(0 ${PIVOT.elbow}) rotate(${r2})">` +
        (wand ? wandSvg(side) : "") + hand(side) +
        `<path d="M-14 -8 L14 -8 L24 31 Q0 39 -24 31 Z" ${st(C.robe)}/>` +
        art(ln(`M-23 28 Q0 36 23 28`, C.star, 6)) +
        art(ln(`M${-side * 5} 0 Q${-side * 1} 14 ${-side * 8} 26`, C.robeDark, 3)) +
      `</g></g>`;
  }

  const ROBE_D = "M-40 -176 L40 -176 L78 -66 Q58 -54 38 -61 Q18 -51 0 -58 Q-18 -51 -38 -61 Q-58 -54 -78 -66 Z";
  const robeShade = () =>
    `<clipPath id="a2R"><path d="${ROBE_D}"/></clipPath><g clip-path="url(#a2R)">` +
    `<path d="M14 -176 L40 -176 L80 -64 Q50 -50 14 -50 Z" fill="#000" opacity="0.2"/>` +
    `<path d="M-40 -176 L40 -176 L48 -158 Q0 -146 -48 -158 Z" fill="#000" opacity="0.14"/></g>`;
  function body(shade) {
    let s = `<path d="${ROBE_D}" ${st(C.robe)}/>`;
    s += art(shade ? robeShade() : "");
    s += art(ln("M-74 -71 Q-56 -61 -38 -66 Q-18 -56 0 -63 Q18 -56 38 -66 Q56 -61 74 -71", C.star, 7)); // 물결 밑단 장식
    s += art(ln("M-18 -112 Q-24 -90 -30 -70 M24 -106 Q30 -88 34 -72 M-2 -104 Q0 -86 -2 -66", C.robeDark, 3.5)); // 주름
    s += art(`<path d="M-27 -176 L0 -150 L27 -176 Z" fill="#000" opacity="0.14"/>` + ln("M-31 -176 L0 -146 L31 -176", C.star, 7));
    s += art(`<rect x="-58" y="-121" width="116" height="13" rx="5" fill="${C.star}" stroke="${C.line}" stroke-width="4"/>` +
      `<rect x="-12" y="-125" width="24" height="21" rx="5" fill="${C.starDark}" stroke="${C.line}" stroke-width="4"/><rect x="-5" y="-119" width="10" height="9" rx="2" fill="${C.star}"/>`);
    s += art(`<g transform="rotate(-8 33 -89)"><rect x="18" y="-102" width="30" height="26" rx="3" fill="${C.robeLight}" stroke="${C.line}" stroke-width="4"/>` +
      ln("M22 -98 l6 0 M22 -82 l6 0 M40 -100 l6 0 M40 -84 l6 0", C.line, 3) + `</g>`);
    return s;
  }

  // ---------- 얼굴 ----------
  const both = (svgR, x, y) => `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y})">${svgR}</g>`; // 하이라이트 방향 유지
  const pair = (svgR, x, y) => `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  const bigEye = (ry = 20, star = false) =>
    `<ellipse rx="14" ry="${ry}" fill="${C.line}"/>` +
    `<ellipse cx="0" cy="${(ry * 0.32).toFixed(1)}" rx="10.5" ry="${(ry * 0.52).toFixed(1)}" fill="${C.iris}"/>` +
    `<ellipse cx="0" cy="${(ry * 0.5).toFixed(1)}" rx="6" ry="${(ry * 0.22).toFixed(1)}" fill="#B9A9F5"/>` +
    (star ? `<path d="M5 ${-ry * 0.42 - 8} L7 ${-ry * 0.42 - 2} L13 ${-ry * 0.42} L7 ${-ry * 0.42 + 2} L5 ${-ry * 0.42 + 8} L3 ${-ry * 0.42 + 2} L-3 ${-ry * 0.42} L3 ${-ry * 0.42 - 2} Z" fill="${C.white}"/>`
          : `<circle cx="5" cy="${(-ry * 0.4).toFixed(1)}" r="5.5" fill="${C.white}"/>`) +
    `<circle cx="-5" cy="${(ry * 0.42).toFixed(1)}" r="2.5" fill="${C.white}"/>`;
  const browPath = (d, w = 7) => ln(d, C.line, w);
  const FACES = {
    neutral: { eye: bigEye(), sym: true, brow: "M-12 0 Q0 -5 12 -2", browY: -284, mouth: "smile" },
    happy: { eye: ln("M-15 6 Q0 -14 15 6", C.line, 7), brow: "M-12 -2 Q0 -9 12 -4", browY: -288, mouth: "grin" },
    surprised: { eye: `<ellipse rx="15" ry="19" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><ellipse rx="7" ry="9" fill="${C.line}"/><circle cx="3" cy="-4" r="2.5" fill="${C.white}"/>`, sym: true, brow: "M-12 -4 Q0 -12 12 -6", browY: -298, mouth: "o" },
    sad: { eye: bigEye(17) + ln("M-15 -13 L14 -8", C.line, 5), brow: "M-12 -10 L12 2", browY: -282, mouth: "frown", tear: true },
    angry: { eye: `<path d="M-13 -2 L14 -11 L13 9 Q0 16 -12 10 Z" fill="${C.line}"/><path d="M-6 8 Q2 12 9 6 L10 9 Q1 15 -7 11 Z" fill="${C.iris}"/><circle cx="5" cy="-2" r="2.6" fill="${C.white}"/>`, brow: "M-16 6 L13 -10", browY: -276, browW: 8, mouth: "grit" },
    embarrassed: { eye: ln("M11 -11 L-9 0 L11 11", C.line, 6.5), brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -288, mouth: "wavy", sweat: true, blush: 0.95, hatch: true },
    sparkle: { eye: bigEye(21, true), sym: true, brow: "M-12 -4 Q0 -11 12 -5", browY: -292, mouth: "grin", sparkles: true },
    determined: { eye: bigEye(17) + ln("M-15 -14 L15 -9", C.line, 6), brow: "M-15 4 L13 -8", browY: -278, browW: 8, mouth: "flat" },
    cry: { eye: ln("M-15 -2 Q0 9 15 -2", C.line, 7), brow: "M-12 -10 L12 2", browY: -284, mouth: "wail", streams: true, blush: 0.9 },
    smug: { eye: bigEye(16) + `<path d="M-16 -16 L16 -16 L16 -3 Q0 -9 -16 -3 Z" fill="${C.skin}"/>` + ln("M-16 -4 Q0 -10 16 -4", C.line, 5.5), brow: "M-12 -2 Q2 -6 12 0", browY: -284, mouth: "smirk" },
  };

  function mouthSvg(kind) {
    const y = -204;
    switch (kind) {
      case 0: return ln(`M-10 ${y} L10 ${y}`, C.line, 6);
      case 1: return `<ellipse cx="0" cy="${y}" rx="11" ry="6" fill="${C.mouth}" stroke="${C.line}" stroke-width="5"/>`;
      case 2: return `<path d="M-14 ${y - 6} Q0 ${y - 10} 14 ${y - 6} Q16 ${y + 12} 0 ${y + 15} Q-16 ${y + 12} -14 ${y - 6} Z" fill="${C.mouth}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="${y + 9}" rx="8" ry="4" fill="${C.tongue}"/><path d="M-9 ${y - 7} h18 v4 q-9 2 -18 0 Z" fill="${C.white}"/>`;
      case "smile": return ln(`M-14 ${y - 4} Q0 ${y + 9} 14 ${y - 4}`, C.line, 6);
      case "grin": return `<path d="M-22 ${y - 8} Q0 ${y + 24} 22 ${y - 8} Z" fill="${C.mouth}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><path d="M-10 ${y + 6} Q0 ${y + 1} 10 ${y + 6} Q0 ${y + 12} -10 ${y + 6}" fill="${C.tongue}"/><path d="M-18 ${y - 7} L18 ${y - 7} L16 ${y - 2} Q0 ${y} -16 ${y - 2} Z" fill="${C.white}"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="10" ry="13" fill="${C.mouth}" stroke="${C.line}" stroke-width="5"/><ellipse cx="0" cy="${y + 5}" rx="5" ry="3" fill="${C.tongue}"/>`;
      case "frown": return ln(`M-14 ${y + 4} Q0 ${y - 8} 14 ${y + 4}`, C.line, 6);
      case "grit": return `<rect x="-19" y="${y - 9}" width="38" height="17" rx="6" fill="${C.white}" stroke="${C.line}" stroke-width="5"/>` + ln(`M-19 ${y - 1} L19 ${y - 1} M-7 ${y - 9} L-7 ${y + 8} M6 ${y - 9} L6 ${y + 8}`, C.line, 3);
      case "wavy": return ln(`M-18 ${y} q4.5 -6 9 0 t9 0 t9 0 t9 0`, C.line, 6);
      case "flat": return ln(`M-12 ${y} L12 ${y - 2}`, C.line, 6);
      case "wail": return `<path d="M-20 ${y - 6} Q-10 ${y - 12} 0 ${y - 7} Q10 ${y - 12} 20 ${y - 6} Q14 ${y + 18} 0 ${y + 18} Q-14 ${y + 18} -20 ${y - 6} Z" fill="${C.mouth}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="${y + 10}" rx="9" ry="4" fill="${C.tongue}"/>`;
      case "smirk": return ln(`M-12 ${y} Q4 ${y + 4} 16 ${y - 8}`, C.line, 6);
    }
    throw new Error("unknown mouth: " + kind);
  }

  const ear = (side) => `<circle cx="${side * 84}" cy="-246" r="15" ${st(C.skin)}/>` + art(ln(`M${side * 82} -254 q${side * 7} 8 0 15`, C.line, 3.5));
  const faceShade = () =>
    `<clipPath id="a2F"><circle cx="0" cy="-250" r="86"/></clipPath><g clip-path="url(#a2F)">` +
    `<circle cx="0" cy="-250" r="86" fill="#000" opacity="0.15"/><circle cx="-14" cy="-266" r="86" fill="${C.skin}"/></g>`;
  const HAIR_D = "M-90 -244 C-98 -352 98 -352 90 -244 Q84 -262 72 -268 Q70 -286 56 -294 Q50 -276 38 -270 Q34 -292 16 -302 Q14 -282 2 -274 Q-6 -296 -24 -300 Q-22 -280 -34 -270 Q-46 -290 -60 -292 Q-60 -274 -72 -266 Q-84 -262 -90 -244 Z";
  function hair() {
    return `<path d="${HAIR_D}" ${st(C.hair)}/>` +
      `<path d="M-91 -258 Q-98 -244 -90 -232 Q-86 -244 -80 -250 Z" ${st(C.hair)}/><path d="M91 -258 Q98 -244 90 -232 Q86 -244 80 -250 Z" ${st(C.hair)}/>` +
      art(ln("M-52 -312 Q-14 -326 30 -316", C.hairLight, 6) + ln("M42 -310 q9 3 15 10", C.hairLight, 5) + ln("M-14 -296 q-6 10 -10 18 M28 -290 q-3 9 -6 16", C.hairLight, 3));
  }

  const HAT_D = "M-76 -322 Q-58 -400 -12 -440 Q26 -472 72 -458 Q40 -436 30 -404 Q60 -362 76 -322 Z";
  function hat(shade) {
    const [bx, by] = PIVOT.hatBrim;
    let s = `<g transform="rotate(-6 ${bx} ${by})">` + `<path d="${HAT_D}" ${st(C.robe)}/>`;
    if (shade) s += art(`<clipPath id="a2H"><path d="${HAT_D}"/></clipPath><g clip-path="url(#a2H)">` +
      `<path d="M6 -322 L76 -322 Q60 -362 30 -404 Q40 -436 72 -458 Q34 -446 6 -400 Z" fill="#000" opacity="0.2"/></g>` +
      ln("M-58 -348 Q-44 -400 -10 -430", C.robeLight, 7, 'opacity="0.9"'));
    s += art(ln("M-26 -344 Q-20 -380 0 -410 M16 -344 Q24 -372 22 -398", C.robeDark, 3.5));
    s += art(`<path d="M-74 -330 Q0 -346 74 -330 L72 -343 Q0 -359 -72 -343 Z" fill="${C.star}" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/>`);
    s += art(`<rect x="-36" y="-394" width="24" height="22" rx="3" transform="rotate(10 -24 -383)" fill="${C.robeLight}" stroke="${C.line}" stroke-width="4"/>` +
      ln("M-33 -388 l5 1 M-30 -376 l5 1", C.line, 2.5, 'transform="rotate(10 -24 -383)"'));
    s += `<ellipse cx="0" cy="${by}" rx="122" ry="22" ${st(C.robe)}/>`;
    if (shade) s += art(`<clipPath id="a2B"><ellipse cx="0" cy="${by}" rx="122" ry="22"/></clipPath><g clip-path="url(#a2B)"><rect x="-130" y="${by}" width="260" height="30" fill="#000" opacity="0.22"/></g>`);
    s += art(ln(`M-104 ${by - 6} Q0 ${by - 20} 104 ${by - 6}`, C.robeLight, 4, 'opacity="0.85"'));
    return s + `</g>`;
  }

  function head(expr, mouth, eyeX, shade) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    let s = ear(-1) + ear(1) + `<circle cx="0" cy="-250" r="86" ${st(C.skin)}/>`;
    if (shade) s += art(faceShade());
    s += hair();
    if (MODE === "art") {
      const blush = f.blush || 0.55;
      s += `<ellipse cx="58" cy="-212" rx="16" ry="9" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-58" cy="-212" rx="16" ry="9" fill="${C.cheek}" opacity="${blush}"/>`;
      if (f.hatch) s += ln("M48 -218 l-4 9 M58 -218 l-4 9 M68 -218 l-4 9 M-64 -218 l-4 9 M-54 -218 l-4 9 M-44 -218 l-4 9", "#E08A84", 2.5);
      s += `<g transform="translate(${eyeX} 0)">` + (f.sym ? both(f.eye, 34, -240) : pair(f.eye, 34, -240)) +
        pair(browPath(f.brow, f.browW || 7), 34, f.browY) + mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>`;
      if (f.tear) s += `<path d="M-40 -222 q-7 12 0 16 q7 -4 0 -16 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>`;
      if (f.streams) s += `<path d="M-46 -232 Q-50 -200 -44 -168 L-34 -168 Q-40 -200 -36 -232 Z M46 -232 Q50 -200 44 -168 L34 -168 Q40 -200 36 -232 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3" opacity="0.95"/>`;
      if (f.sweat) s += `<path d="M80 -302 q-11 18 0 24 q11 -6 0 -24 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>`;
      if (f.sparkles) s += [[-104, -300, 1], [104, -280, 0.8]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill="${C.star}" stroke="${C.line}" stroke-width="3"/>`).join("");
    }
    return s + hat(shade);
  }

  function figure(o, q, wand) {
    const [nx, ny] = PIVOT.neck;
    let s = q.feetFront ? "" : leg(-1, q.hipL, q.kneeL, q.liftL) + leg(1, q.hipR, q.kneeR, q.liftR);
    if (q.armRBack) s += arm(1, q.armR, q.elR, wand);
    s += q.robeSy !== 1 ? `<g transform="translate(0 -176) scale(${(1 + (1 - q.robeSy) * 0.6).toFixed(3)} ${q.robeSy}) translate(0 176)">${body(o.shade)}</g>` : body(o.shade);
    if (q.feetFront) s += soles();
    s += arm(-1, q.armL, q.elL, false);
    if (!q.armRBack) s += arm(1, q.armR, q.elR, wand);
    return s + `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX, o.shade)}</g>`;
  }


  // ---------- 옆모습 팔굽혀펴기 (왼쪽을 본다, flip 하면 오른쪽). 원점 = 발끝이 닿은 바닥 ----------
  // 몸은 발끝을 축으로 곧게 기울고(위 21° ↔ 아래 11°), 손은 바닥에 고정, 팔은 2관절 IK로 접힌다.
  function pushupSide(o, d) {
    const R = Math.PI / 180, a = (24 - 11 * d) * R, K = Math.round(d * 1000); // K: 단계마다 clipPath id 를 달리한다(같은 id 가 문서에 여러 번이면 첫 정의만 쓰임)
    const u = [-Math.cos(a), -Math.sin(a)], n = [Math.sin(a), -Math.cos(a)];      // u: 발→머리, n: 등 쪽
    const add = (pt, v, k) => [pt[0] + v[0] * k, pt[1] + v[1] * k];
    const f = (pt) => `${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`;
    const ANK = [-22, -16], HIP = add(ANK, u, 90), SH = add(HIP, u, 105);
    const HAND = [-22 - 195 * Math.cos(24 * R) + 4, -12];                       // 손은 '위' 자세의 어깨 바로 아래에 고정
    const ik = (s0, t, l1, l2) => {                                               // 팔꿈치는 발 쪽(+x)으로 접힌다
      const dx = t[0] - s0[0], dy = t[1] - s0[1], D = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
      const base = Math.atan2(dy, dx), A = Math.acos((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D));
      const e1 = [s0[0] + l1 * Math.cos(base + A), s0[1] + l1 * Math.sin(base + A)], e2 = [s0[0] + l1 * Math.cos(base - A), s0[1] + l1 * Math.sin(base - A)];
      return e1[0] > e2[0] ? e1 : e2;
    };
    const capsule = (p1, p2, w, fill) => MODE === "sil"
      ? `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${C.line}" stroke-width="${w + SW_SIL - 2}" stroke-linecap="round"/>`
      : `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${C.line}" stroke-width="${w + SW_IN * 2}" stroke-linecap="round"/>` +
        `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
    const armSide = (off, sleeve, far) => {
      const s0 = add([SH[0] + off[0], SH[1] + off[1]], n, -6), t = [HAND[0] + off[0], HAND[1] + off[1]];
      const el = ik(s0, t, 40, 56), cuff = [el[0] + (t[0] - el[0]) * 0.72, el[1] + (t[1] - el[1]) * 0.72];
      let g = capsule(s0, el, 26, sleeve) + capsule(el, cuff, 30, sleeve);
      g += `<ellipse cx="${t[0].toFixed(1)}" cy="${(t[1] + 2).toFixed(1)}" rx="17" ry="10" ${st(far ? "#E9C7AE" : C.skin)}/>`;
      if (!far) g += art(`<line x1="${(cuff[0] - 14).toFixed(1)}" y1="${cuff[1].toFixed(1)}" x2="${(cuff[0] + 14).toFixed(1)}" y2="${cuff[1].toFixed(1)}" stroke="${C.star}" stroke-width="6" stroke-linecap="round"/>` +
        ln(`M${f(add(s0, u, -4))} Q${f(add(el, n, 4))} ${f(el)}`, C.robeDark, 3));
      return g;
    };
    const legSide = (off, pants, far) => {
      const h = [HIP[0] + off[0], HIP[1] + off[1]], k = [ANK[0] + off[0], ANK[1] + off[1]];
      return capsule(h, k, 24, pants) +
        `<ellipse cx="${(k[0] + 8).toFixed(1)}" cy="${(k[1] + 6).toFixed(1)}" rx="12" ry="19" transform="rotate(-38 ${(k[0] + 8).toFixed(1)} ${(k[1] + 6).toFixed(1)})" ${st(far ? "#1F1F38" : C.boot)}/>`;
    };
    let g = "";
    g += armSide([12, -3], C.robeDark, true) + legSide([12, -5], "#2E2E4C", true);   // 먼 쪽 팔·다리
    g += legSide([0, 0], C.pants, false);
    // 몸통(로브): 등선·배선, 엉덩이 쪽으로 늘어진 자락
    const b1 = add(add(HIP, n, 26), u, -10), b2 = add(SH, n, 30), f2 = add(SH, n, -24), f1 = add(add(HIP, n, -30), u, -8), hem = add(add(HIP, n, -4), u, -30);
    const TORSO = `M${f(b1)} Q${f(add(add(HIP, u, 52), n, 32))} ${f(b2)} Q${f(add(SH, u, 26))} ${f(f2)} Q${f(add(add(HIP, u, 52), n, -34))} ${f(f1)} Q${f(add(hem, n, -10))} ${f(hem)} Q${f(add(hem, n, 16))} ${f(b1)} Z`;
    g += `<path d="${TORSO}" ${st(C.robe)}/>`;
    if (o.shade) g += art(`<clipPath id="a2P${K}"><path d="${TORSO}"/></clipPath><g clip-path="url(#a2P${K})"><path d="M${f(add(HIP, n, -6))} L${f(add(SH, n, -4))} L${f(add(SH, n, -40))} L${f(add(HIP, n, -46))} Z" fill="#000" opacity="0.2"/></g>`);
    const bl = add(HIP, u, 30);
    g += art(`<line x1="${f(add(bl, n, 28)).split(" ")[0]}" y1="${f(add(bl, n, 28)).split(" ")[1]}" x2="${f(add(bl, n, -28)).split(" ")[0]}" y2="${f(add(bl, n, -28)).split(" ")[1]}" stroke="${C.line}" stroke-width="16" stroke-linecap="round"/>` +
      `<line x1="${f(add(bl, n, 27)).split(" ")[0]}" y1="${f(add(bl, n, 27)).split(" ")[1]}" x2="${f(add(bl, n, -27)).split(" ")[0]}" y2="${f(add(bl, n, -27)).split(" ")[1]}" stroke="${C.star}" stroke-width="8" stroke-linecap="round"/>` +
      ln(`M${f(add(add(HIP, u, 56), n, 18))} L${f(add(add(SH, u, -10), n, 20))} M${f(add(add(HIP, u, 60), n, -10))} L${f(add(add(SH, u, -14), n, -12))}`, C.robeDark, 3.5) +
      `<g transform="translate(${f(add(add(HIP, u, 58), n, 4))}) rotate(${(-a / R).toFixed(1)})"><rect x="-14" y="-12" width="28" height="24" rx="3" fill="${C.robeLight}" stroke="${C.line}" stroke-width="4"/></g>` +
      ln(`M${f(add(SH, n, 28))} Q${f(add(add(SH, u, 14), n, 8))} ${f(add(SH, n, -20))}`, C.star, 7));
    g += armSide([0, 0], C.robe, false);
    // 머리(옆모습): 어깨 앞·위. 얼굴은 왼쪽
    const HC = add(add(SH, u, 78), n, 30), x = HC[0], y = HC[1];
    g += capsule(add(SH, n, 6), add(add(SH, u, 40), n, 18), 30, C.skin);   // 목
    const fx = FACES[o.expression] || FACES.neutral;
    let hd = `<circle cx="${(x + 30).toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="15" ${st(C.skin)}/>`;   // 귀(뒤쪽)
    hd += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="80" ${st(C.skin)}/>`;
    if (o.shade) hd += art(`<clipPath id="a2Q${K}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="80"/></clipPath><path d="M${x - 80} ${y} a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0 Z M${x - 92} ${y - 14} a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0 Z" fill-rule="evenodd" fill="#000" opacity="0.15" clip-path="url(#a2Q${K})"/>`);
    hd += `<path d="M${x - 62} ${y - 46} A82 82 0 0 1 ${x + 80} ${y + 18} Q${x + 60} ${y + 8} ${x + 50} ${y - 12} Q${x + 40} ${y + 2} ${x + 26} ${y - 22} Q${x + 8} ${y - 14} ${x - 8} ${y - 40} Q${x - 24} ${y - 28} ${x - 36} ${y - 50} Q${x - 48} ${y - 36} ${x - 62} ${y - 46} Z" ${st(C.hair)}/>`;
    hd += art(ln(`M${x - 24} ${y - 70} Q${x + 14} ${y - 82} ${x + 46} ${y - 62}`, C.hairLight, 6));
    if (MODE === "art") {
      const ex = x - 40, ey = y + 2;
      hd += `<ellipse cx="${ex + 8}" cy="${ey + 30}" rx="15" ry="9" fill="${C.cheek}" opacity="${fx.blush || 0.6}"/>`;
      hd += `<g transform="translate(${ex} ${ey}) scale(0.82 1)">${fx.eye}</g>`;
      hd += `<g transform="translate(${ex} ${ey + fx.browY + 240}) scale(0.82 1)">${browPath(fx.brow, fx.browW || 7)}</g>`;
      hd += `<g transform="translate(${ex - 20} ${ey + 40}) scale(0.72) translate(0 204)">${mouthSvg(o.mouth === null || o.mouth === undefined ? fx.mouth : o.mouth)}</g>`;
      if (fx.sweat || d > 0.6) hd += `<path d="M${x + 44} ${y - 40} q-9 15 0 20 q9 -5 0 -20 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3.5"/>`;
      if (fx.streams || fx.tear) hd += `<path d="M${ex + 2} ${ey + 16} q-6 11 0 15 q6 -4 0 -15 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>`;
    }
    // 모자(옆모습): 챙 + 뒤로 휘는 원뿔
    const bx = x + 6, by = y - 64;
    let hat = `<g transform="rotate(-8 ${bx} ${by})">`;
    const CONE = `M${bx - 66} ${by} Q${bx - 40} ${by - 88} ${bx + 14} ${by - 124} Q${bx + 64} ${by - 142} ${bx + 98} ${by - 120} Q${bx + 56} ${by - 112} ${bx + 44} ${by - 78} Q${bx + 62} ${by - 38} ${bx + 74} ${by} Z`;
    hat += `<path d="${CONE}" ${st(C.robe)}/>`;
    if (o.shade) hat += art(`<clipPath id="a2C${K}"><path d="${CONE}"/></clipPath><path d="M${bx + 8} ${by} L${bx + 80} ${by} L${bx + 80} ${by - 150} L${bx + 18} ${by - 120} Z" fill="#000" opacity="0.18" clip-path="url(#a2C${K})"/>` + ln(`M${bx - 48} ${by - 26} Q${bx - 30} ${by - 82} ${bx + 4} ${by - 112}`, C.robeLight, 6));
    hat += art(`<path d="M${bx - 70} ${by - 6} Q${bx} ${by - 18} ${bx + 76} ${by - 6} L${bx + 74} ${by - 20} Q${bx} ${by - 32} ${bx - 66} ${by - 20} Z" fill="${C.star}" stroke="${C.line}" stroke-width="4"/>` +
      `<rect x="${bx - 30}" y="${by - 72}" width="22" height="20" rx="3" transform="rotate(12 ${bx - 19} ${by - 62})" fill="${C.robeLight}" stroke="${C.line}" stroke-width="4"/>`);
    hat += `<ellipse cx="${bx}" cy="${by}" rx="118" ry="17" ${st(C.robe)}/>`;
    hat += art(ln(`M${bx - 100} ${by - 4} Q${bx} ${by - 16} ${bx + 100} ${by - 4}`, C.robeLight, 4, 'opacity="0.85"'));
    hat += `</g>`;
    return g + hd + hat;
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2), wand, x, y, scale, flip, shade(기본 true)
  function svg(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, wand: false, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const wand = o.wand || o.pose === "cast" || o.pose === "carve";
    MODE = "sil"; const sil = q.side ? pushupSide(o, q.d) : figure(o, q, wand);
    MODE = "art"; const col = q.side ? pushupSide(o, q.d) : figure(o, q, wand);
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale}) scale(${q.sx} ${q.sy}) rotate(${q.rot})">${sil}${col}</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1, flip: false }, opts);
    const q = pose(o.pose, clamp01(o.p));
    if (o.pose === "pushup") return `<ellipse cx="${o.x - 150 * o.scale * (o.flip ? -1 : 1)}" cy="${o.y}" rx="${185 * o.scale}" ry="${13 * o.scale}" fill="#000" opacity="0.18"/>`;
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200), wide = o.pose === "sit" ? 1.35 : o.pose === "crouch" ? 1.15 : 1;
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${90 * k * wide * o.scale}" ry="${14 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  root.Adam = root.MainCharacter = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 470 };
})(typeof window !== "undefined" ? window : globalThis);
