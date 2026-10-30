// Noct (아이 몸으로 회귀한 마왕, 조용한 전학생) — 시즌 2. 작업지시서 6장.
// Adam과 같은 좌표·관절·opts 규칙. Noct.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 키(후드 뿔 끝까지) 약 385.
// hood: true(기본) — 후드 위로 작은 뿔 끝만. hood: false — 후드를 벗어 뿔과 머리가 드러난다(S2 7화 정체 공개).
(function (root) {
  const C = {
    hood: "#3B2340", hoodLight: "#5A3762", tunic: "#8A8F9C", tunicDark: "#6E7380", pants: "#22223B", boot: "#2B2D3A",
    line: "#22223B", skin: "#F3E4DC", cheek: "#E9A9A6", hair: "#2B2D3A", hairLight: "#4A4D60", eye: "#FF4D6D",
    horn: "#1E1A26", gem: "#FF4D6D", mouth: "#6B2A3A", white: "#FFFFFF", orb: "#2A1633", glow: "#B48CFF", tear: "#8FD3FF",
  };
  const SW = 5; // 2026-10-31 v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const PIVOT = {
    neck: [0, -170], shoulderL: [-42, -156], shoulderR: [42, -156],
    hipL: [-19, -66], hipR: [19, -66],
  };
  const EXPRESSIONS = ["neutral", "smile", "surprised", "sad", "angry", "shy"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "cast", "hood"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 조용한 성격이라 기본 자세는 팔을 몸에 붙이고 고개를 살짝 숙인다(head +3).
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 1.5, sx: 1, sy: 1, armL: 4, armR: 4, liftL: 0, liftR: 0, head: 3, eyeX: 0, orb: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 4;
      q.liftL = Math.max(0, w) * 10;
      q.liftR = Math.max(0, -w) * 10;
      q.armL = 6 + w * 8;
      q.armR = 6 - w * 8;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") { // 작게, 어색하게
      q.armR = 70 + Math.sin(TAU * 2 * p) * 10;
      q.head = 6;
    } else if (name === "look") {
      q.head = 3 + s * 7;
      q.eyeX = s * 8;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.sy = 1 - 0.12 * k; q.armL = q.armR = 8 + 20 * k;
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -120 * 4 * u * (1 - u); q.armL = q.armR = 110; q.liftL = q.liftR = 10;
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.sy = 1 - 0.1 * k; q.armL = q.armR = 30;
      }
      q.sx = 1 + (1 - q.sy) * 0.5;
    } else if (name === "cast") { // 어둠 마법: 손바닥 위 검보라 구슬
      const k = easeOut(clamp01(p / 0.3));
      q.armR = 4 + 86 * k;
      q.orb = k;
      q.head = 0;
      q.dy = 0;
    } else if (name === "hood") { // 후드 끝을 잡아 더 깊이 눌러쓴다(부끄러움·경계)
      const k = Math.sin(Math.PI * clamp01(p));
      q.armR = 4 + 150 * k;
      q.head = 6 * k;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 10}" y="-72" width="20" height="62" rx="8" ${st(C.pants)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -5 : 5)}" cy="-10" rx="20" ry="12" ${st(C.boot)}/></g>`;
  }

  function arm(side, angle, orb = 0) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    const ball = orb > 0
      ? `<circle cx="0" cy="96" r="${30 * orb}" fill="${C.glow}" opacity="${0.35 * orb}"/>` +
        `<circle cx="0" cy="96" r="${18 * orb}" ${st(C.orb, 'stroke-width="5"')}/>` +
        `<path d="M-6 ${96 - 6 * orb} q6 -6 12 0" fill="none" stroke="${C.glow}" stroke-width="4" stroke-linecap="round"/>`
      : "";
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` +
      `<path d="M-13 -6 L13 -6 L20 58 Q0 66 -20 58 Z" ${st(C.hood)}/>` +
      `<ellipse cx="${-side * 10.2}" cy="64.6" rx="5.5" ry="7.2" ${st(C.skin)}/><circle cx="0" cy="70" r="12" ${st(C.skin)}/>` + ball + `</g>`;
  }

  function cloakBack() { // 무릎까지 내려오는 망토 (몸 뒤)
    return `<path d="M-44 -176 Q-104 -110 -96 -40 Q-48 -30 0 -34 Q48 -30 96 -40 Q104 -110 44 -176 Z" ${st(C.hood)}/>`;
  }
  function body() { return bodyBase() + `<path d="M-18 -106 Q-22 -86 -28 -64 M20 -104 Q26 -86 30 -66" fill="none" stroke="#6E7380" stroke-width="3.5" stroke-linecap="round"/>`; } // 옷 주름(v2)
  function bodyBase() {
    return `<path d="M-36 -174 L36 -174 L62 -60 Q0 -50 -62 -60 Z" ${st(C.tunic)}/>` +
      `<path d="M-58 -70 Q0 -60 58 -70" fill="none" stroke="${C.tunicDark}" stroke-width="7" stroke-linecap="round"/>` +
      `<rect x="-52" y="-118" width="104" height="11" rx="5" fill="${C.hood}" stroke="${C.line}" stroke-width="5"/>` +
      // 망토 앞자락 + 붉은 보석 브로치
      `<path d="M-46 -176 Q-30 -160 -30 -140 L-50 -64 Q-62 -110 -60 -150 Z" ${st(C.hood)}/>` +
      `<path d="M46 -176 Q30 -160 30 -140 L50 -64 Q62 -110 60 -150 Z" ${st(C.hood)}/>` +
      `<path d="M0 -176 L-10 -164 L0 -150 L10 -164 Z" ${st(C.gem, 'stroke-width="4"')}/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 붉은 눈 + 세로 동공. lid: 윗눈꺼풀이 덮는 정도(0~1)
  const redEye = (lid = 0.35, ry = 13) =>
    `<ellipse rx="10" ry="${ry}" fill="${C.eye}" stroke="${C.line}" stroke-width="4"/><ellipse rx="3" ry="${ry - 4}" fill="${C.line}"/>` +
    `<ellipse cy="${(ry * 0.45).toFixed(1)}" rx="6" ry="${(ry * 0.22).toFixed(1)}" fill="#FF9AAE"/><circle cx="3" cy="-5" r="2.6" fill="${C.white}"/><circle cx="-3" cy="${(ry * 0.4).toFixed(1)}" r="1.5" fill="${C.white}"/>` +
    (lid > 0 ? `<rect x="-14" y="${-ry - 5}" width="28" height="${2 * ry * lid + 5}" fill="${C.skin}"/>` +
      `<path d="M-12 ${-ry + 2 * ry * lid} Q0 ${-ry + 2 * ry * lid - 3} 12 ${-ry + 2 * ry * lid}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>` : "");
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="6" stroke-linecap="round"/>`;

  const FACES = {
    neutral: { eye: redEye(0.38), brow: "M-12 0 L12 -1", browY: -274, mouth: "flat" },
    smile: { eye: redEye(0.45), brow: "M-12 -2 Q0 -6 12 -2", browY: -276, mouth: "small" },
    surprised: { eye: redEye(0, 15), brow: "M-12 -4 Q0 -12 12 -6", browY: -288, mouth: "o" },
    sad: { eye: redEye(0.5, 12), brow: "M-12 -10 L12 2", browY: -274, mouth: "frown", tear: true },
    angry: { eye: redEye(0.3) + `<circle r="16" fill="${C.eye}" opacity="0.25"/>`, brow: "M-14 4 L12 -10", browY: -268, mouth: "fang" },
    shy: { eye: redEye(0.4, 12), brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -282, mouth: "wavy", blush: 0.95, eyeShift: -10 },
  };

  function mouthSvg(kind) {
    const y = -206;
    switch (kind) {
      case 0: return `<path d="M-8 ${y} L8 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="9" ry="5" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="12" ry="11" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "flat": return `<path d="M-8 ${y} L8 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "small": return `<path d="M-9 ${y - 2} Q0 ${y + 5} 9 ${y - 2}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="8" ry="10" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "frown": return `<path d="M-10 ${y + 3} Q0 ${y - 5} 10 ${y + 3}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "fang": return `<path d="M-12 ${y - 2} Q0 ${y + 4} 12 ${y - 2}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/><path d="M5 ${y} l3 8 l3 -7" fill="${C.white}" stroke="${C.line}" stroke-width="2.5" stroke-linejoin="round"/>`;
      case "wavy": return `<path d="M-14 ${y} q3.5 -5 7 0 t7 0 t7 0 t7 0" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  const horn = (sd, base) => // 바깥쪽으로 휜 작은 뿔
    `<path d="M${sd * 36} ${base} Q${sd * 44} ${base - 34} ${sd * 66} ${base - 46} Q${sd * 56} ${base - 22} ${sd * 56} ${base + 4} Z" ${st(C.horn, 'stroke-width="6"')}/>`;

  function head(expr, mouth, eyeX, hood) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.4;
    const ex = eyeX + (f.eyeShift || 0);
    let s = "";
    if (hood) {
      s += `<path d="M-108 -186 C-122 -300 -84 -362 0 -366 C84 -362 122 -300 108 -186 Q60 -164 0 -168 Q-60 -164 -108 -186 Z" ${st(C.hood)}/>`;
      s += horn(-1, -330) + horn(1, -330);
    } else {
      s += horn(-1, -318) + horn(1, -318);
      s += `<path d="M-92 -232 C-100 -346 100 -346 92 -232 Q96 -200 86 -186 L80 -236 Q60 -300 0 -304 Q-60 -300 -80 -236 L-86 -186 Q-96 -200 -92 -232 Z" ${st(C.hair)}/>`;
    }
    s += `<circle cx="0" cy="-250" r="86" ${st(C.skin)}/>`;
    // 옆으로 넘긴 앞머리 (오른쪽 눈을 조금 가린다)
    s += `<path d="M-80 -270 Q-60 -326 4 -330 Q70 -326 84 -268 Q70 -246 48 -236 Q40 -262 20 -272 Q-10 -262 -30 -282 Q-52 -262 -80 -270 Z" ${st(C.hair)}/>`;
    s += `<path d="M-30 -312 Q0 -322 34 -314" fill="none" stroke="${C.hairLight}" stroke-width="6" stroke-linecap="round"/>`;
    s += `<ellipse cx="52" cy="-218" rx="14" ry="8" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-52" cy="-218" rx="14" ry="8" fill="${C.cheek}" opacity="${blush}"/>`;
    s += `<g transform="translate(${ex} 0)">` + pair(f.eye, 32, -242) + pair(brow(f.brow), 32, f.browY) +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>`;
    if (f.tear) s += `<path d="M-38 -224 q-7 12 0 16 q7 -4 0 -16 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>`;
    if (hood) { // 얼굴을 감싸는 후드 앞 테두리
      s += `<path d="M-104 -190 C-116 -300 -80 -354 0 -358 C80 -354 116 -300 104 -190 L90 -196 C96 -290 62 -334 0 -338 C-62 -334 -96 -290 -90 -196 Z" fill="${C.hoodLight}" stroke="${C.line}" stroke-width="6" stroke-linejoin="round"/>`;
    }
    return s;
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), hood(기본 true), x, y, scale, flip
  // 셀 셰이딩 한 단계(2026-10-30 영주 승인, 기본 켜짐): 몸 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath 는 로컬 좌표라 같은 id 재사용 가능.
  const shadeOverlay = (q, nx, ny, o) => `<clipPath id="noB"><path d="M-36 -174 L36 -174 L62 -60 Q0 -50 -62 -60 Z"/></clipPath><g clip-path="url(#noB)"><path d="M13 -174 L36 -174 L62 -60 L13 -60 Z" fill="#000" opacity="0.2"/><path d="M-36 -174 L36 -174 L40 -158 Q0 -146 -40 -158 Z" fill="#000" opacity="0.14"/></g>` + `<g transform="rotate(${q.head} ${nx} ${ny})">` + `<clipPath id="noF"><circle cx="0" cy="-250" r="86"/></clipPath><path d="M-86 -250 a86 86 0 1 0 172 0 a86 86 0 1 0 -172 0 Z M-100.0 -266.0 a86 86 0 1 0 172 0 a86 86 0 1 0 -172 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#noF)"/></g>` + (o.hood ? `<clipPath id="noH"><path d="M-108 -186 C-122 -300 -84 -362 0 -366 C84 -362 122 -300 108 -186 Q60 -164 0 -168 Q-60 -164 -108 -186 Z"/></clipPath><path d="M84 -380 L130 -380 L130 -150 L84 -150 Z" fill="#000" opacity="0.2" clip-path="url(#noH)"/>` : "");
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, hood: true, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${o.scale * (o.flip ? -1 : 1)} ${o.scale}) scale(${q.sx} ${q.sy})">` +
      cloakBack() +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body() +
      arm(-1, q.armL) + arm(1, q.armR, q.orb) +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX, o.hood)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny, o) : "") + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${96 * k * o.scale}" ry="${14 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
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

  root.Noct = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 385 };
})(typeof window !== "undefined" ? window : globalThis);
