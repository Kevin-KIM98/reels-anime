// 예시(조연, v2 빠른 길: svgRaw + 외곽선 필터). 원본: reels-anime characters/lina.js. 새 채널은 이름·색·몸·소품을 바꿔 쓴다.
// Lina (8살, 울보, 미래의 검성) — 모든 장면이 공유하는 캐릭터 정의. 작업지시서 6장.
// Adam과 같은 좌표·관절·opts 규칙을 쓴다. Lina.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 키(발~머리 꼭대기) 약 345.
(function (root) {
  const C = {
    hair: "#E8704F", hairLight: "#FF9F80", tunic: "#FFF3DC", trim: "#FF9F80", line: "#22223B",
    legs: "#22223B", skin: "#FFE0C7", cheek: "#F4A7A0", mouth: "#6B2A3A", tongue: "#E8828A",
    white: "#FFFFFF", ribbon: "#FF9F80", plaster: "#F6E2B8", wood: "#B07A4A", woodDark: "#8C5A3C", tear: "#8FD3FF",
  };
  const SW = 5; // 2026-10-31 v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const PIVOT = {
    neck: [0, -170], shoulderL: [-40, -154], shoulderR: [40, -154],
    hipL: [-18, -66], hipR: [18, -66],
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "cry"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "swing", "guard"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작: Adam과 같은 값 규칙(arm 각도 +가 몸 바깥쪽). swing·guard는 연습검 자동.
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, sx: 1, sy: 1, armL: 8, armR: 8, liftL: 0, liftR: 0, head: 0, eyeX: 0, sword: 0, blade: 0 };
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
    } else if (name === "swing") { // 0~0.35 치켜들기 → 0.35~0.55 내려베기 → 멈춤
      const up = easeOut(clamp01(p / 0.35)), down = easeOut(clamp01((p - 0.35) / 0.2));
      q.armR = 8 + 142 * up - 110 * down;
      q.armL = 20 + 20 * up;
      q.head = -4 * up + 6 * down;
      q.liftL = 10 * down;
      q.dy = 0;
      q.sword = 1;
    } else if (name === "guard") { // 겨누기: 검을 앞으로, 살짝 떨림(겁먹은 울보)
      q.armR = 60 + Math.sin(TAU * 4 * p) * 3;
      q.armL = 40;
      q.blade = -90; // 칼끝을 위로
      q.dy = 0;
      q.sword = 1;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 10}" y="-70" width="20" height="60" rx="8" ${st(C.legs)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -5 : 5)}" cy="-10" rx="20" ry="12" ${st(C.woodDark)}/></g>`;
  }

  function arm(side, angle, sword, bladeDeg = 0) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    const blade = sword
      ? `<g transform="rotate(${bladeDeg} 0 66)"><rect x="-8" y="70" width="16" height="118" rx="6" ${st(C.wood, 'stroke-width="6"')}/>` +
        `<rect x="-22" y="80" width="44" height="12" rx="5" ${st(C.woodDark, 'stroke-width="5"')}/></g>`
      : "";
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` + blade +
      `<path d="M-12 -6 L12 -6 L16 52 Q0 60 -16 52 Z" ${st(C.tunic)}/>` +
      `<path d="M-15 46 Q0 54 15 46" fill="none" stroke="${C.trim}" stroke-width="6" stroke-linecap="round"/>` +
      `<ellipse cx="${-side * 10.2}" cy="60.6" rx="5.5" ry="7.2" ${st(C.skin)}/><circle cx="0" cy="66" r="12" ${st(C.skin)}/></g>`;
  }

  function body() { return bodyBase() + `<path d="M-18 -104 Q-24 -86 -30 -66 M22 -100 Q28 -84 32 -68" fill="none" stroke="#E2CFA8" stroke-width="3.5" stroke-linecap="round"/>`; } // 옷 주름(v2)
  function bodyBase() {
    return `<path d="M-36 -172 L36 -172 L70 -62 Q0 -50 -70 -62 Z" ${st(C.tunic)}/>` +
      `<path d="M-64 -72 Q0 -62 64 -72" fill="none" stroke="${C.trim}" stroke-width="8" stroke-linecap="round"/>` +
      `<rect x="-54" y="-118" width="108" height="12" rx="5" fill="${C.trim}" stroke="${C.line}" stroke-width="5"/>` +
      `<path d="M-26 -172 Q0 -150 26 -172" fill="none" stroke="${C.trim}" stroke-width="8" stroke-linecap="round"/>` +
      // 허리끈 매듭
      `<path d="M30 -112 l10 22 M30 -112 l-4 24" stroke="${C.trim}" stroke-width="6" stroke-linecap="round"/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 울보라 눈이 크고 반짝임 두 개
  const bigEye = (ry = 15) =>
    `<ellipse cx="0" cy="0" rx="11" ry="${ry}" fill="${C.line}"/><ellipse cx="0" cy="${(ry * 0.32).toFixed(1)}" rx="8" ry="${(ry * 0.52).toFixed(1)}" fill="#C0583A"/><ellipse cx="0" cy="${(ry * 0.5).toFixed(1)}" rx="4.5" ry="${(ry * 0.2).toFixed(1)}" fill="#F2A07E"/><circle cx="4" cy="-6" r="4.5" fill="${C.white}"/><circle cx="-3" cy="5" r="2.2" fill="${C.white}"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="7" stroke-linecap="round"/>`;
  const tearPath = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 q-7 12 0 16 q7 -4 0 -16 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>`;

  const FACES = {
    neutral: { eye: bigEye(), brow: "M-12 0 L12 -2", browY: -280, mouth: "smile" },
    happy: { eye: `<path d="M-14 4 Q0 -12 14 4" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`, brow: "M-12 -2 Q0 -8 12 -4", browY: -282, mouth: "grin" },
    surprised: { eye: `<circle r="17" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><circle r="7" fill="${C.line}"/>`, brow: "M-12 -4 Q0 -12 12 -6", browY: -292, mouth: "o" },
    sad: { eye: bigEye(13) + `<path d="M-14 -14 L13 -8" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`, brow: "M-12 -10 L12 2", browY: -280, mouth: "frown", tears: 1 },
    angry: { eye: `<path d="M-12 2 L12 -6 L10 10 Q0 15 -10 10 Z" fill="${C.line}"/>`, brow: "M-14 4 L12 -10", browY: -274, mouth: "pout" },
    embarrassed: { eye: `<path d="M10 -10 L-8 0 L10 10" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -286, mouth: "wavy", sweat: true, blush: 0.95 },
    cry: { eye: `<path d="M-13 2 Q0 -10 13 2" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`, brow: "M-12 -10 L12 2", browY: -278, mouth: "wail", tears: 2, blush: 0.9 },
  };

  function mouthSvg(kind) {
    const y = -206;
    switch (kind) {
      case 0: return `<path d="M-9 ${y} L9 ${y}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="10" ry="6" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="13" ry="12" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 8}" rx="7" ry="4" fill="${C.tongue}"/>`;
      case "smile": return `<path d="M-12 ${y - 4} Q0 ${y + 7} 12 ${y - 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "grin": return `<path d="M-20 ${y - 8} Q0 ${y + 20} 20 ${y - 8} Z" ${st(C.mouth, 'stroke-width="5"')}/><path d="M-9 ${y + 5} Q0 ${y} 9 ${y + 5} Q0 ${y + 10} -9 ${y + 5}" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="9" ry="12" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case "frown": return `<path d="M-12 ${y + 4} Q0 ${y - 7} 12 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "pout": return `<path d="M-12 ${y + 2} Q-6 ${y - 6} 0 ${y} Q6 ${y - 6} 12 ${y + 2}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "wavy": return `<path d="M-16 ${y} q4 -6 8 0 t8 0 t8 0 t8 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "wail": return `<path d="M-20 ${y + 10} Q-16 ${y - 16} 0 ${y - 16} Q16 ${y - 16} 20 ${y + 10} Q0 ${y + 4} -20 ${y + 10} Z" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 4}" rx="9" ry="4" fill="${C.tongue}"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  // 단발 + 일자 앞머리 + 리본 달린 짧은 양갈래
  function hairBack() {
    return `<g>` +
      `<path d="M-92 -232 Q-138 -224 -128 -176 Q-110 -186 -88 -204 Z" ${st(C.hair)}/><path d="M92 -232 Q138 -224 128 -176 Q110 -186 88 -204 Z" ${st(C.hair)}/>` +
      `<path d="M-96 -250 C-104 -360 104 -360 96 -250 L94 -196 Q60 -186 40 -200 L-40 -200 Q-60 -186 -94 -196 Z" ${st(C.hair)}/>` +
      `</g>`;
  }
  function hairFront() {
    return `<path d="M-84 -262 C-88 -344 88 -344 84 -262 L84 -282 Q60 -290 44 -280 Q22 -292 0 -282 Q-22 -292 -44 -280 Q-60 -290 -84 -282 Z" ${st(C.hair)}/>` +
      `<path d="M-44 -312 Q-12 -324 22 -316" fill="none" stroke="${C.hairLight}" stroke-width="7" stroke-linecap="round"/>` +
      // 리본
      [-1, 1].map((sd) => `<g transform="translate(${sd * 96} -232) rotate(${sd * 24})">` +
        `<path d="M0 0 L-20 -14 L-20 14 Z M0 0 L20 -14 L20 14 Z" ${st(C.ribbon, 'stroke-width="5"')}/><circle r="6" ${st(C.ribbon, 'stroke-width="4"')}/></g>`).join("");
  }

  function head(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.6;
    let tears = "";
    if (f.tears === 1) tears = tearPath(-40, -230);
    if (f.tears === 2) tears = `<path d="M-40 -238 q-6 40 -2 70 M40 -238 q6 40 2 70" fill="none" stroke="${C.tear}" stroke-width="10" stroke-linecap="round"/>` + tearPath(-58, -200, 1.2) + tearPath(58, -196, 1.2);
    return (
      hairBack() +
      `<circle cx="0" cy="-248" r="84" ${st(C.skin)}/>` +
      hairFront() +
      `<ellipse cx="52" cy="-216" rx="16" ry="9" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-52" cy="-216" rx="16" ry="9" fill="${C.cheek}" opacity="${blush}"/>` +
      // 뺨 반창고 (미래 검성의 표시)
      `<g transform="rotate(-20 -58 -212)"><rect x="-74" y="-220" width="32" height="14" rx="6" fill="${C.plaster}" stroke="${C.line}" stroke-width="4"/><path d="M-62 -216 v6 M-54 -216 v6" stroke="${C.line}" stroke-width="2.5"/></g>` +
      `<g transform="translate(${eyeX} 0)">` +
      pair(f.eye, 32, -244) + pair(brow(f.brow), 32, f.browY) +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>` +
      tears +
      (f.sweat ? `<path d="M78 -296 q-11 18 0 24 q11 -6 0 -24 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>` : "")
    );
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), sword(연습검; swing·guard는 자동), x, y, scale, flip
  // 셀 셰이딩 한 단계(2026-10-30 영주 승인, 기본 켜짐): 몸 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath 는 로컬 좌표라 같은 id 재사용 가능.
  const shadeOverlay = (q, nx, ny, o) => `<clipPath id="liB"><path d="M-36 -172 L36 -172 L70 -62 Q0 -50 -70 -62 Z"/></clipPath><g clip-path="url(#liB)"><path d="M13 -172 L36 -172 L70 -62 L13 -62 Z" fill="#000" opacity="0.2"/><path d="M-36 -172 L36 -172 L40 -156 Q0 -144 -40 -156 Z" fill="#000" opacity="0.14"/></g>` + `<g transform="rotate(${q.head} ${nx} ${ny})">` + `<clipPath id="liF"><circle cx="0" cy="-248" r="84"/></clipPath><path d="M-84 -248 a84 84 0 1 0 168 0 a84 84 0 1 0 -168 0 Z M-97.7 -263.6 a84 84 0 1 0 168 0 a84 84 0 1 0 -168 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#liF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, sword: false, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const sword = o.sword || q.sword === 1;
    const [nx, ny] = PIVOT.neck;
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale}) scale(${q.sx} ${q.sy})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body() +
      arm(-1, q.armL, false) + arm(1, q.armR, sword, q.blade) +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny, o) : "") + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${84 * k * o.scale}" ry="${14 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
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

  root.Lina = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 345 };
})(typeof window !== "undefined" ? window : globalThis);
