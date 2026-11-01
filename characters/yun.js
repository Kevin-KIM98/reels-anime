// Yun (12살 견습 검객 소녀) — Pocket Shorts · Wuxia Tales 고정 출연진. 작업지시서 6장, docs/shorts/wuxia-tales.md.
// Adam과 같은 좌표·관절·opts 규칙(arm 각도 +가 몸 바깥쪽). Yun.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 키(발~상투 끝) 약 380.
// 상징: 높이 묶은 머리 + 옥색 머리끈, 옥색 무복(교차 깃) + 주홍 허리띠, 목검. 의욕은 천하제일, 실력은 아직.
// 피할 것: 유명 작품 여전사·공주 캐릭터의 의상·머리 모양, 유명 검법·문파 이름.
(function (root) {
  const C = {
    robe: "#4FA58E", robeDark: "#3B8571", collar: "#F4F1E6", sash: "#E0603A", sashDark: "#B8482A",
    pants: "#33364A", shoe: "#2B2D3A", hair: "#2B2735", hairLight: "#4A4458", ribbon: "#4FA58E",
    line: "#22223B", skin: "#F8DCC6", cheek: "#F2A49A", mouth: "#6B2A3A", tongue: "#E8828A", white: "#FFFFFF",
    eye: "#8A5A2B", eyeLight: "#C9925A", wood: "#B07A4A", woodDark: "#8C5A3C", slash: "#FFFFFF", tear: "#8FD3FF",
  };
  const SW = 5;
  const PIVOT = {
    neck: [0, -180], shoulderL: [-40, -166], shoulderR: [40, -166],
    hipL: [-17, -70], hipR: [17, -70],
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "determined", "cry"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "run", "guard", "slash", "salute"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 기운 넘치는 아이라 기본 자세에서 가슴을 펴고(armL·armR 조금 바깥) 한 발에 무게.
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, sx: 1, sy: 1, armL: 10, armR: 10, liftL: 0, liftR: 0, head: 0, eyeX: 0, lean: 0, sword: 0, blade: 0, arc: 0, salute: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 6;
      q.liftL = Math.max(0, w) * 14;
      q.liftR = Math.max(0, -w) * 14;
      q.armL = 12 + w * 14;
      q.armR = 12 - w * 14;
      q.head = w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "run") {
      const w = Math.sin(TAU * 2 * p);
      q.dy = -Math.abs(w) * 16;
      q.liftL = Math.max(0, w) * 30;
      q.liftR = Math.max(0, -w) * 30;
      q.armL = 24 + w * 34;
      q.armR = 24 - w * 34;
      q.lean = 10;
      q.head = -4;
    } else if (name === "wave") {
      q.armR = 120 + Math.sin(TAU * 2 * p) * 16;
      q.head = 4;
    } else if (name === "look") {
      q.head = s * 8;
      q.eyeX = s * 9;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.sy = 1 - 0.12 * k; q.armL = q.armR = 8 + 20 * k;
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -150 * 4 * u * (1 - u); q.armL = q.armR = 125; q.liftL = q.liftR = 12;
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.sy = 1 - 0.1 * k; q.armL = q.armR = 30;
      }
      q.sx = 1 + (1 - q.sy) * 0.5;
    } else if (name === "guard") { // 목검을 비스듬히 세우고 버티기(조금 떨림 없음 — 겁은 없다)
      q.armR = 62;
      q.armL = 34;
      q.blade = -96;
      q.liftL = 6;
      q.dy = 0;
      q.sword = 1;
    } else if (name === "slash") { // 0~0.3 치켜들기 → 0.3~0.5 내려베기(흰 호) → 멈춤
      const up = easeOut(clamp01(p / 0.3)), down = easeOut(clamp01((p - 0.3) / 0.2));
      q.armR = 10 + 146 * up - 116 * down;
      q.armL = 22 + 20 * up;
      q.head = -4 * up + 6 * down;
      q.liftL = 12 * down;
      q.arc = down * (1 - clamp01((p - 0.6) / 0.3));
      q.dy = 0;
      q.sword = 1;
    } else if (name === "salute") { // 포권: 가슴 앞에서 주먹을 손바닥으로 감싼다
      const k = easeOut(clamp01(p / 0.35));
      q.armL = q.armR = 10 - 44 * k;
      q.salute = k;
      q.head = 6 * k;
      q.dy = 0;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; }
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 11}" y="-74" width="22" height="62" rx="8" ${st(C.pants)}/>` +
      `<path d="M${hx - 13} -30 L${hx + 13} -30 L${hx + 12} -18 L${hx - 12} -18 Z" fill="${C.collar}" stroke="${C.line}" stroke-width="4"/>` + // 각반
      `<ellipse cx="${hx + (hx < 0 ? -5 : 5)}" cy="-10" rx="20" ry="11" ${st(C.shoe)}/></g>`;
  }

  // 넓은 소매 팔
  function arm(side, angle, extra = "") {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` + extra +
      `<path d="M-13 -6 L13 -6 L22 50 Q0 58 -22 50 Z" ${st(C.robe)}/>` +
      `<path d="M-21 44 Q0 52 21 44" fill="none" stroke="${C.robeDark}" stroke-width="6" stroke-linecap="round"/>` +
      `<ellipse cx="${-side * 10.2}" cy="60.6" rx="5.5" ry="7.2" ${st(C.skin)}/><circle cx="0" cy="66" r="12" ${st(C.skin)}/></g>`;
  }
  const swordSvg = (bladeDeg) => `<g transform="rotate(${bladeDeg} 0 66)"><rect x="-7" y="70" width="14" height="128" rx="6" ${st(C.wood, 'stroke-width="5.5"')}/>` +
    `<rect x="-22" y="78" width="44" height="12" rx="5" ${st(C.woodDark, 'stroke-width="5"')}/><path d="M0 92 L0 190" stroke="${C.woodDark}" stroke-width="2.5"/></g>`;

  const ROBE = "M-38 -184 L38 -184 L60 -62 Q0 -50 -60 -62 Z";
  function body() {
    return `<path d="${ROBE}" ${st(C.robe)}/>` +
      `<path d="M-20 -184 L16 -120 M20 -184 L-4 -146" fill="none" stroke="${C.collar}" stroke-width="9" stroke-linecap="round"/>` + // 교차 깃
      `<path d="M-20 -184 L16 -120" fill="none" stroke="${C.line}" stroke-width="2.5" stroke-dasharray="0" opacity="0.5"/>` +
      `<rect x="-46" y="-122" width="92" height="18" rx="6" ${st(C.sash)}/>` +
      `<path d="M26 -106 l8 30 l-12 -2 Z M30 -106 l-4 34 l-10 -6 Z" ${st(C.sashDark, 'stroke-width="4"')}/>` + // 허리띠 매듭 끝
      `<path d="M-58 -70 Q0 -60 58 -70" fill="none" stroke="${C.robeDark}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M-24 -96 Q-30 -82 -36 -68 M28 -150 Q32 -136 34 -126" fill="none" stroke="${C.robeDark}" stroke-width="3.5" stroke-linecap="round"/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const eye = (ry = 14) =>
    `<ellipse cx="0" cy="0" rx="10" ry="${ry}" fill="${C.line}"/><ellipse cx="0" cy="${(ry * 0.32).toFixed(1)}" rx="7.4" ry="${(ry * 0.52).toFixed(1)}" fill="${C.eye}"/><ellipse cx="0" cy="${(ry * 0.5).toFixed(1)}" rx="4" ry="${(ry * 0.2).toFixed(1)}" fill="${C.eyeLight}"/><circle cx="3.5" cy="-5" r="4" fill="${C.white}"/><circle cx="-3" cy="4.5" r="2" fill="${C.white}"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="7" stroke-linecap="round"/>`;
  const tearPath = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 q-7 12 0 16 q7 -4 0 -16 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>`;
  const shut = `<path d="M-13 3 Q0 -9 13 3" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`;

  const FACES = {
    neutral: { eye: eye(), brow: "M-12 0 L12 -4", browY: -290, mouth: "smile" },
    happy: { eye: shut, brow: "M-12 -2 Q0 -8 12 -4", browY: -292, mouth: "grin" },
    surprised: { eye: `<circle r="16" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><circle r="6.5" fill="${C.line}"/>`, brow: "M-12 -4 Q0 -12 12 -6", browY: -302, mouth: "o" },
    sad: { eye: eye(12), brow: "M-12 -9 L12 2", browY: -288, mouth: "frown", tears: 1 },
    angry: { eye: `<path d="M-12 2 L12 -6 L10 10 Q0 15 -10 10 Z" fill="${C.line}"/><circle cx="2" cy="4" r="3.2" fill="${C.eye}"/>`, brow: "M-14 4 L12 -10", browY: -284, mouth: "shout" },
    embarrassed: { eye: `<path d="M10 -10 L-8 0 L10 10" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -294, mouth: "wavy", sweat: true, blush: 0.95 },
    determined: { eye: eye(12) + `<path d="M-13 -11 L13 -14" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`, brow: "M-14 3 L12 -9", browY: -286, mouth: "set" },
    cry: { eye: shut, brow: "M-12 -10 L12 2", browY: -286, mouth: "wail", tears: 2, blush: 0.9 },
  };
  function mouthSvg(kind) {
    const y = -214;
    switch (kind) {
      case 0: return `<path d="M-9 ${y} L9 ${y}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="10" ry="6" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="13" ry="12" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 8}" rx="7" ry="4" fill="${C.tongue}"/>`;
      case "smile": return `<path d="M-12 ${y - 4} Q0 ${y + 7} 12 ${y - 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "grin": return `<path d="M-20 ${y - 8} Q0 ${y + 20} 20 ${y - 8} Z" ${st(C.mouth, 'stroke-width="5"')}/><path d="M-9 ${y + 5} Q0 ${y} 9 ${y + 5} Q0 ${y + 10} -9 ${y + 5}" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="9" ry="12" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case "frown": return `<path d="M-12 ${y + 4} Q0 ${y - 7} 12 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "shout": return `<path d="M-16 ${y - 6} L16 ${y - 6} Q12 ${y + 14} 0 ${y + 14} Q-12 ${y + 14} -16 ${y - 6} Z" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case "wavy": return `<path d="M-16 ${y} q4 -6 8 0 t8 0 t8 0 t8 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "set": return `<path d="M-12 ${y} L12 ${y - 2}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "wail": return `<path d="M-20 ${y + 10} Q-16 ${y - 16} 0 ${y - 16} Q16 ${y - 16} 20 ${y + 10} Q0 ${y + 4} -20 ${y + 10} Z" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 4}" rx="9" ry="4" fill="${C.tongue}"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  // 높이 묶은 머리: 정수리 상투 + 옥색 머리끈 + 뒤로 넘실대는 꼬리머리(왼쪽 뒤로)
  function hairBack() {
    return `<path d="M4 -372 Q96 -382 120 -300 Q132 -250 112 -196 Q104 -186 98 -196 Q108 -250 92 -300 Q72 -350 4 -350 Z" ${st(C.hair)}/>` + // 꼬리머리(상투에서 오른쪽 뒤로)
      `<path d="M98 -330 Q116 -290 112 -240" fill="none" stroke="${C.hairLight}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-92 -258 C-100 -366 100 -366 92 -258 L90 -214 Q60 -206 44 -216 L-44 -216 Q-60 -206 -90 -214 Z" ${st(C.hair)}/>`;
  }
  function hairFront() {
    return `<circle cx="-6" cy="-356" r="26" ${st(C.hair)}/>` + // 상투
      `<path d="M-30 -340 Q-6 -326 18 -340" fill="none" stroke="${C.line}" stroke-width="16" stroke-linecap="round"/><path d="M-30 -340 Q-6 -326 18 -340" fill="none" stroke="${C.ribbon}" stroke-width="9" stroke-linecap="round"/>` +
      `<path d="M20 -338 q22 6 30 26 l-12 2 q-6 -14 -20 -20 Z M22 -334 q30 -2 42 14 l-12 4 q-10 -10 -26 -12 Z" ${st(C.ribbon, 'stroke-width="4"')}/>` + // 리본 끈
      `<path d="M-84 -262 C-88 -344 88 -344 84 -262 Q72 -294 40 -298 Q20 -278 0 -290 Q-24 -276 -42 -296 Q-72 -292 -84 -262 Z" ${st(C.hair)}/>` +
      `<path d="M-84 -262 Q-92 -226 -80 -200 Q-72 -228 -70 -256 Z M84 -262 Q92 -226 80 -200 Q72 -228 70 -256 Z" ${st(C.hair)}/>` + // 옆머리
      `<path d="M-40 -322 Q-10 -334 24 -326" fill="none" stroke="${C.hairLight}" stroke-width="7" stroke-linecap="round"/>`;
  }

  function head(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.55;
    let tears = "";
    if (f.tears === 1) tears = tearPath(-40, -238);
    if (f.tears === 2) tears = `<path d="M-40 -246 q-6 40 -2 70 M40 -246 q6 40 2 70" fill="none" stroke="${C.tear}" stroke-width="10" stroke-linecap="round"/>` + tearPath(-58, -208, 1.2) + tearPath(58, -204, 1.2);
    return hairBack() +
      `<circle cx="0" cy="-256" r="82" ${st(C.skin)}/>` +
      hairFront() +
      `<ellipse cx="50" cy="-226" rx="15" ry="8.5" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-50" cy="-226" rx="15" ry="8.5" fill="${C.cheek}" opacity="${blush}"/>` +
      `<g transform="translate(${eyeX} 0)">` + pair(f.eye, 31, -252) + pair(brow(f.brow), 31, f.browY) +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>` + tears +
      (f.sweat ? `<path d="M76 -304 q-11 18 0 24 q11 -6 0 -24 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>` : "");
  }

  // 포권(가슴 앞 주먹 + 손바닥)
  const saluteSvg = (k) => k ? `<g opacity="${clamp01(k * 1.4).toFixed(2)}"><circle cx="4" cy="-140" r="15" ${st(C.skin)}/><path d="M-14 -158 L-8 -124 Q-2 -118 4 -124 L0 -158 Z" ${st(C.skin, 'stroke-width="4.5"')}/></g>` : "";
  // 내려벤 흰 호(몸 좌표, 오른쪽 위→아래)
  const arcSvg = (a) => a ? `<path d="M70 -330 Q200 -230 150 -40" fill="none" stroke="${C.slash}" stroke-width="18" stroke-linecap="round" opacity="${(0.85 * a).toFixed(2)}"/>` : "";

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), sword(목검; guard·slash 는 자동), x, y, scale, flip, shade
  const shadeOverlay = (q, nx, ny) => `<clipPath id="yuB"><path d="${ROBE}"/></clipPath><g clip-path="url(#yuB)"><path d="M13 -184 L38 -184 L60 -62 L13 -62 Z" fill="#000" opacity="0.2"/><path d="M-38 -184 L38 -184 L42 -168 Q0 -156 -42 -168 Z" fill="#000" opacity="0.14"/></g>` +
    `<g transform="rotate(${q.head} ${nx} ${ny})"><clipPath id="yuF"><circle cx="0" cy="-256" r="82"/></clipPath><path d="M-82 -256 a82 82 0 1 0 164 0 a82 82 0 1 0 -164 0 Z M-95.4 -271.2 a82 82 0 1 0 164 0 a82 82 0 1 0 -164 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#yuF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, sword: false, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sx = o.scale * (o.flip ? -1 : 1);
    const sword = o.sword || q.sword === 1;
    const upper = body() + arm(-1, q.armL) + arm(1, q.armR, sword ? swordSvg(q.blade) : "") + saluteSvg(q.salute) +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX)}</g>` + (o.shade ? shadeOverlay(q, nx, ny) : "");
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale}) scale(${q.sx} ${q.sy})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      `<g transform="rotate(${q.lean} 0 -70)">${upper}</g>` + "<!--L-->" + arcSvg(q.arc) + "<!--/L-->" + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${86 * k * o.scale}" ry="${14 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  const T25 = "0 " + Array(24).fill(1).join(" ");
  const olf = (id, sigma) => `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">` +
    `<feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>` +
    `<feGaussianBlur in="a" stdDeviation="${sigma}" result="b"/><feComponentTransfer in="b" result="d"><feFuncA type="discrete" tableValues="${T25}"/></feComponentTransfer>` +
    `<feFlood flood-color="#22223B"/><feComposite in2="d" operator="in" result="o"/>` +
    `<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const OUTLINE = `<defs>${olf("chOL", 4)}${olf("chOL2", 1.6)}</defs>`;
  function svg(opts = {}) {
    const raw = svgRaw(opts), i = raw.indexOf(">") + 1, inner = raw.slice(i, raw.length - 4);
    const out = inner.split(/<!--\/?L-->/).map((seg, k) => (seg ? `<g filter="url(#${k % 2 ? "chOL2" : "chOL"})">${seg}</g>` : "")).join("");
    return raw.slice(0, i) + OUTLINE + out + `</g>`;
  }

  root.Yun = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 380 };
})(typeof window !== "undefined" ? window : globalThis);
