// Oren — 새벽마다 산책하는 노인. 전생에서 Adam을 지키다 죽은 스승. 작업지시서 6장.
// Adam과 같은 opts 규칙(arm 각도 +가 몸 바깥쪽). Oren.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 같은 scale에서 키 약 540(내부 1.15배) — Adam(모자 빼면 약 336, 모자 포함 470)보다 크다.
(function (root) {
  const C = {
    scarf: "#6B7FA6", scarfDark: "#55688F", shirt: "#F3EAD8", vest: "#8C6A50", pants: "#4A5878", boot: "#5A3D2B",
    line: "#22223B", skin: "#F6D2B8", hair: "#F5F5F2", cheek: "#E8A598", mouth: "#6B2A3A", white: "#FFFFFF",
    cane: "#8C5A3C", glow: "#8FD3FF", tear: "#8FD3FF",
  };
  const SW = 5; // 2026-10-31 v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const K = 1.15; // 어른 크기 배율 (Adam·Lina와 같은 scale을 넘기면 자동으로 더 크다)
  const PIVOT = {
    neck: [0, -300], shoulderL: [-50, -286], shoulderR: [50, -286],
    hipL: [-22, -150], hipR: [22, -150],
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "stern", "wink"];
  const POSES = ["stand", "walk", "wave", "look", "enter", "exit", "teach", "shield", "bow"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 노인이라 움직임을 작게. 오른손은 늘 지팡이(cane).
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 1.5, armL: 8, armR: 10, liftL: 0, liftR: 0, head: 3, headDy: 0, eyeX: 0, point: 0, shield: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 2));
      q.dy = -Math.abs(w) * 3;
      q.liftL = Math.max(0, w) * 8;
      q.liftR = Math.max(0, -w) * 8;
      q.armL = 10 + w * 8;
      q.head = 3 + w;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") {
      q.armL = 115 + Math.sin(TAU * 2 * p) * 12;
    } else if (name === "look") {
      q.head = 3 + s * 7;
      q.eyeX = s * 7;
    } else if (name === "teach") { // 왼손 검지를 들고 한 말씀
      q.armL = 128 + Math.sin(TAU * 2 * p) * 4;
      q.point = 1;
      q.head = -2;
    } else if (name === "shield") { // 왼팔을 앞으로 뻗어 방어 마법 (26화)
      const k = easeOut(clamp01(p / 0.3));
      q.armL = 8 + 82 * k;
      q.shield = k;
      q.head = 0;
      q.dy = 0;
    } else if (name === "bow") { // 고개 숙여 인사: 머리를 아래로 내리고 눈을 감는다(장면에서 expression "happy" 권장)
      const k = Math.sin(Math.PI * clamp01(p));
      q.headDy = 48 * k;
      q.head = 0;
      q.armL = 8 - 16 * k; q.armR = 10 - 14 * k;   // 두 손을 몸 앞으로 모은다
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 13}" y="-154" width="26" height="140" rx="10" ${st(C.pants)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -6 : 6)}" cy="-12" rx="25" ry="13" ${st(C.boot)}/></g>`;
  }

  function arm(side, angle, opt = {}) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    // 지팡이: 손에서 바닥까지, 손잡이는 위로 휘어 있다
    const cane = opt.cane
      ? `<path d="M0 98 Q-${side * 22} 84 -${side * 18} 104" fill="none" stroke="${C.line}" stroke-width="18" stroke-linecap="round"/>` +
        `<path d="M0 98 Q-${side * 22} 84 -${side * 18} 104" fill="none" stroke="${C.cane}" stroke-width="9" stroke-linecap="round"/>` +
        `<line x1="0" y1="100" x2="${side * 4}" y2="${opt.caneLen}" stroke="${C.line}" stroke-width="18" stroke-linecap="round"/>` +
        `<line x1="0" y1="100" x2="${side * 4}" y2="${opt.caneLen}" stroke="${C.cane}" stroke-width="9" stroke-linecap="round"/>`
      : "";
    const finger = opt.point ? `<rect x="-4" y="116" width="9" height="26" rx="4" ${st(C.skin, 'stroke-width="5"')}/>` : "";
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` + cane +
      `<path d="M-15 -6 L15 -6 L20 96 Q0 104 -20 96 Z" ${st(C.shirt)}/>` +
      finger + `<ellipse cx="${-side * 12.8}" cy="103.2" rx="6.9" ry="9.0" ${st(C.skin)}/><circle cx="0" cy="110" r="15" ${st(C.skin)}/></g>`;
  }

  function body() { return bodyBase() + `<path d="M-40 -246 Q-44 -200 -50 -158 M40 -246 Q44 -200 50 -158" fill="none" stroke="#6E523E" stroke-width="3.5" stroke-linecap="round"/><path d="M-2 -262 Q0 -214 -4 -160" fill="none" stroke="#D9CBB0" stroke-width="3" stroke-linecap="round"/>`; } // 옷 주름(v2)
  function bodyBase() {
    return `<path d="M-48 -304 L48 -304 L66 -148 Q0 -136 -66 -148 Z" ${st(C.shirt)}/>` +
      // 조끼
      `<path d="M-48 -300 L-12 -296 L-16 -150 L-64 -152 Z" ${st(C.vest)}/><path d="M48 -300 L12 -296 L16 -150 L64 -152 Z" ${st(C.vest)}/>` +
      `<circle cx="-30" cy="-250" r="4" fill="${C.line}"/><circle cx="-30" cy="-210" r="4" fill="${C.line}"/>` +
      // 회청색 목도리
      `<path d="M-50 -312 Q0 -284 50 -312 L46 -290 Q0 -266 -46 -290 Z" ${st(C.scarf)}/>` +
      `<path d="M22 -290 L38 -220 L20 -216 L10 -286 Z" ${st(C.scarfDark)}/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const dot = (ry = 8) => `<ellipse rx="6" ry="${ry}" fill="${C.line}"/><ellipse cy="${(ry * 0.3).toFixed(1)}" rx="4.2" ry="${(ry * 0.5).toFixed(1)}" fill="#7A8FB8"/><circle cx="2" cy="-3" r="2" fill="${C.white}"/><circle cx="-2" cy="${(ry * 0.42).toFixed(1)}" r="1.2" fill="${C.white}"/>`;
  const arc = (d, w = 6) => `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w}" stroke-linecap="round"/>`;
  // 짙은 흰 눈썹 (오른쪽 기준, 바깥쪽이 +x)
  const browShape = (inner, outer) =>
    `<path d="M-20 ${inner} Q0 ${Math.min(inner, outer) - 12} 22 ${outer} Q4 ${Math.max(inner, outer) + 4} -20 ${inner} Z" fill="${C.hair}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>`;

  const FACES = {
    neutral: { eye: dot(), brow: browShape(0, 4), browY: -404, mouth: "smile" },
    happy: { eye: arc("M-9 3 Q0 -7 9 3"), brow: browShape(-2, 0), browY: -408, mouth: "laugh" },
    surprised: { eye: `<circle r="11" fill="${C.white}" stroke="${C.line}" stroke-width="4"/><circle r="5" fill="${C.line}"/>`, brow: browShape(-8, -6), browY: -414, mouth: "o" },
    sad: { eye: dot(6) + arc("M-9 -9 L8 -5", 4), brow: browShape(-8, 6), browY: -402, mouth: "frown", tear: true },
    stern: { eye: arc("M-9 0 L9 -2"), brow: browShape(8, -6), browY: -398, mouth: "flat" },
    wink: { eye: dot(), brow: browShape(0, 4), browY: -404, mouth: "smile", wink: true },
  };

  function mouthSvg(kind) {
    const y = -322; // 콧수염 아래, 턱수염 위
    switch (kind) {
      case 0: return `<path d="M-8 ${y} L8 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y + 1}" rx="9" ry="5" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 3}" rx="11" ry="10" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "smile": return `<path d="M-10 ${y - 2} Q0 ${y + 6} 10 ${y - 2}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "laugh": return `<path d="M-14 ${y - 4} Q0 ${y + 14} 14 ${y - 4} Z" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "o": return `<ellipse cx="0" cy="${y + 2}" rx="8" ry="10" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "frown": return `<path d="M-10 ${y + 3} Q0 ${y - 5} 10 ${y + 3}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "flat": return `<path d="M-10 ${y} L10 ${y}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  function head(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const eyes = f.wink
      ? `<g transform="translate(${28 + eyeX} -384)">${arc("M-9 2 Q0 -6 9 2")}</g><g transform="translate(${-28 + eyeX} -384)">${f.eye}</g>`
      : `<g transform="translate(${eyeX} 0)">${pair(f.eye, 28, -384)}</g>`;
    return (
      `<circle cx="-80" cy="-378" r="15" ${st(C.skin)}/><circle cx="80" cy="-378" r="15" ${st(C.skin)}/>` +
      `<circle cx="0" cy="-385" r="80" ${st(C.skin)}/>` +
      // 대머리 광택 + 양옆 흰 머리
      `<path d="M-30 -448 Q-6 -460 18 -452" fill="none" stroke="${C.white}" stroke-width="8" stroke-linecap="round" opacity="0.8"/>` +
      `<path d="M-84 -402 Q-104 -420 -92 -440 Q-84 -426 -72 -436 Q-70 -416 -60 -420 Q-66 -400 -78 -392 Z" ${st(C.hair, 'stroke-width="6"')}/>` +
      `<path d="M84 -402 Q104 -420 92 -440 Q84 -426 72 -436 Q70 -416 60 -420 Q66 -400 78 -392 Z" ${st(C.hair, 'stroke-width="6"')}/>` +
      `<ellipse cx="44" cy="-362" rx="12" ry="7" fill="${C.cheek}" opacity="0.6"/><ellipse cx="-44" cy="-362" rx="12" ry="7" fill="${C.cheek}" opacity="0.6"/>` +
      eyes +
      `<g transform="translate(${eyeX * 0.5} 0)">${pair(f.brow, 28, f.browY)}</g>` +
      // 역삼각형 턱수염(아래가 뾰족) → 입 → 콧수염 → 코 순서로 겹친다
      `<path d="M-60 -352 Q-54 -306 -12 -270 L0 -248 L12 -270 Q54 -306 60 -352 Q30 -330 0 -332 Q-30 -330 -60 -352 Z" ${st(C.hair, 'stroke-width="6"')}/>` +
      `<path d="M-24 -300 L-8 -276 M24 -300 L8 -276" stroke="#D9D9D2" stroke-width="4" stroke-linecap="round"/>` +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) +
      `<path d="M0 -352 Q-22 -362 -46 -350 Q-40 -338 -20 -340 Q-8 -342 0 -348 Q8 -342 20 -340 Q40 -338 46 -350 Q22 -362 0 -352 Z" ${st(C.hair, 'stroke-width="5"')}/>` +
      `<ellipse cx="0" cy="-366" rx="13" ry="11" ${st(C.skin, 'stroke-width="5"')}/>` +
      (f.tear ? `<path d="M-34 -372 q-6 11 0 14 q6 -3 0 -14 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>` : "")
    );
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), cane(기본 true), x, y, scale, flip
  // 셀 셰이딩 한 단계(2026-10-30 영주 승인, 기본 켜짐): 몸 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath 는 로컬 좌표라 같은 id 재사용 가능.
  const shadeOverlay = (q, nx, ny, o) => `<clipPath id="orB"><path d="M-48 -304 L48 -304 L66 -148 Q0 -136 -66 -148 Z"/></clipPath><g clip-path="url(#orB)"><path d="M17 -304 L48 -304 L66 -148 L17 -148 Z" fill="#000" opacity="0.2"/><path d="M-48 -304 L48 -304 L53 -288 Q0 -276 -53 -288 Z" fill="#000" opacity="0.14"/></g>` + `<g transform="translate(0 ${q.headDy}) rotate(${q.head} ${nx} ${ny})">` + `<clipPath id="orF"><circle cx="0" cy="-385" r="80"/></clipPath><path d="M-80 -385 a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0 Z M-93.0 -399.9 a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#orF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, cane: true, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sx = o.scale * K * (o.flip ? -1 : 1);
    const shieldFx = q.shield > 0
      ? `<ellipse cx="-150" cy="-300" rx="${40 + 50 * q.shield}" ry="${90 + 110 * q.shield}" fill="${C.glow}" opacity="${0.35 * q.shield}" stroke="${C.white}" stroke-width="6" stroke-opacity="${0.8 * q.shield}"/>`
      : "";
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale * K})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body() +
      arm(-1, q.armL, { point: q.point }) + arm(1, q.armR, { cane: o.cane, caneLen: 272 }) +
      `<g transform="translate(0 ${q.headDy}) rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny, o) : "") + shieldFx + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${100 * o.scale * K}" ry="${15 * o.scale * K}" fill="#000" opacity="0.18"/>`;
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

  root.Oren = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 540, SCALE: K };
})(typeof window !== "undefined" ? window : globalThis);
