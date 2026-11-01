// Clover (모래색 아기 토끼, 한쪽 귀가 접힘) — Pocket Shorts · Tiny Fables 고정 출연진. 작업지시서 6장, docs/shorts/tiny-fables.md.
// 네발 동물 리그(Tofu 와 같음): 몸은 옆모습(기본 오른쪽을 봄, flip 으로 왼쪽), 큰 머리는 카메라를 본다. Clover.svg(opts)는 opts만으로 결정되는 순수 함수.
// 좌표: 원점 = 발 사이 바닥 가운데, 위쪽이 -y. 선 키(선 귀 끝까지) 약 250, 앉은 키 약 280.
// 상징: 모래색 털 + 흰 배·꼬리, 오른쪽 귀만 옆으로 접힘, 호박색 유리알 눈, 목의 클로버 잎 스카프. 빠르고 자랑하기 좋아하고 성급하다. 말하지 않는다.
// 피할 것: 파란 재킷 토끼·당근 문 회색 토끼·X 입 흰 토끼(유명 캐릭터).
// 그림체: '푹신'(2026-11-01 영주 승인) — 털 그라데이션 + 털 가장자리(고정 seed) + 유리알 눈 + 역광. 얼굴·스카프는 털 필터 밖.
(function (root) {
  const C = {
    furHi: "#FBEFD9", fur: "#E8CFA8", furLo: "#BFA27A", edge: "#A8875E", edgeFar: "#957650", belly: "#FFF8EE", bellyLo: "#E9DCC6",
    lid: "#EBD5B2", line: "#3A2E2E", mouth: "#6B2A3A", tongue: "#E8828A", nose: "#F08A93", whisker: "#CDB894",
    irisHi: "#FFD58A", iris: "#D98A2B", irisLo: "#7A4A12", scarf: "#7DBB5A", scarfDark: "#5E9A44", z: "#8FB4FF", tear: "#8FD3FF",
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "sleepy", "proud"];
  const POSES = ["stand", "walk", "hop", "run", "sit", "wave", "brag", "look", "jump", "startle", "loaf", "enter", "exit"];
  const EXTRA_DEFS = "";
  // ---- 공통 '푹신' 동물 코드(Tiny Fables 3종 공용 틀에서 복사, 접두 cl) ----
  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const PF = `fill="url(#clFurG)" stroke="${C.edge}" stroke-width="2.5"`, PFAR = `fill="url(#clFarG)" stroke="${C.edgeFar}" stroke-width="2.5"`;
  const PB = `fill="url(#clBellyG)" stroke="${C.edge}" stroke-width="2"`;

  function legSvg(x, top, g, far, w = 22, paw = true) {
    return `<g transform="translate(${x} ${top - g.lift}) rotate(${g.ang})">` +
      `<rect x="${-w / 2}" y="-4" width="${w}" height="${g.len}" rx="${w / 2 - 1}" ${far ? PFAR : PF}/>` +
      (paw ? `<ellipse cx="4" cy="${g.len - 4}" rx="${w * 0.65}" ry="9" ${far ? PFAR : PB}/>` : "") + `</g>`;
  }
  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 유리알 눈: 흰자 + 홍채 그라데이션 + 동공 + 반짝임 둘 + 윗눈꺼풀
  const eye = (ry = 16, pr = 0.42) => `<ellipse rx="${(ry * 0.88).toFixed(1)}" ry="${ry}" fill="#FFFFFF" stroke="#E6DCD2" stroke-width="1.5"/>` +
    `<circle cy="2" r="${(ry * 0.74).toFixed(1)}" fill="url(#clIris)"/><circle cy="3" r="${(ry * pr).toFixed(1)}" fill="url(#clPup)"/>` +
    `<ellipse cx="${(ry * 0.28).toFixed(1)}" cy="${(-ry * 0.32).toFixed(1)}" rx="${(ry * 0.25).toFixed(1)}" ry="${(ry * 0.19).toFixed(1)}" fill="#FFFFFF"/><circle cx="${(-ry * 0.3).toFixed(1)}" cy="${(ry * 0.42).toFixed(1)}" r="${(ry * 0.1).toFixed(1)}" fill="#FFFFFF" opacity="0.85"/>` +
    `<path d="M${-ry} ${(-ry * 0.2).toFixed(1)} Q0 ${(-ry * 1.25).toFixed(1)} ${ry} ${(-ry * 0.2).toFixed(1)}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`;
  const lidCut = (d) => `<clipPath id="clLid"><ellipse rx="13.4" ry="15.5"/></clipPath><path clip-path="url(#clLid)" d="${d}" fill="${C.lid}"/>`;   // 눈꺼풀은 흰자 안에서만(밖으로 네모가 보이지 않게)
  const arcEye = (up) => `<path d="M-12 ${up ? 3 : -1} Q0 ${up ? -9 : 7} 12 ${up ? 3 : -1}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
  const BASE_FACES = {
    neutral: { eye: eye(), mouth: "w" },
    happy: { eye: arcEye(true), mouth: "open", blush: 1 },
    surprised: { eye: eye(17, 0.24), mouth: "o" },
    sad: { eye: eye(15) + lidCut("M-15 -17 L15 -17 L15 -9 Q0 -13 -15 -3 Z") + `<path d="M-15 -3 Q0 -13 15 -9" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`, mouth: "frown", tear: true },
    angry: { eye: eye(14, 0.36) + lidCut("M-15 -17 L15 -17 L15 -2 L-15 -11 Z") + `<path d="M-15 -11 L15 -2" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`, mouth: "pout" },
    embarrassed: { eye: `<path d="M8 -8 L-6 0 L8 8" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, mouth: "wavy", sweat: true, blush: 1 },
    sleepy: { eye: arcEye(false), mouth: "w", blush: 0.7 },
    worried: { eye: eye(15, 0.5) + `<path d="M-14 -20 L12 -14" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`, mouth: "wavy", sweat: true },
    proud: { eye: arcEye(false), mouth: "smirk", blush: 0.9 },
    calm: { eye: eye(15, 0.42) + lidCut("M-15 -17 L15 -17 L15 -6 L-15 -6 Z") + `<path d="M-15 -6 L15 -6" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`, mouth: "smile" },
  };
  function mouthSvg(kind, y = 24) {
    switch (kind) {
      case 0: case "w": return `<path d="M-9 ${y} q4.5 6 9 0 q4.5 6 9 0" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      case 1: return `<path d="M-9 ${y} q4.5 6 9 0 q4.5 6 9 0" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="0" cy="${y + 8}" rx="5.5" ry="5" fill="${C.mouth}"/>`;
      case 2: case "open": return `<path d="M-10 ${y} Q0 ${y + 18} 10 ${y} Q0 ${y + 4} -10 ${y} Z" fill="${C.mouth}"/><ellipse cx="0" cy="${y + 9}" rx="4.5" ry="3" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y + 5}" rx="6" ry="8" fill="${C.mouth}"/><ellipse cx="0" cy="${y + 9}" rx="3.5" ry="2.5" fill="${C.tongue}"/>`;
      case "frown": return `<path d="M-8 ${y + 6} Q0 ${y - 1} 8 ${y + 6}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
      case "pout": return `<path d="M-9 ${y + 4} Q-4 ${y - 2} 0 ${y + 2} Q4 ${y - 2} 9 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
      case "wavy": return `<path d="M-12 ${y + 2} q3 -5 6 0 t6 0 t6 0 t6 0" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
      case "smile": return `<path d="M-10 ${y} Q0 ${y + 9} 10 ${y}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
      case "smirk": return `<path d="M-9 ${y + 2} Q2 ${y + 7} 11 ${y - 3}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }
  function zzSvg(t, x = 96, y = -128) {
    if (!t) return "";
    let s = "";
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.5 + i / 3) % 1;
      s += `<text x="${(x + u * 30 + i * 6).toFixed(1)}" y="${(y - u * 70).toFixed(1)}" font-family="Pretendard, sans-serif" font-weight="800" font-size="${24 + i * 7}" fill="${C.z}" stroke="${C.line}" stroke-width="4" paint-order="stroke" opacity="${(1 - u).toFixed(2)}">z</text>`;
    }
    return s;
  }
  // 그라데이션·털 필터(id 는 cl 접두, 고정 seed 라 매 프레임 같음)
  const g3 = (id, a, b, c) => `<radialGradient id="${id}" cx="40%" cy="28%" r="78%"><stop offset="0" stop-color="${a}"/><stop offset="0.62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const DEFS = `<defs>` + g3("clFurG", C.furHi, C.fur, C.furLo) + g3("clFarG", C.fur, C.furLo, C.furLo) + g3("clBellyG", "#FFFFFF", C.belly, C.bellyLo) +
    `<radialGradient id="clIris" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="${C.irisHi}"/><stop offset="0.55" stop-color="${C.iris}"/><stop offset="1" stop-color="${C.irisLo}"/></radialGradient>` +
    `<radialGradient id="clPup" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#3A2A2A"/><stop offset="1" stop-color="#0E0A0A"/></radialGradient>` +
    `<radialGradient id="clEarIn" cx="50%" cy="70%" r="70%"><stop offset="0" stop-color="#FFC9C2"/><stop offset="1" stop-color="#E89C93"/></radialGradient>` +
    `<radialGradient id="clBlush"><stop offset="0" stop-color="#FF9F9A" stop-opacity="0.75"/><stop offset="1" stop-color="#FF9F9A" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="clRim"><stop offset="0.78" stop-color="#FFE7B8" stop-opacity="0"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0.35"/></radialGradient>` + EXTRA_DEFS +
    `<filter id="clFur" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.33 0.17" numOctaves="2" seed="5" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  function svg(opts = {}) {
    const raw = svgRaw(opts), i = raw.indexOf(">") + 1;
    return raw.slice(0, i) + DEFS + raw.slice(i);
  }
  // 얼굴 공통: 역광·볼·눈·코·입·눈물·땀
  function faceCommon(f, mouth, eyeX, o) {
    const blush = f.blush || 0.7;
    return `<ellipse cx="0" cy="0" rx="${o.rx}" ry="${o.ry}" fill="url(#clRim)"/>` +
      `<ellipse cx="${-o.ex - 12}" cy="${o.ey + 20}" rx="14" ry="8.5" fill="url(#clBlush)" opacity="${blush}"/><ellipse cx="${o.ex + 12}" cy="${o.ey + 20}" rx="14" ry="8.5" fill="url(#clBlush)" opacity="${blush}"/>` +
      `<g transform="translate(${eyeX} 0)">` + pair(f.eye, o.ex, o.ey) + (o.nose || "") +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth, o.my || 24) + (o.after || "") + `</g>` +
      (f.tear ? `<path d="M${-o.ex - 2} ${o.ey + 14} q-6 10 0 14 q6 -4 0 -14 Z" fill="${C.tear}" opacity="0.9"/>` : "") +
      (f.sweat ? `<path d="M${o.rx - 8} ${-o.ry * 0.6} q-9 14 0 19 q9 -5 0 -19 Z" fill="${C.tear}" opacity="0.9"/>` : "");
  }
  function shadowOf(w, q, o) {
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${w * k * o.scale}" ry="${12 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }
  // ---- 공통 끝 ----
  const FACES = BASE_FACES;

  // 자세 종류: "stand" · "sit" · "loaf". legs: [앞-가까운, 앞-먼, 뒤-가까운(허벅지+발), 뒤-먼]
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const L = () => [0, 1, 2, 3].map(() => ({ lift: 0, ang: 0, len: 40 }));
    const q = { kind: "stand", dx: 0, dy: s * 1.5, rot: 0, legs: L(), head: s * 2, eyeX: 0, flop: Math.sin(TAU * 2 * p) * 4, earBack: 0, paw: 0, zz: 0, bodySy: 1 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.legs[0].lift = q.legs[3].lift = Math.max(0, w) * 9;
      q.legs[1].lift = q.legs[2].lift = Math.max(0, -w) * 9;
      q.legs[0].ang = q.legs[3].ang = -w * 12;
      q.legs[1].ang = q.legs[2].ang = w * 12;
      q.dy = -Math.abs(w) * 5;
      q.head = w * 3;
      q.flop = w * 10;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "hop") { // 깡충: 한 번 뛰는 동안 앞으로 140
      const u = p;
      q.dy = -110 * 4 * u * (1 - u); q.dx = 140 * u;
      q.legs[0].ang = q.legs[1].ang = -40 * Math.sin(Math.PI * u); q.legs[2].ang = q.legs[3].ang = 36 * Math.sin(Math.PI * u);
      q.rot = -12 * (1 - 2 * u); q.flop = 18 * (1 - 2 * u); q.earBack = 0.3 * Math.sin(Math.PI * u);
    } else if (name === "run") {
      const w = Math.sin(TAU * 2 * p);
      q.legs[0].ang = q.legs[1].ang = -32 * w; q.legs[2].ang = q.legs[3].ang = 32 * w;
      q.legs[0].lift = q.legs[1].lift = Math.max(0, w) * 14; q.legs[2].lift = q.legs[3].lift = Math.max(0, -w) * 14;
      q.dy = -Math.abs(w) * 16; q.rot = -w * 5; q.head = -4; q.earBack = 0.7; q.flop = 20;
    } else if (name === "sit") {
      q.kind = "sit";
    } else if (name === "wave") {
      q.kind = "sit"; q.paw = 1;
      q.legs[0].ang = -130 + Math.sin(TAU * 2 * p) * 14; q.head = 6;
    } else if (name === "brag") { // 가슴 내밀고 코를 치켜든다, 앞발은 가슴에
      q.kind = "sit"; q.paw = 1;
      q.legs[0].ang = -62; q.head = -12 + Math.sin(TAU * 2 * p) * 2; q.dy = -4;
    } else if (name === "look") {
      q.head = s * 8; q.eyeX = s * 7;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.bodySy = 1 - 0.12 * k; q.legs.forEach((g) => (g.len = 40 - 8 * k));
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -150 * 4 * u * (1 - u); q.legs[0].ang = q.legs[1].ang = -30; q.legs[2].ang = q.legs[3].ang = 34; q.rot = -10 * (1 - 2 * u); q.flop = 16;
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.bodySy = 1 - 0.1 * k;
      }
    } else if (name === "startle") { // 깜짝: 다리 쭉, 귀 바짝
      const k = easeOut(clamp01(p / 0.15));
      q.legs.forEach((g) => (g.len = 40 + 16 * k));
      q.dy = -6 * k + Math.sin(TAU * 10 * p) * 2 * k; q.flop = -10 * k;
    } else if (name === "loaf") { // 웅크려 잠, 귀를 등 뒤로
      q.kind = "loaf"; q.zz = p; q.earBack = 1; q.dy = Math.sin(TAU * p) * 1.5;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  // 귀: 왼쪽은 곧게 서고, 오른쪽은 옆으로 접힌다. earBack 1 이면 둘 다 등 쪽으로 눕는다.
  function ears(q) {
    const back = q.earBack * 70;
    const up = `<g transform="translate(-16 -40) rotate(${-10 - back})"><ellipse cx="0" cy="-46" rx="15" ry="46" ${PF}/><ellipse cx="0" cy="-42" rx="7" ry="34" fill="url(#clEarIn)"/></g>`;
    // 접힌 귀: 짧게 선 뿌리 + 중간에서 꺾여 옆으로 늘어진 끝
    const flop = `<g transform="translate(20 -42) rotate(${14 - back})"><ellipse cx="0" cy="-22" rx="15" ry="26" ${PF}/><ellipse cx="0" cy="-20" rx="7" ry="16" fill="url(#clEarIn)"/>` +
      `<g transform="translate(2 -40) rotate(${118 + q.flop})"><ellipse cx="0" cy="-30" rx="14" ry="32" ${PF}/><ellipse cx="0" cy="-28" rx="6" ry="22" fill="url(#clEarIn)" opacity="0.8"/></g></g>`;
    return up + flop;
  }
  const headFur = (q) => ears(q) + `<ellipse cx="0" cy="0" rx="56" ry="50" ${PF}/><ellipse cx="0" cy="22" rx="26" ry="18" ${PB}/>`;
  const teeth = `<rect x="-5" y="27" width="4.6" height="6" rx="1.5" fill="#FFFFFF" stroke="#D9CBBE" stroke-width="1"/><rect x="0.4" y="27" width="4.6" height="6" rx="1.5" fill="#FFFFFF" stroke="#D9CBBE" stroke-width="1"/>`;
  function headFace(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const m = mouth === null || mouth === undefined ? f.mouth : mouth;
    return faceCommon(f, mouth, eyeX, { rx: 56, ry: 50, ex: 22, ey: -6,
      nose: `<path d="M-5 12 Q0 9 5 12 Q0 18 -5 12 Z" fill="${C.nose}"/><ellipse cx="-1.5" cy="12" rx="1.6" ry="1" fill="#FFFFFF" opacity="0.8"/>`,
      after: (m === "w" || m === 0 ? teeth : "") + `<path d="M-30 18 L-62 12 M-30 24 L-62 28 M30 18 L62 12 M30 24 L62 28" stroke="${C.whisker}" stroke-width="2" stroke-linecap="round"/>` });
  }
  // 목의 클로버 잎 스카프(털 필터 밖, 머리 아래)
  const scarf = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-34 -6 Q0 10 34 -6 L32 6 Q0 22 -32 6 Z" fill="${C.scarf}" stroke="${C.scarfDark}" stroke-width="2.5"/>` +
    `<g transform="translate(24 8)">` + [0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0 C-10 -8 -8 -20 0 -14 C8 -20 10 -8 0 0 Z" fill="${C.scarf}" stroke="${C.scarfDark}" stroke-width="2"/>`).join("") + `<circle r="2.5" fill="${C.scarfDark}"/></g></g>`;

  // opts: expression, pose, p(0~1), mouth(null|0|1|2), x, y, scale, flip(true 면 왼쪽을 봄), shade
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const expr = o.pose === "loaf" && o.expression === "neutral" ? "sleepy" : o.expression;
    let s = "", headAt, bodyPath;
    if (q.kind === "sit") {
      headAt = [24, -166];
      bodyPath = "M-44 -58 Q-50 -134 6 -138 Q50 -134 46 -58 Q44 -20 0 -18 Q-42 -20 -44 -58 Z";
      s += `<circle cx="-50" cy="-26" r="17" ${PB}/>`; // 꼬리
      s += legSvg(14, -70, { lift: 0, ang: 0, len: 70 }, true);
      s += `<path d="${bodyPath}" ${PF}/><ellipse cx="12" cy="-76" rx="22" ry="36" ${PB}/>`;
      s += `<ellipse cx="-22" cy="-36" rx="34" ry="30" ${PF}/><ellipse cx="2" cy="-8" rx="30" ry="9" ${PB}/>`; // 큰 뒷다리 + 긴 발
      s += legSvg(30, -70, q.paw ? { lift: 4, ang: q.legs[0].ang, len: 52 } : { lift: 0, ang: 0, len: 70 }, false);
    } else if (q.kind === "loaf") {
      headAt = [48, -88];
      bodyPath = "M-72 -36 Q-72 -76 -10 -78 Q58 -80 68 -40 Q70 -4 0 -4 Q-72 -4 -72 -36 Z";
      s += `<circle cx="-70" cy="-28" r="15" ${PB}/><path d="${bodyPath}" ${PF}/>`;
      s += `<ellipse cx="40" cy="-6" rx="15" ry="9" ${PB}/><ellipse cx="20" cy="-6" rx="15" ry="9" ${PB}/>`;
    } else {
      const sy = q.bodySy, lift = Math.max(0, q.legs[0].len - 40);
      headAt = [56, -128 - lift];
      bodyPath = `M-62 ${-60 * sy} Q-62 ${-100 * sy} -8 ${-100 * sy} L18 ${-100 * sy} Q66 ${-100 * sy} 66 ${-60 * sy} Q66 ${-24 * sy} 18 ${-24 * sy} L-8 ${-24 * sy} Q-62 ${-24 * sy} -62 ${-60 * sy} Z`;
      let b = legSvg(24, -44, q.legs[1], true) + legSvg(-46, -44, q.legs[3], true);
      b += `<circle cx="-66" cy="${-74 * sy}" r="16" ${PB}/>`;
      b += `<path d="${bodyPath}" ${PF}/><ellipse cx="6" cy="${-34 * sy}" rx="42" ry="10" ${PB}/>`;
      b += legSvg(40, -44, q.legs[0], false);
      b += `<g transform="translate(0 ${-q.legs[2].lift}) rotate(${q.legs[2].ang} -32 -40)"><ellipse cx="-32" cy="-48" rx="30" ry="26" ${PF}/><ellipse cx="-24" cy="-8" rx="28" ry="9" ${PB}/></g>`; // 뒷다리
      s += `<g transform="translate(0 ${-lift})">${b}</g>`;
    }
    const hT = `translate(${headAt[0]} ${headAt[1]}) rotate(${q.head})`;
    const under = o.shade ? `<clipPath id="clB"><path d="${bodyPath}"/></clipPath><g clip-path="url(#clB)"><rect x="-90" y="-46" width="180" height="60" fill="#7A5A3A" opacity="0.12"/></g>` : "";
    const fur = `<g filter="url(#clFur)">${s}${under}<g transform="${hT}">${headFur(q)}</g></g>`;
    const face = scarf(headAt[0] - 4, headAt[1] + 50, -6) + `<g transform="${hT}">${headFace(expr, o.mouth, q.eyeX)}</g>`;
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale})">` +
      `<g transform="rotate(${q.rot} -40 0)">${fur}${face}</g>` + zzSvg(q.zz, 90, -150) + `</g>`;
  }
  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    return shadowOf(q.kind === "sit" ? 70 : 90, q, o);
  }

  root.Clover = { svg, shadow, pose, COLORS: C, EXPRESSIONS, POSES, HEIGHT: 250 };
})(typeof window !== "undefined" ? window : globalThis);
