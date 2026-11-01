// Tofu (하얀 아기 고양이) — Pocket Shorts · Cozy Critters 고정 출연진. 작업지시서 6장, docs/shorts/cozy-critters.md.
// 네발 동물 리그: 몸은 옆모습(기본 오른쪽을 봄, flip 으로 왼쪽), 큰 머리는 카메라를 본다. Tofu.svg(opts)는 opts만으로 결정되는 순수 함수.
// 좌표: 원점 = 네 발 사이 바닥 가운데, 위쪽이 -y. 선 키(귀 끝까지) 약 220, 앉은 키 약 250.
// 상징: 하얀 털, 오른쪽 귀 끝만 갈색, 큰 청록 눈, 짧고 동그란 꼬리. 말하지 않는다(입 0·1·2 는 '야옹'용).
// 피할 것: 리본 단 흰 고양이(유명 캐릭터), 입 없는 얼굴.
// 그림체(2026-11-01 영주 승인 '푹신'): 굵은 외곽선 대신 털 그라데이션 + 털 가장자리(고정 seed feTurbulence, 매 프레임 같음) + 유리알 눈 + 역광. 얼굴(눈·코·입)은 털 필터 밖에 그려 번지지 않게.
(function (root) {
  const C = {
    fur: "#FFF8F0", furShade: "#ECE1D6", furEdge: "#D9CBBE", belly: "#FFFFFF", tip: "#B07A4A", inner: "#F6B8B0", nose: "#F08A93", whisker: "#CFC3B8",
    eye: "#3FB8A8", eyeLight: "#9FE3D8", line: "#3A2E2E", mouth: "#6B2A3A", tongue: "#E8828A", cheek: "#F6B0A8", white: "#FFFFFF",
    z: "#8FB4FF", tear: "#8FD3FF",
  };
  const SW = 5;
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "sleepy", "hunt"];
  const POSES = ["stand", "walk", "run", "sit", "wave", "look", "jump", "pounce", "startle", "loaf", "stretch", "enter", "exit"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const PF = `fill="url(#tfFurG)" stroke="#BCA999" stroke-width="2.5"`, PFAR = `fill="url(#tfFarG)" stroke="#AE9B8B" stroke-width="2.5"`;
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
      `<rect x="-11" y="-4" width="22" height="${g.len}" rx="10" ${far ? PFAR : PF}/>` +
      `<ellipse cx="4" cy="${g.len - 4}" rx="14" ry="9" ${far ? PFAR : PF}/></g>` + "<!--/L-->";
  }

  // 유리알 눈: 흰자 + 청록 홍채 그라데이션 + 동공 + 큰 반짝임 둘 + 윗눈꺼풀 선
  const eye = (ry = 17, pr = 0.42) => `<ellipse rx="${(ry * 0.88).toFixed(1)}" ry="${ry}" fill="#FFFFFF" stroke="#E6DCD2" stroke-width="1.5"/>` +
    `<circle cy="2" r="${(ry * 0.74).toFixed(1)}" fill="url(#tfIris)"/><circle cy="3" r="${(ry * pr).toFixed(1)}" fill="url(#tfPup)"/>` +
    `<ellipse cx="${(ry * 0.28).toFixed(1)}" cy="${(-ry * 0.32).toFixed(1)}" rx="${(ry * 0.25).toFixed(1)}" ry="${(ry * 0.19).toFixed(1)}" fill="#FFFFFF"/><circle cx="${(-ry * 0.3).toFixed(1)}" cy="${(ry * 0.42).toFixed(1)}" r="${(ry * 0.1).toFixed(1)}" fill="#FFFFFF" opacity="0.85"/>` +
    `<path d="M${-ry} ${(-ry * 0.2).toFixed(1)} Q0 ${(-ry * 1.25).toFixed(1)} ${ry} ${(-ry * 0.2).toFixed(1)}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`;
  const lidCut = (d) => `<path d="${d}" fill="#F7F0E8"/>`;   // 반쯤 감긴 눈꺼풀(털색)
  const arcEye = (up) => `<path d="M-13 ${up ? 3 : -1} Q0 ${up ? -9 : 7} 13 ${up ? 3 : -1}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
  const FACES = {
    neutral: { eye: eye(), mouth: "w" },
    happy: { eye: arcEye(true), mouth: "open", blush: 1 },
    surprised: { eye: eye(18, 0.24), mouth: "o" },
    sad: { eye: eye(16) + lidCut("M-16 -18 L16 -18 L16 -10 Q0 -14 -16 -4 Z") + `<path d="M-16 -4 Q0 -14 16 -10" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`, mouth: "frown", tear: true },
    angry: { eye: eye(15, 0.36) + lidCut("M-16 -18 L16 -18 L16 -2 L-16 -12 Z") + `<path d="M-16 -12 L16 -2" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`, mouth: "hiss" },
    embarrassed: { eye: `<path d="M9 -9 L-7 0 L9 9" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, mouth: "wavy", sweat: true, blush: 1 },
    sleepy: { eye: arcEye(false), mouth: "w", blush: 0.7 },
    hunt: { eye: eye(17, 0.6) + lidCut("M-16 -18 L16 -18 L16 -9 L-16 -9 Z") + `<path d="M-16 -9 L16 -9" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`, mouth: "flat" },
  };
  function mouthSvg(kind) {
    const y = 24;
    switch (kind) {
      case 0: case "w": return `<path d="M-10 ${y} q5 6 10 0 q5 6 10 0" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      case 1: return `<path d="M-10 ${y} q5 6 10 0 q5 6 10 0" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="0" cy="${y + 8}" rx="5.5" ry="5" fill="${C.mouth}"/>`;
      case 2: case "open": return `<path d="M-10 ${y} Q0 ${y + 18} 10 ${y} Q0 ${y + 4} -10 ${y} Z" fill="${C.mouth}"/><ellipse cx="0" cy="${y + 9}" rx="4.5" ry="3" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y + 5}" rx="6" ry="8" fill="${C.mouth}"/><ellipse cx="0" cy="${y + 9}" rx="3.5" ry="2.5" fill="${C.tongue}"/>`;
      case "frown": return `<path d="M-8 ${y + 6} Q0 ${y - 1} 8 ${y + 6}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
      case "hiss": return `<path d="M-12 ${y - 1} L12 ${y - 1} Q8 ${y + 15} 0 ${y + 15} Q-8 ${y + 15} -12 ${y - 1} Z" fill="${C.mouth}"/><path d="M-8 ${y} l2 6 l2 -6 M4 ${y} l2 6 l2 -6" fill="${C.white}"/>`;
      case "wavy": return `<path d="M-12 ${y + 2} q3 -5 6 0 t6 0 t6 0 t6 0" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
      case "flat": return `<path d="M-6 ${y + 2} L6 ${y + 2}" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }
  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 머리 털(귀 + 얼굴판 + 역광) — 털 필터 안에 그린다
  function headFur(earFlat) {
    const ear = (side) => {
      const flat = earFlat * 26 * side;
      const tipx = side * 40 + flat, tipy = -74 + earFlat * 22;
      const base = side < 0 ? "M-46 -24 L-10 -48" : "M10 -48 L46 -24";
      const outer = `${base} L${tipx} ${tipy} Z`;
      let s = `<path d="${outer}" ${PF}/>` + `<path d="M${side * 34} -34 L${side * 18} -46 L${side * 34 + flat * 0.7} ${-62 + earFlat * 16} Z" fill="url(#tfEarIn)"/>`;
      if (side > 0) s += `<clipPath id="tfEar"><path d="${outer}"/></clipPath><path clip-path="url(#tfEar)" d="M${tipx - 30} ${tipy + 12} L${tipx + 30} ${tipy + 12} L${tipx + 30} ${tipy - 30} L${tipx - 30} ${tipy - 30} Z" fill="url(#tfTipG)"/>`;
      return s;
    };
    return ear(-1) + ear(1) + `<ellipse cx="0" cy="0" rx="60" ry="53" ${PF}/>`;
  }
  // 얼굴(눈·코·입·볼·수염) — 털 필터 밖
  function headFace(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.7;
    return `<ellipse cx="0" cy="0" rx="60" ry="53" fill="url(#tfRim)"/>` +
      `<ellipse cx="-36" cy="18" rx="15" ry="9" fill="url(#tfBlush)" opacity="${blush}"/><ellipse cx="36" cy="18" rx="15" ry="9" fill="url(#tfBlush)" opacity="${blush}"/>` +
      `<g transform="translate(${eyeX} 0)">` + pair(f.eye, 24, -2) +
      `<path d="M-5 13 Q0 10 5 13 Q0 20 -5 13 Z" fill="${C.nose}"/><ellipse cx="-1.5" cy="13" rx="1.6" ry="1" fill="#FFFFFF" opacity="0.8"/>` +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) +
      `<path d="M-36 20 L-74 14 M-36 26 L-74 30 M36 20 L74 14 M36 26 L74 30" stroke="${C.whisker}" stroke-width="2" stroke-linecap="round"/></g>` +
      (f.tear ? `<path d="M-26 12 q-6 10 0 14 q6 -4 0 -14 Z" fill="${C.tear}" opacity="0.9"/>` : "") +
      (f.sweat ? `<path d="M52 -34 q-9 14 0 19 q9 -5 0 -19 Z" fill="${C.tear}" opacity="0.9"/>` : "");
  }

  const tailSvg = (x, y, r, puff) => `<g transform="translate(${x} ${y})">` +
    (puff ? `<path d="M${-r * 1.6} 0 l${r * 0.4} ${-r * 0.6} l${r * 0.1} ${-r * 0.8} l${r * 0.6} ${r * 0.2} l${r * 0.6} ${-r * 0.7} l${r * 0.3} ${r * 0.8} l${r * 0.8} ${r * 0.1} l${-r * 0.2} ${r * 0.8} l${r * 0.4} ${r * 0.7} l${-r * 0.9} ${r * 0.2} l${-r * 0.5} ${r * 0.6} l${-r * 0.5} ${-r * 0.6} Z" ${PF}/>` : "") +
    `<circle r="${r}" ${PF}/><path d="M${-r * 0.4} ${-r * 0.2} q${r * 0.3} ${-r * 0.4} ${r * 0.7} 0" fill="none" stroke="${C.furShade}" stroke-width="3" stroke-linecap="round"/></g>`;
  // 놀람 털 가시(몸 위쪽)
  const spikes = (k) => k ? `<path d="M-50 -98 l6 -14 l8 12 l8 -16 l8 14 l10 -14 l6 14 l10 -12 l4 14" fill="none" stroke="${C.furEdge}" stroke-width="6" stroke-linejoin="round" opacity="${k.toFixed(2)}"/>` : "";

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
      s += `<path d="${bodyPath}" ${PF}/><ellipse cx="12" cy="-70" rx="22" ry="34" fill="${C.belly}"/>`;
      s += `<ellipse cx="-24" cy="-34" rx="34" ry="30" ${PF}/><ellipse cx="-6" cy="-8" rx="18" ry="9" ${PF}/>`; // 뒷다리 허벅지 + 발
      s += legSvg(32, -66, q.paw ? { lift: 4, ang: q.legs[0].ang, len: 50 } : { lift: 0, ang: 0, len: 66 }, false);
      clipBody = bodyPath;
    } else if (q.kind === "loaf") {
      headAt = [50, -86];
      bodyPath = "M-74 -36 Q-74 -76 -10 -78 Q60 -80 70 -40 Q72 -4 0 -4 Q-74 -4 -74 -36 Z";
      s += tailSvg(-72, -26, 14, 0);
      s += `<path d="${bodyPath}" ${PF}/>`;
      s += `<ellipse cx="42" cy="-6" rx="15" ry="9" ${PF}/><ellipse cx="22" cy="-6" rx="15" ry="9" ${PF}/>`;
      clipBody = bodyPath;
    } else {
      headAt = [58, -124];
      const sy = q.bodySy;
      const legTop = -44;
      bodyPath = `M-66 ${-62 * sy} Q-66 ${-104 * sy} -10 ${-104 * sy} L20 ${-104 * sy} Q70 ${-104 * sy} 70 ${-62 * sy} Q70 ${-24 * sy} 20 ${-24 * sy} L-10 ${-24 * sy} Q-66 ${-24 * sy} -66 ${-62 * sy} Z`;
      s += legSvg(24, legTop, q.legs[1], true) + legSvg(-52, legTop, q.legs[3], true);
      s += tailSvg(-70, -86 * sy + q.tail * 0.4, 15 + q.puff * 9, q.puff);
      s += `<path d="${bodyPath}" ${PF}/><ellipse cx="6" cy="${-34 * sy}" rx="44" ry="10" fill="${C.belly}"/>` + spikes(q.puff);
      s += legSvg(40, legTop, q.legs[0], false) + legSvg(-36, legTop, q.legs[2], false);
      clipBody = bodyPath;
      // 다리가 길어지면(놀람) 몸을 들어 올린다
      const lift = Math.max(0, q.legs[0].len - 46);
      s = `<g transform="translate(0 ${-lift})">${s}</g>`;
      headAt = [58, -124 - lift];
    }
    // 털 층(털 가장자리 필터) → 얼굴 층(필터 밖). 셰이딩은 털 그라데이션이 맡는다(shade 옵션은 바닥 쪽 어둠만).
    const hT = `translate(${headAt[0]} ${headAt[1]}) rotate(${q.head})`;
    const under = o.shade ? `<clipPath id="tfB"><path d="${clipBody}"/></clipPath><g clip-path="url(#tfB)"><rect x="-90" y="-46" width="180" height="60" fill="#8A6E5A" opacity="0.12"/></g>` : "";
    const furLayer = `<g filter="url(#tfFur)">${s}${under}<g transform="${hT}">${headFur(q.earFlat)}</g></g>`;
    const faceLayer = `<g transform="${hT}">${headFace(expr, o.mouth, q.eyeX)}</g>`;
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale})">` +
      `<g transform="rotate(${q.rot} -44 0)">${furLayer}${faceLayer}</g>` + zzSvg(q.zz) + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + (q.dx + (q.kind === "sit" ? 0 : 0)) * o.scale}" cy="${o.y}" rx="${(q.kind === "sit" ? 70 : 92) * k * o.scale}" ry="${12 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  // 그라데이션·털 필터(id 는 tf 접두). 털 가장자리는 고정 seed 의 feTurbulence 라 같은 opts 면 항상 같은 그림.
  const DEFS = `<defs>` +
    `<radialGradient id="tfFurG" cx="40%" cy="28%" r="78%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.62" stop-color="#F6EEE6"/><stop offset="1" stop-color="#CDBFB2"/></radialGradient>` +
    `<radialGradient id="tfFarG" cx="40%" cy="28%" r="78%"><stop offset="0" stop-color="#F1E8DF"/><stop offset="1" stop-color="#BDAE9F"/></radialGradient>` +
    `<radialGradient id="tfIris" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="#9FF0E2"/><stop offset="0.55" stop-color="#2FA796"/><stop offset="1" stop-color="#145A52"/></radialGradient>` +
    `<radialGradient id="tfPup" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#3A2A2A"/><stop offset="1" stop-color="#0E0A0A"/></radialGradient>` +
    `<radialGradient id="tfEarIn" cx="50%" cy="70%" r="70%"><stop offset="0" stop-color="#FFC9C2"/><stop offset="1" stop-color="#E89C93"/></radialGradient>` +
    `<radialGradient id="tfTipG" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#D9A06A"/><stop offset="1" stop-color="#8E5A2E"/></radialGradient>` +
    `<radialGradient id="tfBlush"><stop offset="0" stop-color="#FF9F9A" stop-opacity="0.75"/><stop offset="1" stop-color="#FF9F9A" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="tfRim"><stop offset="0.78" stop-color="#FFE7B8" stop-opacity="0"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0.35"/></radialGradient>` +
    `<filter id="tfFur" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.33 0.17" numOctaves="2" seed="7" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  function svg(opts = {}) {
    const raw = svgRaw(opts), i = raw.indexOf(">") + 1;
    return raw.slice(0, i) + DEFS + raw.slice(i);
  }

  root.Tofu = { svg, shadow, pose, COLORS: C, EXPRESSIONS, POSES, HEIGHT: 220 };
})(typeof window !== "undefined" ? window : globalThis);
