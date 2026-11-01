// 사부 Gu (작고 동그란 노사부, 늘 졸지만 무림 최강) — Pocket Shorts · Wuxia Tales 고정 출연진. 작업지시서 6장, docs/shorts/wuxia-tales.md.
// Adam과 같은 좌표·관절·opts 규칙(arm 각도 +가 몸 바깥쪽). Gu.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 키(발~상투 끝) 약 330 — Yun(380)보다 작다.
// 상징: 민머리 + 정수리 작은 상투(나무 비녀), 늘 감은 눈, 짧고 뭉툭한 흰 눈썹·콧수염, 동그란 배, 회색 도포, 허리의 찻물 호리병.
// 피할 것: 길게 늘어진 흰 눈썹·긴 수염의 노고수(유명 영화 캐릭터), 동물 사부.
(function (root) {
  const C = {
    robe: "#8C8FA3", robeDark: "#6E7185", collar: "#F4F1E6", sash: "#4A4458", pants: "#5A5D70", shoe: "#2B2D3A",
    gourd: "#C98B4A", gourdDark: "#9A6532", cord: "#D9534F", hair: "#F4F1EA", hairShade: "#CFC9BD", pin: "#8C5A3C",
    line: "#22223B", skin: "#F2D2BC", cheek: "#EE9F98", mouth: "#6B2A3A", white: "#FFFFFF", eye: "#E0B354", cup: "#FFF8EA", tea: "#9C6B3A",
    z: "#8FB4FF", tear: "#8FD3FF",
  };
  const SW = 5;
  const PIVOT = {
    neck: [0, -168], shoulderL: [-50, -150], shoulderR: [50, -150],
    hipL: [-22, -52], hipR: [22, -52],
  };
  const EXPRESSIONS = ["neutral", "smile", "surprised", "sad", "stern", "doze", "open"];
  const POSES = ["stand", "walk", "wave", "look", "enter", "exit", "sip", "doze", "poke", "meditate"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 느긋하고 작게. 기본 자세는 두 손을 소매 안에 모은 채(armL·armR 안쪽) 살짝 흔들흔들.
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 1.5, armL: -18, armR: -18, liftL: 0, liftR: 0, head: s * 1.5, eyeX: 0, cup: 0, zz: 0, poke: 0, sit: 0, nod: 0 };
    if (name === "walk" || name === "enter" || name === "exit") { // 뒤뚱뒤뚱
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 4;
      q.liftL = Math.max(0, w) * 8;
      q.liftR = Math.max(0, -w) * 8;
      q.head = w * 4;
      q.dx = w * 3;
      if (name === "enter") q.dx += -420 * (1 - easeOut(p));
      if (name === "exit") q.dx += 420 * p * p;
    } else if (name === "wave") {
      q.armR = 104 + Math.sin(TAU * 1.5 * p) * 10;
      q.armL = -18;
      q.head = 4;
    } else if (name === "look") {
      q.head = s * 6;
      q.eyeX = s * 6;
    } else if (name === "sip") { // 찻잔을 입가로
      const k = easeOut(clamp01(p / 0.35));
      q.armR = q.armL = -18 - 14 * k;
      q.cup = k;
      q.head = -4 * k;
    } else if (name === "doze") { // 선 채로 꾸벅꾸벅, Zzz
      const n = Math.max(0, Math.sin(TAU * 1.5 * p));
      q.nod = n;
      q.head = 10 * n;
      q.dy = 3 * n;
      q.zz = p;
    } else if (name === "poke") { // 손가락 하나로 툭(무림 최강): 0~0.25 빠르게 뻗고 멈춤
      const k = easeOut(clamp01(p / 0.15));
      q.armR = -18 + 98 * k;
      q.armL = -18;
      q.poke = k;
      q.dy = 0;
    } else if (name === "meditate") { // 가부좌: 다리를 접어 앉는다, 손은 무릎 위
      q.sit = 1;
      q.armL = q.armR = 22;
      q.dy = 0;
      q.head = s * 1;
      q.zz = p * 0.5;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; }
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 12}" y="-56" width="24" height="44" rx="9" ${st(C.pants)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -5 : 5)}" cy="-10" rx="22" ry="11" ${st(C.shoe)}/></g>`;
  }
  // 가부좌 다리(몸 앞에 접힌 두 다리)
  const crossed = () => `<path d="M-96 -34 Q-90 -64 -40 -60 L40 -60 Q90 -64 96 -34 Q96 -6 60 -8 L-60 -8 Q-96 -6 -96 -34 Z" ${st(C.pants)}/>` +
    `<path d="M-40 -60 Q0 -40 40 -60" fill="none" stroke="${C.line}" stroke-width="4"/><ellipse cx="-70" cy="-20" rx="20" ry="11" ${st(C.shoe)}/><ellipse cx="70" cy="-20" rx="20" ry="11" ${st(C.shoe)}/>`;

  const fingerSvg = `<rect x="-4" y="70" width="8" height="24" rx="4" ${st(C.skin, 'stroke-width="4"')}/>`;

  // 넓은 소매 팔(손은 소매 안에서 반쯤 보임)
  function arm(side, angle, extra = "") {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` +
      `<circle cx="0" cy="66" r="12" ${st(C.skin)}/>` + extra +
      `<path d="M-15 -8 L15 -8 L26 54 Q0 64 -26 54 Z" ${st(C.robe)}/>` +
      `<path d="M-25 48 Q0 58 25 48" fill="none" stroke="${C.robeDark}" stroke-width="6" stroke-linecap="round"/></g>`;
  }

  const ROBE = "M-46 -172 L46 -172 Q84 -110 72 -46 Q0 -32 -72 -46 Q-84 -110 -46 -172 Z";
  function body() {
    return `<path d="${ROBE}" ${st(C.robe)}/>` +
      `<path d="M-26 -172 L18 -112 M26 -172 L0 -142" fill="none" stroke="${C.collar}" stroke-width="9" stroke-linecap="round"/>` + // 교차 깃
      `<path d="M-74 -96 Q0 -78 74 -96 L74 -82 Q0 -64 -74 -82 Z" ${st(C.sash)}/>` +
      // 허리의 호리병(왼쪽) + 붉은 끈
      `<path d="M-62 -84 q-8 4 -6 14" fill="none" stroke="${C.cord}" stroke-width="4"/>` +
      `<circle cx="-70" cy="-64" r="11" ${st(C.gourd, 'stroke-width="4.5"')}/><circle cx="-70" cy="-40" r="17" ${st(C.gourd, 'stroke-width="4.5"')}/>` +
      `<rect x="-74" y="-80" width="8" height="8" rx="2" fill="${C.gourdDark}" stroke="${C.line}" stroke-width="3"/>` +
      `<path d="M-70 -78 Q-62 -76 -64 -70" fill="none" stroke="${C.cord}" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M-30 -66 Q-34 -56 -40 -48 M34 -140 Q44 -120 50 -104" fill="none" stroke="${C.robeDark}" stroke-width="3.5" stroke-linecap="round"/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const closed = `<path d="M-12 0 Q0 6 12 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
  const happyEye = `<path d="M-12 3 Q0 -7 12 3" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
  const openEye = (r = 11) => `<circle r="${r}" fill="${C.white}" stroke="${C.line}" stroke-width="4"/><circle r="${r * 0.55}" fill="${C.eye}"/><circle r="${r * 0.28}" fill="${C.line}"/><circle cx="3" cy="-3" r="2.4" fill="${C.white}"/>`;
  // 짧고 뭉툭한 흰 눈썹(늘어뜨리지 않는다)
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.hair}" stroke-width="7" stroke-linecap="round"/>`;
  const FACES = {
    neutral: { eyeL: closed, eyeR: closed, brow: "M-14 0 Q0 -5 12 0", browY: -268, mouth: "calm" },
    smile: { eyeL: happyEye, eyeR: happyEye, brow: "M-14 -2 Q0 -8 12 -2", browY: -270, mouth: "laugh", blush: 0.85 },
    surprised: { eyeL: closed, eyeR: openEye(12), brow: "M-14 -4 Q0 -12 12 -6", browY: -276, mouth: "o" },
    sad: { eyeL: closed, eyeR: closed, brow: "M-14 -6 L12 2", browY: -266, mouth: "frown" },
    stern: { eyeL: `<path d="M-12 0 L12 -2" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`, eyeR: `<path d="M-12 0 L12 -2" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`, brow: "M-14 4 L12 -6", browY: -264, mouth: "flat" },
    doze: { eyeL: closed, eyeR: closed, brow: "M-14 0 Q0 -3 12 1", browY: -266, mouth: "snore", zz: true },
    open: { eyeL: openEye(), eyeR: openEye(), brow: "M-14 4 L12 -8", browY: -270, mouth: "flat", glint: true },
  };
  function mouthSvg(kind) {
    const y = -206;
    switch (kind) {
      case 0: return `<path d="M-7 ${y} L7 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="8" ry="5" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="10" ry="9" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "calm": return `<path d="M-9 ${y - 2} Q0 ${y + 5} 9 ${y - 2}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "laugh": return `<path d="M-14 ${y - 5} Q0 ${y + 14} 14 ${y - 5} Z" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="7" ry="9" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "frown": return `<path d="M-10 ${y + 3} Q0 ${y - 5} 10 ${y + 3}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "flat": return `<path d="M-9 ${y} L9 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "snore": return `<ellipse cx="0" cy="${y}" rx="6" ry="4" ${st(C.mouth, 'stroke-width="4"')}/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  // 머리: 민머리 + 정수리 작은 상투(나무 비녀), 큰 귓불, 짧은 흰 콧수염
  function head(expr, mouth, eyeX, zz) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.6;
    let s = `<circle cx="-74" cy="-240" r="16" ${st(C.skin)}/><circle cx="74" cy="-240" r="16" ${st(C.skin)}/>` +
      `<ellipse cx="-76" cy="-226" rx="8" ry="10" ${st(C.skin, 'stroke-width="4"')}/><ellipse cx="76" cy="-226" rx="8" ry="10" ${st(C.skin, 'stroke-width="4"')}/>` +
      `<circle cx="0" cy="-246" r="76" ${st(C.skin)}/>` +
      `<path d="M-40 -300 Q-20 -312 4 -310" fill="none" stroke="${C.white}" stroke-width="7" stroke-linecap="round" opacity="0.6"/>` + // 민머리 광
      `<circle cx="0" cy="-326" r="17" ${st(C.hair)}/><path d="M-26 -330 L26 -322" stroke="${C.line}" stroke-width="10" stroke-linecap="round"/><path d="M-26 -330 L26 -322" stroke="${C.pin}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-74 -258 Q-80 -226 -70 -208 M74 -258 Q80 -226 70 -208" fill="none" stroke="${C.hair}" stroke-width="10" stroke-linecap="round"/>` + // 옆머리 조금
      `<ellipse cx="44" cy="-218" rx="14" ry="8" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-44" cy="-218" rx="14" ry="8" fill="${C.cheek}" opacity="${blush}"/>`;
    s += `<g transform="translate(${eyeX} 0)">` +
      `<g transform="translate(-28 -244)">${f.eyeL}</g><g transform="translate(28 -244) scale(-1 1)">${f.eyeR}</g>` +
      pair(brow(f.brow), 28, f.browY) +
      `<path d="M-4 -226 Q-22 -228 -30 -214 Q-18 -218 -4 -218 Z M4 -226 Q22 -228 30 -214 Q18 -218 4 -218 Z" ${st(C.hair, 'stroke-width="4"')}/>` + // 짧은 콧수염
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>`;
    if (f.glint) s += `<path d="M-60 -290 l10 8 M60 -290 l-10 8" stroke="${C.eye}" stroke-width="5" stroke-linecap="round"/>`;
    return s;
  }
  // Zzz(머리 오른쪽 위로 떠오름)
  function zzSvg(t) {
    if (!t) return "";
    let s = "";
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.5 + i / 3) % 1;
      s += `<text x="${(90 + u * 40 + i * 8).toFixed(1)}" y="${(-300 - u * 90).toFixed(1)}" font-family="Pretendard, sans-serif" font-weight="800" font-size="${30 + i * 8}" fill="${C.z}" stroke="${C.line}" stroke-width="4" paint-order="stroke" opacity="${(1 - u).toFixed(2)}">z</text>`;
    }
    return s;
  }
  const pokeLines = (k) => k ? `<path d="M150 -120 l40 -6 M150 -100 l46 0 M150 -80 l40 6" stroke="${C.line}" stroke-width="5" stroke-linecap="round" opacity="${k.toFixed(2)}"/>` : "";

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), gourd(허리 호리병, 기본 true — body 에 포함), x, y, scale, flip, shade
  const shadeOverlay = (q, nx, ny) => `<clipPath id="guB"><path d="${ROBE}"/></clipPath><g clip-path="url(#guB)"><path d="M18 -172 L60 -172 L90 -46 L18 -46 Z" fill="#000" opacity="0.2"/><path d="M-46 -172 L46 -172 L52 -156 Q0 -144 -52 -156 Z" fill="#000" opacity="0.14"/></g>` +
    `<g transform="rotate(${q.head} ${nx} ${ny})"><clipPath id="guF"><circle cx="0" cy="-246" r="76"/></clipPath><path d="M-76 -246 a76 76 0 1 0 152 0 a76 76 0 1 0 -152 0 Z M-88.4 -260.1 a76 76 0 1 0 152 0 a76 76 0 1 0 -152 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#guF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sx = o.scale * (o.flip ? -1 : 1);
    const expr = o.pose === "doze" && o.expression === "neutral" ? "doze" : o.expression;
    const sitY = q.sit ? 40 : 0;
    const legs = q.sit ? "<!--L-->" + crossed() + "<!--/L-->" : leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR);
    // 찻잔: 소매 속 손으로는 입에 닿지 않으므로 턱 아래 몸 앞에 두 손으로 받친 모습(머리 위에 그림)
    const cupFront = q.cup ? `<g transform="translate(14 ${(-150 - 44 * q.cup).toFixed(1)})">` +
      `<path d="M30 -30 q-6 -10 0 -18 q6 -8 0 -16 M42 -26 q-6 -10 0 -18" fill="none" stroke="${C.white}" stroke-width="4" stroke-linecap="round" opacity="${(0.9 * q.cup).toFixed(2)}"/>` +
      `<path d="M-20 -24 L20 -24 Q18 4 0 6 Q-18 4 -20 -24 Z" ${st(C.cup, 'stroke-width="4"')}/><ellipse cx="0" cy="-24" rx="20" ry="5" fill="${C.tea}" stroke="${C.line}" stroke-width="3"/>` +
      `<circle cx="-18" cy="4" r="11" ${st(C.skin, 'stroke-width="4"')}/><circle cx="18" cy="4" r="11" ${st(C.skin, 'stroke-width="4"')}/></g>` : "";
    const upper = body() + arm(-1, q.armL) + arm(1, q.armR, q.poke ? fingerSvg : "") +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(expr, o.mouth, q.eyeX)}</g>` + cupFront + (o.shade ? shadeOverlay(q, nx, ny) : "");
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale})">` +
      (q.sit ? "" : legs) + `<g transform="translate(0 ${sitY})">${upper}</g>` + (q.sit ? legs : "") +
      "<!--L-->" + zzSvg(q.zz || (expr === "doze" ? o.p || 0.3 : 0)) + pokeLines(q.poke) + "<!--/L-->" + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${(q.sit ? 110 : 92) * k * o.scale}" ry="${15 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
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

  root.Gu = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 330 };
})(typeof window !== "undefined" ? window : globalThis);
