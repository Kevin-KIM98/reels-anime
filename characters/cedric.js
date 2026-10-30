// Cedric (9살, 귀족 천재 소년, 라이벌 → 동료) — 모든 장면이 공유하는 캐릭터 정의. 작업지시서 6장.
// Adam과 같은 좌표·관절·opts 규칙. Cedric.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 같은 scale에서 키 약 365(내부 1.05배) — 모자 뺀 Adam보다 조금 크다.
(function (root) {
  const C = {
    hair: "#F2C94C", hairLight: "#FFE38A", cape: "#2F6B4F", capeDark: "#245640", shirt: "#FFF8EA", vest: "#3E8A65",
    pants: "#22223B", boot: "#6B4A3A", line: "#22223B", skin: "#FFE0C7", cheek: "#F4A7A0", mouth: "#6B2A3A",
    tongue: "#E8828A", white: "#FFFFFF", wand: "#3A2A20", gold: "#FFD166", tear: "#8FD3FF",
  };
  const SW = 5; // 2026-10-31 v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const K = 1.05;
  const PIVOT = {
    neck: [0, -170], shoulderL: [-42, -156], shoulderR: [42, -156],
    hipL: [-19, -66], hipR: [19, -66],
  };
  const EXPRESSIONS = ["neutral", "smug", "surprised", "sad", "angry", "embarrassed"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "cast", "point"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, sx: 1, sy: 1, armL: 22, armR: 8, liftL: 0, liftR: 0, head: -3, eyeX: 0, wand: 0, finger: 0 };
    // 기본 자세: 왼손은 허리에 (armL 22, 살짝 벌림) + 턱을 약간 든다(head -3)
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 5;
      q.liftL = Math.max(0, w) * 12;
      q.liftR = Math.max(0, -w) * 12;
      q.armR = 10 - w * 12;
      q.head = -3 + w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") { // 손등으로 우아하게
      q.armR = 105 + Math.sin(TAU * 2 * p) * 10;
    } else if (name === "look") {
      q.head = -3 + s * 8;
      q.eyeX = s * 9;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.sy = 1 - 0.12 * k; q.armL = q.armR = 8 + 20 * k;
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -140 * 4 * u * (1 - u); q.armL = q.armR = 125; q.liftL = q.liftR = 10;
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.sy = 1 - 0.1 * k; q.armL = q.armR = 30;
      }
      q.sx = 1 + (1 - q.sy) * 0.5;
    } else if (name === "cast") { // 지팡이를 옆으로 곧게 겨눈다
      const k = easeOut(clamp01(p / 0.3));
      q.armR = 8 + 82 * k + (p > 0.3 ? Math.sin(TAU * 5 * p) * 2 : 0);
      q.wand = 1;
      q.dy = 0;
    } else if (name === "point") { // "너!" 손가락질
      q.armR = 80 + Math.sin(TAU * 3 * p) * 3;
      q.finger = 1;
      q.head = 0;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 11}" y="-72" width="22" height="62" rx="8" ${st(C.pants)}/>` +
      `<path d="M${hx - 18} -24 L${hx + 18} -24 L${hx + (hx < 0 ? 12 : 26)} -2 L${hx - (hx < 0 ? 26 : 12)} -2 Z" ${st(C.boot, 'stroke-width="7"')}/></g>`;
  }

  function arm(side, angle, opt = {}) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    const wand = opt.wand
      ? `<line x1="0" y1="64" x2="0" y2="150" stroke="${C.line}" stroke-width="12" stroke-linecap="round"/>` +
        `<line x1="0" y1="64" x2="0" y2="150" stroke="${C.wand}" stroke-width="5" stroke-linecap="round"/>` +
        `<path transform="translate(0 156) scale(1.1)" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" ${st(C.gold, 'stroke-width="3"')}/>`
      : "";
    const finger = opt.finger ? `<rect x="-4" y="76" width="9" height="24" rx="4" ${st(C.skin, 'stroke-width="5"')}/>` : "";
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` + wand +
      `<path d="M-12 -6 L12 -6 L17 54 Q0 62 -17 54 Z" ${st(C.shirt)}/>` +
      // 레이스 소맷부리
      `<path d="M-17 50 q4 8 8 0 q4 8 9 0 q4 8 8 0" fill="${C.white}" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/>` +
      finger + `<ellipse cx="${-side * 10.2}" cy="62.6" rx="5.5" ry="7.2" ${st(C.skin)}/><circle cx="0" cy="68" r="12" ${st(C.skin)}/></g>`;
  }

  function capeBack() { // 왼쪽 어깨에 걸친 짧은 망토 (몸 뒤)
    return `<path d="M-46 -176 Q-118 -116 -112 -34 Q-80 -44 -56 -36 L-18 -168 Z" ${st(C.cape)}/>` +
      `<path d="M-60 -150 Q-96 -106 -96 -50" fill="none" stroke="${C.capeDark}" stroke-width="6" stroke-linecap="round"/>`;
  }
  function body() { return bodyBase() + `<path d="M-22 -104 Q-26 -86 -30 -66 M24 -102 Q28 -86 30 -68" fill="none" stroke="#2F6B4F" stroke-width="3.5" stroke-linecap="round"/>`; } // 옷 주름(v2)
  function bodyBase() {
    return `<path d="M-38 -174 L38 -174 L66 -62 Q0 -50 -66 -62 Z" ${st(C.shirt)}/>` +
      `<path d="M-30 -168 L-8 -160 L-12 -64 L-58 -66 Z" ${st(C.vest)}/><path d="M30 -168 L8 -160 L12 -64 L58 -66 Z" ${st(C.vest)}/>` +
      `<circle cx="-24" cy="-130" r="5" ${st(C.gold, 'stroke-width="3"')}/><circle cx="-26" cy="-100" r="5" ${st(C.gold, 'stroke-width="3"')}/>` +
      // 리본 넥타이
      `<path d="M0 -164 L-18 -174 L-18 -152 Z M0 -164 L18 -174 L18 -152 Z" ${st(C.gold, 'stroke-width="5"')}/><circle cx="0" cy="-164" r="6" ${st(C.cape, 'stroke-width="4"')}/>` +
      // 망토 어깨 부분 + 금 브로치
      `<path d="M-46 -174 Q-30 -186 -12 -172 L-22 -150 Q-40 -156 -54 -150 Z" ${st(C.cape)}/>` +
      `<circle cx="-22" cy="-166" r="7" ${st(C.gold, 'stroke-width="4"')}/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const dotEye = (ry = 13) => `<ellipse rx="9" ry="${ry}" fill="${C.line}"/><ellipse cy="${(ry * 0.32).toFixed(1)}" rx="6.5" ry="${(ry * 0.5).toFixed(1)}" fill="#3E8A65"/><ellipse cy="${(ry * 0.5).toFixed(1)}" rx="3.5" ry="${(ry * 0.2).toFixed(1)}" fill="#8FD0A8"/><circle cx="3" cy="-5" r="3.5" fill="${C.white}"/><circle cx="-3" cy="${(ry * 0.42).toFixed(1)}" r="1.8" fill="${C.white}"/>`;
  const halfEye = `<path d="M-10 -2 L10 -2 L9 6 Q0 12 -9 6 Z" fill="${C.line}"/>`; // 반쯤 감은 자신만만한 눈
  const brow = (d) => `<path d="${d}" fill="none" stroke="#C99A1E" stroke-width="7" stroke-linecap="round"/>`;

  const FACES = {
    neutral: { eye: halfEye, brow: "M-12 0 L12 -3", browY: -276, mouth: "smirk" },
    smug: { smug: true, mouth: "smirk" },
    surprised: { eye: `<circle r="16" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><circle r="7" fill="${C.line}"/>`, brow: "M-12 -4 Q0 -12 12 -6", browY: -290, mouth: "o" },
    sad: { eye: dotEye(10) + `<path d="M-13 -12 L12 -6" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`, brow: "M-12 -10 L12 2", browY: -276, mouth: "frown", tear: true },
    angry: { eye: `<path d="M-11 2 L11 -6 L9 9 Q0 14 -9 9 Z" fill="${C.line}"/>`, brow: "M-14 4 L12 -10", browY: -270, mouth: "grit" },
    embarrassed: { eye: dotEye(11), brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -284, mouth: "wavy", blush: 0.95, sweat: true },
  };

  function mouthSvg(kind) {
    const y = -206;
    switch (kind) {
      case 0: return `<path d="M-10 ${y} L10 ${y}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="11" ry="6" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="14" ry="13" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 9}" rx="8" ry="4" fill="${C.tongue}"/>`;
      case "smirk": return `<path d="M-12 ${y} Q4 ${y + 6} 16 ${y - 8}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="10" ry="13" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case "frown": return `<path d="M-14 ${y + 4} Q0 ${y - 8} 14 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "grit": return `<rect x="-18" y="${y - 9}" width="36" height="16" rx="5" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><path d="M-18 ${y - 1} L18 ${y - 1} M-6 ${y - 9} L-6 ${y + 7} M6 ${y - 9} L6 ${y + 7}" stroke="${C.line}" stroke-width="3"/>`;
      case "wavy": return `<path d="M-18 ${y} q4.5 -6 9 0 t9 0 t9 0 t9 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  // 곱슬곱슬한 금발 + 바보털
  function hairBack() {
    const curls = [[-86, -262, 22], [-66, -308, 25], [-32, -334, 26], [8, -342, 26], [44, -330, 25], [74, -302, 24], [90, -262, 21]];
    return curls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${st(C.hair)}/>`).join("");
  }
  function hairFront() {
    let s = `<path d="M-84 -262 Q-80 -320 0 -326 Q80 -320 84 -262 Q66 -292 40 -282 Q20 -300 0 -284 Q-22 -300 -44 -282 Q-66 -294 -84 -262 Z" fill="${C.hair}"/>`;
    s += `<path d="M-44 -282 Q-22 -300 0 -284 Q20 -300 40 -282 Q66 -292 84 -262" fill="none" stroke="${C.line}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M-84 -262 Q-66 -294 -44 -282" fill="none" stroke="${C.line}" stroke-width="${SW}" stroke-linecap="round"/>`;
    s += `<path d="M2 -362 Q-6 -392 18 -400 Q6 -384 14 -366" ${st(C.hair, 'stroke-width="6"')}/>`; // 바보털
    s += `<path d="M-20 -334 q10 -8 22 -4 M30 -326 q8 -4 14 2" fill="none" stroke="${C.hairLight}" stroke-width="6" stroke-linecap="round"/>`;
    return s;
  }

  function head(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.5;
    const eyes = f.smug // 으쓱: 왼쪽 눈썹만 올리고 오른쪽 눈은 반쯤 감는다
      ? `<g transform="translate(${32} -244)">${halfEye}</g><g transform="translate(${32} -276)">${brow("M-12 0 L12 -3")}</g>` +
        `<g transform="translate(${-32} -244) scale(-1 1)">${dotEye()}</g><g transform="translate(${-32} -292) scale(-1 1)">${brow("M-12 -2 Q0 -12 12 -6")}</g>`
      : pair(f.eye, 32, -244) + pair(brow(f.brow), 32, f.browY);
    return (
      `<circle cx="-84" cy="-246" r="15" ${st(C.skin)}/><circle cx="84" cy="-246" r="15" ${st(C.skin)}/>` +
      hairBack() +
      `<circle cx="0" cy="-250" r="86" ${st(C.skin)}/>` +
      hairFront() +
      `<ellipse cx="54" cy="-218" rx="15" ry="9" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-54" cy="-218" rx="15" ry="9" fill="${C.cheek}" opacity="${blush}"/>` +
      `<g transform="translate(${eyeX} 0)">` + eyes +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>` +
      (f.tear ? `<path d="M-38 -228 q-7 12 0 16 q7 -4 0 -16 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>` : "") +
      (f.sweat ? `<path d="M80 -296 q-11 18 0 24 q11 -6 0 -24 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>` : "")
    );
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), wand(cast는 자동), x, y, scale, flip
  // 셀 셰이딩 한 단계(2026-10-30 영주 승인, 기본 켜짐): 몸 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath 는 로컬 좌표라 같은 id 재사용 가능.
  const shadeOverlay = (q, nx, ny, o) => `<clipPath id="ceB"><path d="M-38 -174 L38 -174 L66 -62 Q0 -50 -66 -62 Z"/></clipPath><g clip-path="url(#ceB)"><path d="M13 -174 L38 -174 L66 -62 L13 -62 Z" fill="#000" opacity="0.2"/><path d="M-38 -174 L38 -174 L42 -158 Q0 -146 -42 -158 Z" fill="#000" opacity="0.14"/></g>` + `<g transform="rotate(${q.head} ${nx} ${ny})">` + `<clipPath id="ceF"><circle cx="0" cy="-250" r="86"/></clipPath><path d="M-86 -250 a86 86 0 1 0 172 0 a86 86 0 1 0 -172 0 Z M-100.0 -266.0 a86 86 0 1 0 172 0 a86 86 0 1 0 -172 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#ceF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, wand: false, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sc = o.scale * K;
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sc * (o.flip ? -1 : 1)} ${sc}) scale(${q.sx} ${q.sy})">` +
      capeBack() +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body() +
      arm(-1, q.armL) + arm(1, q.armR, { wand: o.wand || q.wand === 1, finger: q.finger }) +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny, o) : "") + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${92 * k * o.scale * K}" ry="${14 * k * o.scale * K}" fill="#000" opacity="${0.18 * k}"/>`;
  }


  // 굵기가 다른 외곽선(2026-10-31 v2, 영주 승인): 안쪽 선은 SW 5, 바깥 실루엣은 필터로 7 더 굵게. 투명도 50% 미만(오라·방패 등)은 제외.
  // 다리는 따로(<!--L--> 표시) 얇게(+2.5) 감싼다 — 몸 전체를 한 번에 두껍게 하면 두 다리 사이 틈이 메워져 다리가 붙어 보인다.
  // 둥근 팽창: 알파 이진화 → 가우스 흐림(σ) → 낮은 문턱값(4%) → 선 색. 곧은 가장자리에서 약 1.75σ 바깥까지(σ 4 ≈ 7, σ 1.6 ≈ 2.8)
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

  root.Cedric = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 420, SCALE: K };
})(typeof window !== "undefined" ? window : globalThis);
