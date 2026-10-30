// Adam (7살 몸) — 모든 장면이 공유하는 캐릭터 정의. 작업지시서 6장.
// Adam.svg(opts)는 opts만으로 결정되는 순수 함수다(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 키(발~모자 끝) 약 470.
(function (root) {
  const C = {
    robe: "#7B5CD6", robeLight: "#9A82E6", star: "#FFD166", line: "#22223B",
    hair: "#22223B", skin: "#FFE0C7", cheek: "#F4A7A0", pants: "#3A3A5C",
    mouth: "#6B2A3A", tongue: "#E8828A", white: "#FFFFFF", wand: "#8C5A3C", leaf: "#7FBF6A",
  };
  const SW = 8; // 외곽선 두께
  const PIVOT = {
    neck: [0, -170], shoulderL: [-44, -156], shoulderR: [44, -156],
    hipL: [-20, -66], hipR: [20, -66], hatBrim: [0, -318],
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "cast", "carve"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작: 위상 p(0~1)를 관절 값으로 바꾼다. arm 각도는 +가 몸 바깥쪽.
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, sx: 1, sy: 1, armL: 8, armR: 8, liftL: 0, liftR: 0, head: 0, eyeX: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 6;
      q.liftL = Math.max(0, w) * 14;
      q.liftR = Math.max(0, -w) * 14;
      q.armL = 10 + w * 12;
      q.armR = 10 - w * 12;
      q.head = w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") {
      q.armR = 112 + Math.sin(TAU * 2 * p) * 15;
      q.head = 4;
    } else if (name === "look") {
      q.head = s * 8;
      q.eyeX = s * 9;
    } else if (name === "jump") {
      if (p < 0.2) { // 웅크리기
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.sy = 1 - 0.12 * k; q.armL = q.armR = 8 + 20 * k;
      } else if (p < 0.8) { // 공중
        const u = (p - 0.2) / 0.6;
        q.dy = -140 * 4 * u * (1 - u); q.armL = q.armR = 125; q.liftL = q.liftR = 10;
      } else { // 착지
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.sy = 1 - 0.1 * k; q.armL = q.armR = 30;
      }
      q.sx = 1 + (1 - q.sy) * 0.5;
    } else if (name === "cast") { // 주문 외우기: 0~0.3 지팡이를 들어 올리고, 이후 떨며 버틴다
      const k = easeOut(clamp01(p / 0.3));
      q.armR = 8 + 127 * k + (p > 0.3 ? Math.sin(TAU * 6 * p) * 3 : 0);
      q.armL = 8 + 32 * k;
      q.head = -3 * k;
      q.dy = 0;
    } else if (name === "carve") { // 새기기: 오른쪽 벽을 지팡이로 긁는다
      q.armR = 85 + Math.sin(TAU * 4 * p) * 15;
      q.head = 6;
      q.eyeX = 8;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) {
    const y = -lift;
    return `<g transform="translate(0 ${y})">` +
      `<rect x="${hx - 11}" y="-72" width="22" height="62" rx="8" ${st(C.pants)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -5 : 5)}" cy="-10" rx="21" ry="12" ${st(C.line)}/></g>`;
  }

  function arm(side, angle, wand) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    const stick = wand
      ? `<line x1="0" y1="62" x2="${-side * 6}" y2="140" stroke="${C.line}" stroke-width="16" stroke-linecap="round"/>` +
        `<line x1="0" y1="62" x2="${-side * 6}" y2="140" stroke="${C.wand}" stroke-width="7" stroke-linecap="round"/>` +
        `<ellipse cx="${-side * 14}" cy="112" rx="9" ry="5" transform="rotate(${-side * 30} ${-side * 14} 112)" ${st(C.leaf, 'stroke-width="4"')}/>`
      : "";
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` + stick +
      `<path d="M-13 -6 L13 -6 L22 56 Q0 66 -22 56 Z" ${st(C.robe)}/>` +
      `<path d="M-21 50 Q0 60 21 50" fill="none" stroke="${C.star}" stroke-width="6" stroke-linecap="round"/>` +
      `<circle cx="0" cy="70" r="13" ${st(C.skin)}/></g>`;
  }

  // 셀 셰이딩: 로브 오른쪽·목 아래 그림자 면 (clipPath 는 로컬 좌표라 인스턴스마다 같은 id 를 써도 된다)
  const ROBE_D = "M-40 -174 L40 -174 L80 -62 Q0 -48 -80 -62 Z";
  const robeShade = () =>
    `<clipPath id="adR"><path d="${ROBE_D}"/></clipPath><g clip-path="url(#adR)">` +
    `<path d="M14 -174 L40 -174 L80 -62 Q50 -50 14 -50 Z" fill="#000" opacity="0.2"/>` +
    `<path d="M-40 -174 L40 -174 L48 -158 Q0 -146 -48 -158 Z" fill="#000" opacity="0.14"/></g>`;
  function body(shade = false) {
    return `<path d="${ROBE_D}" ${st(C.robe)}/>` + (shade ? robeShade() : "") +
      `<path d="M-74 -72 Q0 -60 74 -72" fill="none" stroke="${C.star}" stroke-width="7" stroke-linecap="round"/>` +
      `<rect x="-60" y="-118" width="120" height="12" rx="5" fill="${C.star}" stroke="${C.line}" stroke-width="5"/>` +
      `<path d="M-30 -174 L0 -146 L30 -174" fill="none" stroke="${C.star}" stroke-width="7" stroke-linejoin="round"/>` +
      // 가난한 시골 마법사: 기운 천 조각
      `<rect x="18" y="-100" width="30" height="26" rx="3" transform="rotate(-8 33 -87)" fill="${C.robeLight}" stroke="${C.line}" stroke-width="4"/>` +
      `<path d="M22 -96 l6 0 M22 -80 l6 0 M40 -98 l6 0 M40 -82 l6 0" stroke="${C.line}" stroke-width="3" transform="rotate(-8 33 -87)"/>`;
  }

  // 표정 부품: 오른쪽(+x) 기준으로 그리고 왼쪽은 좌우 반전한다.
  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const dotEye = (ry = 13) =>
    `<ellipse cx="0" cy="0" rx="9" ry="${ry}" fill="${C.line}"/><circle cx="3" cy="-5" r="3.5" fill="${C.white}"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`;

  const FACES = {
    neutral: { eye: dotEye(), brow: "M-12 0 L12 -2", browY: -276, mouth: "smile" },
    happy: { eye: `<path d="M-14 4 Q0 -12 14 4" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`, brow: "M-12 -2 Q0 -8 12 -4", browY: -280, mouth: "grin" },
    surprised: { eye: `<circle r="16" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><circle r="7" fill="${C.line}"/>`, brow: "M-12 -4 Q0 -12 12 -6", browY: -290, mouth: "o" },
    sad: { eye: dotEye(10) + `<path d="M-13 -12 L12 -6" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`, brow: "M-12 -10 L12 2", browY: -276, mouth: "frown", tear: true },
    angry: { eye: `<path d="M-11 2 L11 -6 L9 9 Q0 14 -9 9 Z" fill="${C.line}"/>`, brow: "M-14 4 L12 -10", browY: -270, mouth: "grit" },
    embarrassed: { eye: `<path d="M10 -10 L-8 0 L10 10" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -284, mouth: "wavy", sweat: true, blush: 0.95 },
  };

  function mouthSvg(kind) {
    const y = -206;
    switch (kind) {
      case 0: return `<path d="M-10 ${y} L10 ${y}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="11" ry="6" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="14" ry="13" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 9}" rx="8" ry="4" fill="${C.tongue}"/>`;
      case "smile": return `<path d="M-14 ${y - 4} Q0 ${y + 8} 14 ${y - 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "grin": return `<path d="M-22 ${y - 8} Q0 ${y + 22} 22 ${y - 8} Z" ${st(C.mouth, 'stroke-width="5"')}/><path d="M-10 ${y + 6} Q0 ${y + 1} 10 ${y + 6} Q0 ${y + 11} -10 ${y + 6}" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="10" ry="13" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case "frown": return `<path d="M-14 ${y + 4} Q0 ${y - 8} 14 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "grit": return `<rect x="-18" y="${y - 9}" width="36" height="16" rx="5" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><path d="M-18 ${y - 1} L18 ${y - 1} M-6 ${y - 9} L-6 ${y + 7} M6 ${y - 9} L6 ${y + 7}" stroke="${C.line}" stroke-width="3"/>`;
      case "wavy": return `<path d="M-18 ${y} q4.5 -6 9 0 t9 0 t9 0 t9 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  // 셀 셰이딩: 얼굴 오른쪽 아래 초승달 그림자(어두운 원 위에 왼쪽 위로 비킨 밝은 원)
  const faceShade = () =>
    `<clipPath id="adF"><circle cx="0" cy="-250" r="86"/></clipPath><g clip-path="url(#adF)">` +
    `<circle cx="0" cy="-250" r="86" fill="#000" opacity="0.17"/><circle cx="-14" cy="-266" r="86" fill="${C.skin}"/></g>`;
  function head(expr, mouth, eyeX, shade = false) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.55;
    return (
      `<circle cx="-84" cy="-246" r="15" ${st(C.skin)}/><circle cx="84" cy="-246" r="15" ${st(C.skin)}/>` +
      `<circle cx="0" cy="-250" r="86" ${st(C.skin)}/>` + (shade ? faceShade() : "") +
      // 머리카락(앞머리)
      `<path d="M-88 -246 C-96 -350 96 -350 88 -246 L74 -270 L58 -288 L40 -270 L20 -296 L0 -274 L-20 -296 L-40 -272 L-58 -290 L-74 -268 Z" ${st(C.hair)}/>` +
      `<ellipse cx="54" cy="-218" rx="15" ry="9" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-54" cy="-218" rx="15" ry="9" fill="${C.cheek}" opacity="${blush}"/>` +
      `<g transform="translate(${eyeX} 0)">` +
      pair(f.eye, 32, -244) + pair(brow(f.brow), 32, f.browY) +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>` +
      (f.tear ? `<path d="M-38 -228 q-7 12 0 16 q7 -4 0 -16 Z" fill="#8FD3FF" stroke="${C.line}" stroke-width="3"/>` : "") +
      (f.sweat ? `<path d="M78 -300 q-11 18 0 24 q11 -6 0 -24 Z" fill="#8FD3FF" stroke="${C.line}" stroke-width="4"/>` : "") +
      hat(shade)
    );
  }

  const HAT_D = "M-76 -322 Q-58 -400 -12 -440 Q26 -472 72 -458 Q40 -436 30 -404 Q60 -362 76 -322 Z";
  // 셀 셰이딩: 모자 오른쪽 그림자 + 왼쪽 능선 하이라이트, 챙 아랫면 그림자
  const hatShade = () =>
    `<clipPath id="adH"><path d="${HAT_D}"/></clipPath><g clip-path="url(#adH)">` +
    `<path d="M6 -322 L76 -322 Q60 -362 30 -404 Q40 -436 72 -458 Q34 -446 6 -400 Z" fill="#000" opacity="0.2"/></g>` +
    `<path d="M-58 -348 Q-44 -400 -10 -430" fill="none" stroke="${C.robeLight}" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`;
  const brimShade = (by) =>
    `<clipPath id="adB"><ellipse cx="0" cy="${by}" rx="122" ry="22"/></clipPath><g clip-path="url(#adB)">` +
    `<rect x="-130" y="${by}" width="260" height="30" fill="#000" opacity="0.22"/></g>`;
  function hat(shade = false) {
    const [bx, by] = PIVOT.hatBrim;
    return `<g transform="rotate(-6 ${bx} ${by})">` +
      `<path d="${HAT_D}" ${st(C.robe)}/>` + (shade ? hatShade() : "") +
      `<path d="M-72 -336 Q0 -350 72 -336" fill="none" stroke="${C.star}" stroke-width="10" stroke-linecap="round"/>` +
      `<rect x="-36" y="-392" width="24" height="22" rx="3" transform="rotate(10 -24 -381)" fill="${C.robeLight}" stroke="${C.line}" stroke-width="4"/>` +
      `<ellipse cx="0" cy="${by}" rx="122" ry="22" ${st(C.robe)}/>` + (shade ? brimShade(by) : "") + `</g>`;
  }

  // opts: expression, pose, p(0~1 동작 위상; cast·carve는 지팡이 자동), mouth(null|0|1|2 립싱크), wand, x, y, scale, flip,
  //       shade(셀 셰이딩 한 단계: 얼굴·로브·모자에 그림자 면. 2026-10-30 영주 승인, 기본 true; 끄려면 shade:false)
  function svg(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, wand: false, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const wand = o.wand || o.pose === "cast" || o.pose === "carve";
    const [nx, ny] = PIVOT.neck;
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale}) scale(${q.sx} ${q.sy})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body(o.shade) +
      arm(-1, q.armL, false) + arm(1, q.armR, wand) +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX, o.shade)}</g>` +
      `</g>`;
  }

  // 바닥 그림자 (점프 높이에 따라 줄어듦)
  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${90 * k * o.scale}" ry="${14 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  root.Adam = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 470 };
})(typeof window !== "undefined" ? window : globalThis);
