// Tofu (하얀 아기 고양이) — Pocket Shorts · Cozy Critters 고정 출연진. 작업지시서 6장, docs/shorts/cozy-critters.md.
// 네발 동물 리그: 몸은 옆모습(기본 오른쪽을 봄, flip 으로 왼쪽), 큰 머리는 카메라를 본다. Tofu.svg(opts)는 opts만으로 결정되는 순수 함수.
// 좌표: 원점 = 네 발 사이 바닥 가운데, 위쪽이 -y. 선 키(귀 끝까지) 약 220, 앉은 키 약 250.
// 상징: 하얀 털, 오른쪽 귀 끝만 갈색, 큰 청록 눈, 짧고 동그란 꼬리. 말하지 않는다(입 0·1·2 는 '야옹'용).
// 피할 것: 리본 단 흰 고양이(유명 캐릭터), 입 없는 얼굴.
(function (root) {
  const C = {
    fur: "#FFF8F0", furShade: "#ECE1D6", belly: "#FFFDF8", tip: "#B07A4A", inner: "#F6B8B0", nose: "#F4A7A0",
    eye: "#3FB8A8", eyeLight: "#9FE3D8", line: "#22223B", mouth: "#6B2A3A", tongue: "#E8828A", cheek: "#F6B0A8", white: "#FFFFFF",
    z: "#8FB4FF", tear: "#8FD3FF",
  };
  const SW = 5;
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "sleepy", "hunt"];
  const POSES = ["stand", "walk", "run", "sit", "wave", "look", "jump", "pounce", "startle", "loaf", "stretch", "enter", "exit"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 자세 종류: "stand"(네 발) · "sit"(앉음) · "loaf"(식빵 자세·잠)
  // legs: [앞-가까운, 앞-먼, 뒤-가까운, 뒤-먼] 각각 {lift, ang, len}
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const L = () => [{ lift: 0, ang: 0, len: 46 }, { lift: 0, ang: 0, len: 46 }, { lift: 0, ang: 0, len: 46 }, { lift: 0, ang: 0, len: 46 }];
    const q = { kind: "stand", dx: 0, dy: s * 1.5, rot: 0, legs: L(), head: s * 2, eyeX: 0, tail: 0, puff: 0, earFlat: 0, paw: 0, zz: 0, bodySy: 1 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.legs[0].lift = q.legs[3].lift = Math.max(0, w) * 10;
      q.legs[1].lift = q.legs[2].lift = Math.max(0, -w) * 10;
      q.legs[0].ang = q.legs[3].ang = -w * 12;
      q.legs[1].ang = q.legs[2].ang = w * 12;
      q.dy = -Math.abs(w) * 4;
      q.head = w * 3;
      q.tail = w * 6;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "run") { // 다다닥
      const w = Math.sin(TAU * 2 * p);
      q.legs[0].ang = q.legs[1].ang = -28 * w;
      q.legs[2].ang = q.legs[3].ang = 28 * w;
      q.legs[0].lift = q.legs[1].lift = Math.max(0, w) * 14;
      q.legs[2].lift = q.legs[3].lift = Math.max(0, -w) * 14;
      q.dy = -Math.abs(w) * 14;
      q.rot = -w * 5;
      q.head = -4;
      q.earFlat = 0.4;
    } else if (name === "sit") {
      q.kind = "sit";
      q.tail = s * 4;
    } else if (name === "wave") { // 앉아서 앞발 하나 들어 흔들기
      q.kind = "sit";
      q.paw = 1;
      q.legs[0].ang = -130 + Math.sin(TAU * 2 * p) * 14;
      q.head = 6;
    } else if (name === "look") {
      q.head = s * 8;
      q.eyeX = s * 7;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.bodySy = 1 - 0.12 * k; q.legs.forEach((g) => (g.len = 46 - 10 * k));
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -130 * 4 * u * (1 - u); q.legs[0].ang = q.legs[1].ang = -30; q.legs[2].ang = q.legs[3].ang = 30; q.rot = -10 * (1 - 2 * u);
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.bodySy = 1 - 0.1 * k;
      }
    } else if (name === "pounce") { // 엉덩이 실룩 → 앞으로 덮치기
      if (p < 0.4) {
        q.rot = 10; q.legs[0].len = q.legs[1].len = 34; q.tail = Math.sin(TAU * 4 * p) * 14; q.dy = 0;
      } else {
        const u = clamp01((p - 0.4) / 0.5);
        q.dy = -90 * 4 * u * (1 - u); q.dx = 160 * easeOut(u); q.rot = -16 * (1 - u);
        q.legs[0].ang = q.legs[1].ang = -60 * (1 - u); q.legs[2].ang = q.legs[3].ang = 40 * (1 - u);
      }
    } else if (name === "startle") { // 깜짝: 다리 쭉, 등 둥글게, 꼬리·털 부풀기
      const k = easeOut(clamp01(p / 0.15));
      q.legs.forEach((g) => (g.len = 46 + 18 * k));
      q.bodySy = 1 + 0.12 * k;
      q.puff = k;
      q.earFlat = 0.45 * k;
      q.dy = -6 * k + Math.sin(TAU * 10 * p) * 2 * k;
    } else if (name === "loaf") { // 식빵 자세로 잠
      q.kind = "loaf";
      q.zz = p;
      q.dy = Math.sin(TAU * p) * 1.5;
    } else if (name === "stretch") { // 앞으로 쭉 기지개
      const k = Math.sin(Math.PI * clamp01(p / 0.9));
      q.rot = 14 * k;
      q.legs[0].len = q.legs[1].len = 46 - 18 * k;
      q.legs[0].ang = q.legs[1].ang = -40 * k;
      q.tail = 10 * k;
      q.dy = 0;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function legSvg(x, top, g, far) {
    return "<!--L-->" + `<g transform="translate(${x} ${top - g.lift}) rotate(${g.ang})">` +
      `<rect x="-11" y="-4" width="22" height="${g.len}" rx="10" ${st(far ? C.furShade : C.fur)}/>` +
      `<ellipse cx="4" cy="${g.len - 4}" rx="14" ry="9" ${st(far ? C.furShade : C.fur)}/></g>` + "<!--/L-->";
  }

  // 머리(로컬 원점 = 머리 중심, 반지름 54)
  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const eye = (ry = 14) => `<ellipse rx="11.5" ry="${ry}" fill="${C.line}"/><ellipse cy="${(ry * 0.25).toFixed(1)}" rx="9" ry="${(ry * 0.62).toFixed(1)}" fill="${C.eye}"/><ellipse cy="${(ry * 0.45).toFixed(1)}" rx="5" ry="${(ry * 0.25).toFixed(1)}" fill="${C.eyeLight}"/><circle cx="4" cy="-5" r="4.4" fill="${C.white}"/><circle cx="-3.5" cy="5" r="2" fill="${C.white}"/>`;
  const slit = (ry = 14) => `<ellipse rx="11.5" ry="${ry}" fill="${C.eye}" stroke="${C.line}" stroke-width="4"/><ellipse rx="3.2" ry="${ry - 3}" fill="${C.line}"/><circle cx="4" cy="-6" r="3" fill="${C.white}"/>`;
  const shutEye = `<path d="M-11 0 Q0 6 11 0" fill="none" stroke="${C.line}" stroke-width="5.5" stroke-linecap="round"/>`;
  const FACES = {
    neutral: { eye: eye(), mouth: "w" },
    happy: { eye: `<path d="M-11 3 Q0 -8 11 3" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`, mouth: "open", blush: 0.9 },
    surprised: { eye: `<circle r="13" fill="${C.white}" stroke="${C.line}" stroke-width="4.5"/><circle r="5.5" fill="${C.line}"/>`, mouth: "o" },
    sad: { eye: eye(12) + `<path d="M-12 -13 L12 -8" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`, mouth: "frown", tear: true },
    angry: { eye: slit(11) + `<path d="M-13 -12 L12 -6" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`, mouth: "hiss" },
    embarrassed: { eye: `<path d="M9 -9 L-7 0 L9 9" fill="none" stroke="${C.line}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`, mouth: "wavy", sweat: true, blush: 1 },
    sleepy: { eye: shutEye, mouth: "w", blush: 0.6 },
    hunt: { eye: `<ellipse rx="11.5" ry="13" fill="${C.line}"/><ellipse rx="9" ry="10" fill="${C.eye}"/><circle r="7" fill="${C.line}"/><circle cx="3" cy="-4" r="3" fill="${C.white}"/>` + `<path d="M-13 -12 L12 -9" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`, mouth: "flat" },
  };
  function mouthSvg(kind) {
    const y = 22;
    switch (kind) {
      case 0: case "w": return `<path d="M-11 ${y} q5.5 7 11 0 q5.5 7 11 0" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      case 1: return `<path d="M-11 ${y} q5.5 7 11 0 q5.5 7 11 0" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="0" cy="${y + 8}" rx="6" ry="5" ${st(C.mouth, 'stroke-width="3.5"')}/>`;
      case 2: case "open": return `<path d="M-10 ${y} Q0 ${y + 18} 10 ${y} Q0 ${y + 4} -10 ${y} Z" ${st(C.mouth, 'stroke-width="3.5"')}/><ellipse cx="0" cy="${y + 8}" rx="4.5" ry="3" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y + 4}" rx="6" ry="7.5" ${st(C.mouth, 'stroke-width="3.5"')}/>`;
      case "frown": return `<path d="M-9 ${y + 6} Q0 ${y - 1} 9 ${y + 6}" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round"/>`;
      case "hiss": return `<path d="M-13 ${y - 1} L13 ${y - 1} Q8 ${y + 16} 0 ${y + 16} Q-8 ${y + 16} -13 ${y - 1} Z" ${st(C.mouth, 'stroke-width="3.5"')}/><path d="M-8 ${y} l2 6 l2 -6 M4 ${y} l2 6 l2 -6" fill="${C.white}"/>`;
      case "wavy": return `<path d="M-13 ${y + 2} q3.25 -5 6.5 0 t6.5 0 t6.5 0 t6.5 0" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round"/>`;
      case "flat": return `<path d="M-7 ${y + 2} L7 ${y + 2}" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }
  function head(expr, mouth, eyeX, earFlat) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const ear = (side) => { // side -1 왼쪽, 1 오른쪽(오른쪽 귀 끝만 갈색)
      const flat = earFlat * 26 * side;
      const tipx = side * 40 + flat, tipy = -74 + earFlat * 22;
      const base = side < 0 ? "M-46 -24 L-10 -48" : "M10 -48 L46 -24";
      const outer = `${base} L${tipx} ${tipy} Z`;
      let s = `<path d="${outer}" ${st(C.fur)}/>` + `<path d="M${side * 34} -34 L${side * 18} -46 L${side * 34 + flat * 0.7} ${-62 + earFlat * 16} Z" fill="${C.inner}"/>`;
      if (side > 0) s += `<clipPath id="tfEar"><path d="${outer}"/></clipPath><path clip-path="url(#tfEar)" d="M${tipx - 30} ${tipy + 20} L${tipx + 30} ${tipy + 20} L${tipx + 30} ${tipy - 30} L${tipx - 30} ${tipy - 30} Z" fill="${C.tip}"/>` +
        `<path d="${outer}" fill="none" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round"/>`;
      return s;
    };
    const blush = f.blush || 0.55;
    return ear(-1) + ear(1) +
      `<ellipse cx="0" cy="0" rx="58" ry="52" ${st(C.fur)}/>` +
      `<path d="M-56 6 l-12 -4 M-56 14 l-13 2 M56 6 l12 -4 M56 14 l13 2" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>` + // 볼 털
      `<ellipse cx="-34" cy="16" rx="11" ry="6.5" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="34" cy="16" rx="11" ry="6.5" fill="${C.cheek}" opacity="${blush}"/>` +
      `<g transform="translate(${eyeX} 0)">` + pair(f.eye, 22, -4) +
      `<path d="M-5 11 L5 11 L0 17 Z" fill="${C.nose}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/>` +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) +
      `<path d="M-30 18 L-62 12 M-30 24 L-62 28 M30 18 L62 12 M30 24 L62 28" stroke="${C.line}" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/></g>` + // 수염
      (f.tear ? `<path d="M-24 10 q-6 10 0 14 q6 -4 0 -14 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>` : "") +
      (f.sweat ? `<path d="M50 -34 q-9 14 0 19 q9 -5 0 -19 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3.5"/>` : "");
  }

  const tailSvg = (x, y, r, puff) => `<g transform="translate(${x} ${y})">` +
    (puff ? `<path d="M${-r * 1.6} 0 l${r * 0.4} ${-r * 0.6} l${r * 0.1} ${-r * 0.8} l${r * 0.6} ${r * 0.2} l${r * 0.6} ${-r * 0.7} l${r * 0.3} ${r * 0.8} l${r * 0.8} ${r * 0.1} l${-r * 0.2} ${r * 0.8} l${r * 0.4} ${r * 0.7} l${-r * 0.9} ${r * 0.2} l${-r * 0.5} ${r * 0.6} l${-r * 0.5} ${-r * 0.6} Z" ${st(C.fur)}/>` : "") +
    `<circle r="${r}" ${st(C.fur)}/><path d="M${-r * 0.4} ${-r * 0.2} q${r * 0.3} ${-r * 0.4} ${r * 0.7} 0" fill="none" stroke="${C.furShade}" stroke-width="3" stroke-linecap="round"/></g>`;
  // 놀람 털 가시(몸 위쪽)
  const spikes = (k) => k ? `<path d="M-50 -98 l6 -14 l8 12 l8 -16 l8 14 l10 -14 l6 14 l10 -12 l4 14" fill="none" stroke="${C.line}" stroke-width="4" stroke-linejoin="round" opacity="${k.toFixed(2)}"/>` : "";

  function zzSvg(t) {
    if (!t) return "";
    let s = "";
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.5 + i / 3) % 1;
      s += `<text x="${(96 + u * 30 + i * 6).toFixed(1)}" y="${(-128 - u * 70).toFixed(1)}" font-family="Pretendard, sans-serif" font-weight="800" font-size="${24 + i * 7}" fill="${C.z}" stroke="${C.line}" stroke-width="4" paint-order="stroke" opacity="${(1 - u).toFixed(2)}">z</text>`;
    }
    return s;
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 '야옹'), x, y, scale, flip(true 면 왼쪽을 봄), shade
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const expr = o.pose === "loaf" && o.expression === "neutral" ? "sleepy" : o.expression;
    let s = "";
    let headAt, bodyPath, clipBody;
    if (q.kind === "sit") {
      headAt = [26, -152];
      bodyPath = "M-46 -60 Q-52 -128 6 -132 Q52 -128 48 -60 Q46 -22 0 -20 Q-44 -22 -46 -60 Z";
      s += tailSvg(-58, -16 + q.tail, 15, 0);
      s += legSvg(16, -66, { lift: 0, ang: 0, len: 66 }, true);
      s += `<path d="${bodyPath}" ${st(C.fur)}/><ellipse cx="12" cy="-70" rx="22" ry="34" fill="${C.belly}"/>`;
      s += `<ellipse cx="-24" cy="-34" rx="34" ry="30" ${st(C.fur)}/><ellipse cx="-6" cy="-8" rx="18" ry="9" ${st(C.fur)}/>`; // 뒷다리 허벅지 + 발
      s += legSvg(32, -66, q.paw ? { lift: 4, ang: q.legs[0].ang, len: 50 } : { lift: 0, ang: 0, len: 66 }, false);
      clipBody = bodyPath;
    } else if (q.kind === "loaf") {
      headAt = [50, -86];
      bodyPath = "M-74 -36 Q-74 -76 -10 -78 Q60 -80 70 -40 Q72 -4 0 -4 Q-74 -4 -74 -36 Z";
      s += tailSvg(-72, -26, 14, 0);
      s += `<path d="${bodyPath}" ${st(C.fur)}/>`;
      s += `<ellipse cx="42" cy="-6" rx="15" ry="9" ${st(C.fur)}/><ellipse cx="22" cy="-6" rx="15" ry="9" ${st(C.fur)}/>`;
      clipBody = bodyPath;
    } else {
      headAt = [58, -124];
      const sy = q.bodySy;
      const legTop = -44;
      bodyPath = `M-66 ${-62 * sy} Q-66 ${-104 * sy} -10 ${-104 * sy} L20 ${-104 * sy} Q70 ${-104 * sy} 70 ${-62 * sy} Q70 ${-24 * sy} 20 ${-24 * sy} L-10 ${-24 * sy} Q-66 ${-24 * sy} -66 ${-62 * sy} Z`;
      s += legSvg(24, legTop, q.legs[1], true) + legSvg(-52, legTop, q.legs[3], true);
      s += tailSvg(-70, -86 * sy + q.tail * 0.4, 15 + q.puff * 9, q.puff);
      s += `<path d="${bodyPath}" ${st(C.fur)}/><ellipse cx="6" cy="${-34 * sy}" rx="44" ry="10" fill="${C.belly}"/>` + spikes(q.puff);
      s += legSvg(40, legTop, q.legs[0], false) + legSvg(-36, legTop, q.legs[2], false);
      clipBody = bodyPath;
      // 다리가 길어지면(놀람) 몸을 들어 올린다
      const lift = Math.max(0, q.legs[0].len - 46);
      s = `<g transform="translate(0 ${-lift})">${s}</g>`;
      headAt = [58, -124 - lift];
    }
    const shade = o.shade ? `<clipPath id="tfB"><path d="${clipBody}"/></clipPath><g clip-path="url(#tfB)"><rect x="-90" y="-40" width="180" height="60" fill="#000" opacity="0.1"/></g>` : "";
    const headSvg = `<g transform="translate(${headAt[0]} ${headAt[1]}) rotate(${q.head})">${head(expr, o.mouth, q.eyeX, q.earFlat)}` +
      (o.shade ? `<clipPath id="tfF"><ellipse rx="58" ry="52"/></clipPath><path d="M-58 0 a58 52 0 1 0 116 0 a58 52 0 1 0 -116 0 Z M-70 -12 a58 52 0 1 0 116 0 a58 52 0 1 0 -116 0 Z" fill-rule="evenodd" fill="#000" opacity="0.13" clip-path="url(#tfF)"/>` : "") + `</g>`;
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale})">` +
      `<g transform="rotate(${q.rot} -44 0)">${s}${shade}${headSvg}</g>` + "<!--L-->" + zzSvg(q.zz) + "<!--/L-->" + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + (q.dx + (q.kind === "sit" ? 0 : 0)) * o.scale}" cy="${o.y}" rx="${(q.kind === "sit" ? 70 : 92) * k * o.scale}" ry="${12 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  const T25 = "0 " + Array(24).fill(1).join(" ");
  const olf = (id, sigma) => `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">` +
    `<feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>` +
    `<feGaussianBlur in="a" stdDeviation="${sigma}" result="b"/><feComponentTransfer in="b" result="d"><feFuncA type="discrete" tableValues="${T25}"/></feComponentTransfer>` +
    `<feFlood flood-color="#22223B"/><feComposite in2="d" operator="in" result="o"/>` +
    `<feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const OUTLINE = `<defs>${olf("chOL", 3)}${olf("chOL2", 1.4)}</defs>`;   // 동물은 몸이 작아 바깥선을 조금 가늘게(σ3 ≈ 5px)
  function svg(opts = {}) {
    const raw = svgRaw(opts), i = raw.indexOf(">") + 1, inner = raw.slice(i, raw.length - 4);
    const out = inner.split(/<!--\/?L-->/).map((seg, k) => (seg ? `<g filter="url(#${k % 2 ? "chOL2" : "chOL"})">${seg}</g>` : "")).join("");
    return raw.slice(0, i) + OUTLINE + out + `</g>`;
  }

  root.Tofu = { svg, shadow, pose, COLORS: C, EXPRESSIONS, POSES, HEIGHT: 220 };
})(typeof window !== "undefined" ? window : globalThis);
