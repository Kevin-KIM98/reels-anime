// Marla — 왕립 마법학교 연금술 교수. 명랑한 실험광, 처음엔 용의자였다가 아군이 된다(시즌 2). 작업지시서 6장.
// Adam과 같은 opts 규칙(arm 각도 +가 몸 바깥쪽). Marla.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 어른이라 내부 1.08배, 같은 scale에서 키 약 545(올림머리 끝까지).
(function (root) {
  const C = {
    hair: "#3A2E3F", hairLight: "#5C4A63", blouse: "#2A9D8F", blouseDark: "#21867A", apron: "#F4A261", apronDark: "#D9854A",
    pants: "#4A3B33", boot: "#5A3D2B", line: "#22223B", skin: "#F6D2B8", cheek: "#EFA290", mouth: "#6B2A3A",
    white: "#FFFFFF", copper: "#C8733A", glass: "#BFE8E2", pencil: "#FFD166", flask: "#E6F4F1", potion: "#C77DFF", soot: "#3A3A3A", tear: "#8FD3FF",
  };
  const SW = 5; // 2026-10-31 v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const K = 1.08;
  const PIVOT = {
    neck: [0, -300], shoulderL: [-48, -286], shoulderR: [48, -286],
    hipL: [-20, -150], hipR: [20, -150],
  };
  const EXPRESSIONS = ["neutral", "laugh", "surprised", "worried", "suspicious", "excited"];
  const POSES = ["stand", "walk", "wave", "look", "enter", "exit", "pour", "boom", "think"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, armL: 10, armR: 10, liftL: 0, liftR: 0, head: 0, eyeX: 0, flask: 0, tilt: 0, soot: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 5;
      q.liftL = Math.max(0, w) * 12;
      q.liftR = Math.max(0, -w) * 12;
      q.armL = 12 + w * 12;
      q.armR = 12 - w * 12;
      q.head = w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") { // 크게, 반갑게
      q.armL = 130 + Math.sin(TAU * 2 * p) * 18;
      q.head = -3;
    } else if (name === "look") {
      q.head = s * 7;
      q.eyeX = s * 8;
    } else if (name === "pour") { // 플라스크를 들어 기울인다
      const k = easeOut(clamp01(p / 0.4));
      q.armR = 10 + 70 * k;
      q.flask = 1;
      q.tilt = -70 * clamp01((p - 0.4) / 0.4);
      q.head = 4;
    } else if (name === "boom") { // 실험 폭발: 양팔 번쩍, 얼굴에 그을음
      const k = Math.sin(Math.PI * clamp01(p / 0.5));
      q.armL = q.armR = 10 + 120 * k;
      q.dy = -10 * k;
      q.soot = 1;
      q.head = -4 * k;
    } else if (name === "think") { // 손을 볼 옆으로 올리고 고개 갸웃
      q.armL = 158;
      q.head = -6 + Math.sin(TAU * p) * 2;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 12}" y="-154" width="24" height="140" rx="10" ${st(C.pants)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -6 : 6)}" cy="-12" rx="23" ry="13" ${st(C.boot)}/></g>`;
  }

  // 플라스크(손 기준): 둥근 바닥 + 목 + 보라 물약 + 거품
  function flaskSvg(tilt) {
    return `<g transform="translate(0 70) rotate(${tilt})">` +
      `<rect x="-8" y="10" width="16" height="30" rx="4" ${st(C.flask, 'stroke-width="5"')}/>` +
      `<circle cx="0" cy="62" r="28" ${st(C.flask, 'stroke-width="5"')}/>` +
      `<path d="M-25 66 Q0 56 25 66 A28 28 0 0 1 -25 66 Z" fill="${C.potion}"/>` +
      `<circle cx="-8" cy="52" r="4" fill="${C.white}" opacity="0.8"/><circle cx="6" cy="44" r="3" fill="${C.white}" opacity="0.8"/>` +
      `<circle cx="0" cy="62" r="28" fill="none" stroke="${C.line}" stroke-width="5"/></g>`;
  }

  function arm(side, angle, opt = {}) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    const prop = opt.flask ? flaskSvg(opt.tilt || 0) : "";
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` +
      `<path d="M-15 -6 L15 -6 L17 50 L-17 50 Z" ${st(C.blouse)}/>` +
      `<rect x="-19" y="42" width="38" height="14" rx="6" ${st(C.blouseDark, 'stroke-width="5"')}/>` + // 걷어 올린 소매
      `<path d="M-11 54 L11 54 L10 96 L-10 96 Z" ${st(C.skin)}/>` + prop +
      `<ellipse cx="${-side * 11.9}" cy="97.7" rx="6.4" ry="8.4" ${st(C.skin)}/><circle cx="0" cy="104" r="14" ${st(C.skin)}/></g>`;
  }

  function body() { return bodyBase() + `<path d="M-26 -180 Q-30 -160 -36 -136 M28 -184 Q32 -160 38 -138" fill="none" stroke="#D9854A" stroke-width="3.5" stroke-linecap="round"/>`; } // 옷 주름(v2)
  function bodyBase() {
    return `<path d="M-46 -304 L46 -304 L62 -148 Q0 -136 -62 -148 Z" ${st(C.blouse)}/>` +
      `<path d="M-20 -304 L0 -284 L20 -304" fill="none" stroke="${C.white}" stroke-width="7" stroke-linejoin="round"/>` +
      // 앞치마 + 주머니 + 그을음 자국
      `<path d="M-40 -262 L40 -262 L56 -132 Q0 -122 -56 -132 Z" ${st(C.apron)}/>` +
      `<path d="M-40 -262 L-30 -300 M40 -262 L30 -300" stroke="${C.apronDark}" stroke-width="8" stroke-linecap="round"/>` +
      // 주머니에 꽂힌 시험관 두 개(색 물약)
      `<rect x="-16" y="-224" width="12" height="30" rx="6" ${st(C.glass, 'stroke-width="4"')}/><rect x="-14" y="-206" width="8" height="10" rx="4" fill="${C.potion}"/>` +
      `<rect x="2" y="-230" width="12" height="36" rx="6" ${st(C.glass, 'stroke-width="4"')}/><rect x="4" y="-210" width="8" height="14" rx="4" fill="#7FD6C2"/>` +
      `<rect x="-24" y="-200" width="48" height="34" rx="6" ${st(C.apronDark, 'stroke-width="5"')}/>` +
      `<ellipse cx="28" cy="-150" rx="12" ry="8" fill="${C.soot}" opacity="0.45"/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const dot = (ry = 11) => `<ellipse rx="8" ry="${ry}" fill="${C.line}"/><ellipse cy="${(ry * 0.32).toFixed(1)}" rx="5.8" ry="${(ry * 0.5).toFixed(1)}" fill="#2A9D8F"/><ellipse cy="${(ry * 0.5).toFixed(1)}" rx="3" ry="${(ry * 0.2).toFixed(1)}" fill="#8FDCCF"/><circle cx="3" cy="-4" r="3" fill="${C.white}"/><circle cx="-2.5" cy="${(ry * 0.42).toFixed(1)}" r="1.6" fill="${C.white}"/>`;
  const arc = (d, w = 6) => `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w}" stroke-linecap="round"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="6" stroke-linecap="round"/>`;
  const star = `<path d="M0 -13 L3.5 -3.5 L13 0 L3.5 3.5 L0 13 L-3.5 3.5 L-13 0 L-3.5 -3.5 Z" fill="${C.pencil}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/>`;

  const FACES = {
    neutral: { eye: dot(), brow: "M-11 0 Q0 -4 11 0", browY: -408, mouth: "smile" },
    laugh: { eye: arc("M-10 3 Q0 -8 10 3"), brow: "M-11 -2 Q0 -7 11 -2", browY: -410, mouth: "laugh" },
    surprised: { eye: `<circle r="12" fill="${C.white}" stroke="${C.line}" stroke-width="4"/><circle r="5" fill="${C.line}"/>`, brow: "M-11 -4 Q0 -12 11 -6", browY: -418, mouth: "o" },
    worried: { eye: dot(9), brow: "M-11 -8 L11 2", browY: -406, mouth: "frown", sweat: true },
    suspicious: { eye: `<path d="M-10 -1 L10 -3 L9 6 Q0 10 -9 6 Z" fill="${C.line}"/>`, brow: "M-12 2 L11 -6", browY: -402, mouth: "flat", oneBrow: true },
    excited: { eye: star, brow: "M-11 -4 Q0 -10 11 -4", browY: -414, mouth: "laugh", blush: 0.9 },
  };

  function mouthSvg(kind) {
    const y = -342;
    switch (kind) {
      case 0: return `<path d="M-9 ${y} L9 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="10" ry="6" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="13" ry="12" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "smile": return `<path d="M-13 ${y - 3} Q0 ${y + 8} 13 ${y - 3}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "laugh": return `<path d="M-18 ${y - 6} Q0 ${y + 18} 18 ${y - 6} Z" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="9" ry="11" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "frown": return `<path d="M-12 ${y + 4} Q0 ${y - 6} 12 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "flat": return `<path d="M-10 ${y} Q2 ${y + 3} 12 ${y - 4}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  function head(expr, mouth, eyeX, soot) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.55;
    let s = "";
    // 뒷머리(어깨 위까지) + 올림머리 + 연필
    s += `<path d="M-88 -372 C-98 -460 98 -460 88 -372 L90 -320 Q70 -306 56 -326 L-56 -326 Q-70 -306 -90 -320 Z" ${st(C.hair)}/>`;
    s += `<line x1="-30" y1="-500" x2="48" y2="-452" stroke="${C.line}" stroke-width="13" stroke-linecap="round"/><line x1="-30" y1="-500" x2="48" y2="-452" stroke="${C.pencil}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<circle cx="6" cy="-478" r="34" ${st(C.hair)}/><path d="M-14 -490 Q6 -504 26 -488" fill="none" stroke="${C.hairLight}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<circle cx="-78" cy="-378" r="14" ${st(C.skin)}/><circle cx="78" cy="-378" r="14" ${st(C.skin)}/>`;
    s += `<circle cx="0" cy="-385" r="78" ${st(C.skin)}/>`;
    // 옆으로 흘러내린 앞머리
    s += `<path d="M-80 -398 Q-70 -462 10 -464 Q74 -458 82 -402 Q50 -428 20 -420 Q-20 -440 -50 -418 Q-66 -410 -80 -398 Z" ${st(C.hair)}/>`;
    // 이마 위 구리 고글
    s += `<path d="M-80 -432 Q0 -448 80 -432" fill="none" stroke="${C.line}" stroke-width="14" stroke-linecap="round"/><path d="M-80 -432 Q0 -448 80 -432" fill="none" stroke="${C.copper}" stroke-width="7" stroke-linecap="round"/>`;
    s += [-30, 30].map((gx) => `<circle cx="${gx}" cy="-440" r="20" ${st(C.copper, 'stroke-width="6"')}/><circle cx="${gx}" cy="-440" r="11" fill="${C.glass}"/><circle cx="${gx - 4}" cy="-444" r="3.5" fill="${C.white}"/>`).join("");
    s += `<ellipse cx="46" cy="-360" rx="13" ry="8" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-46" cy="-360" rx="13" ry="8" fill="${C.cheek}" opacity="${blush}"/>`;
    const brows = f.oneBrow
      ? `<g transform="translate(28 ${f.browY - 6})">${brow("M-11 -2 Q0 -12 11 -6")}</g><g transform="translate(-28 ${f.browY}) scale(-1 1)">${brow(f.brow)}</g>`
      : pair(brow(f.brow), 28, f.browY);
    s += `<g transform="translate(${eyeX} 0)">` + pair(f.eye, 28, -384) + brows + mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>`;
    if (f.sweat) s += `<path d="M70 -420 q-10 16 0 22 q10 -6 0 -22 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>`;
    if (soot) s += `<ellipse cx="-40" cy="-372" rx="16" ry="9" fill="${C.soot}" opacity="0.5"/><ellipse cx="34" cy="-404" rx="12" ry="7" fill="${C.soot}" opacity="0.45"/>` +
      `<path d="M-20 -470 q6 -16 0 -30 M10 -474 q-6 -14 2 -28" fill="none" stroke="#9A9A9A" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`;
    return s;
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), flask(오른손 플라스크; pour는 자동), x, y, scale, flip
  // 셀 셰이딩 한 단계(2026-10-30 영주 승인, 기본 켜짐): 몸 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath 는 로컬 좌표라 같은 id 재사용 가능.
  const shadeOverlay = (q, nx, ny, o) => `<clipPath id="maB"><path d="M-46 -304 L46 -304 L62 -148 Q0 -136 -62 -148 Z"/></clipPath><g clip-path="url(#maB)"><path d="M16 -304 L46 -304 L62 -148 L16 -148 Z" fill="#000" opacity="0.2"/><path d="M-46 -304 L46 -304 L51 -288 Q0 -276 -51 -288 Z" fill="#000" opacity="0.14"/></g>` + `<g transform="rotate(${q.head} ${nx} ${ny})">` + `<clipPath id="maF"><circle cx="0" cy="-385" r="78"/></clipPath><path d="M-78 -385 a78 78 0 1 0 156 0 a78 78 0 1 0 -156 0 Z M-90.7 -399.5 a78 78 0 1 0 156 0 a78 78 0 1 0 -156 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#maF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, flask: false, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sc = o.scale * K;
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sc * (o.flip ? -1 : 1)} ${sc})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body() +
      arm(-1, q.armL) + arm(1, q.armR, { flask: o.flask || q.flask === 1, tilt: q.tilt }) +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX, q.soot)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny, o) : "") + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${96 * k * o.scale * K}" ry="${15 * k * o.scale * K}" fill="#000" opacity="${0.18 * k}"/>`;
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

  root.Marla = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 545, SCALE: K };
})(typeof window !== "undefined" ? window : globalThis);
