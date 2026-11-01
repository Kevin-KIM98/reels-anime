// Moss (느릿느릿 아기 거북이, 등딱지에 이끼와 작은 흰 꽃) — Pocket Shorts · Tiny Fables 고정 출연진. 작업지시서 6장, docs/shorts/tiny-fables.md.
// 네발 동물 리그: 몸(등딱지)은 옆모습(기본 오른쪽을 봄, flip 으로 왼쪽), 큰 머리는 카메라를 본다. Moss.svg(opts)는 opts만으로 결정되는 순수 함수.
// 좌표: 원점 = 발 사이 바닥 가운데, 위쪽이 -y. 키(머리 꼭대기까지) 약 190, 등딱지 길이 약 180.
// 상징: 연두 피부, 갈색 등딱지 + 이끼 + 작은 흰 꽃, 늘 반쯤 감긴 졸린 눈(neutral = 차분), 말없이 친절하다. 말하지 않는다.
// 피할 것: 빨간 스카프 거북이·바다거북 캐릭터(유명 캐릭터).
// 그림체: '푹신'(2026-11-01 영주 승인) — 그라데이션 + 가장자리 질감(고정 seed) + 유리알 눈 + 역광. 얼굴·꽃은 질감 필터 밖.
// opts.onShell: "cake" 면 등딱지 위에 케이크(3화 'Moss Is Late Again'), 없으면 꽃만.
(function (root) {
  const C = {
    furHi: "#D5E8BE", fur: "#A8C98A", furLo: "#7A9E62", edge: "#6A8A52", edgeFar: "#5E7A48", belly: "#F2E3B8", bellyLo: "#D9C48E",
    lid: "#B9D39E", line: "#3A2E2E", mouth: "#6B2A3A", tongue: "#E8828A", shell: "#8E6A44", shellHi: "#B8916A", shellLo: "#5E4428",
    moss: "#6A8D4E", mossHi: "#8DB86A", petal: "#FFFFFF", pollen: "#FFD166",
    irisHi: "#C9A06A", iris: "#6A4A2A", irisLo: "#2E1E10", z: "#8FB4FF", tear: "#8FD3FF",
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "worried", "embarrassed", "sleepy", "proud"];
  const POSES = ["stand", "walk", "run", "look", "wave", "jump", "hide", "peek", "sleep", "startle", "enter", "exit"];
  const EXTRA_DEFS = `<radialGradient id="msShellG" cx="40%" cy="25%" r="80%"><stop offset="0" stop-color="${C.shellHi}"/><stop offset="0.6" stop-color="${C.shell}"/><stop offset="1" stop-color="${C.shellLo}"/></radialGradient>`;
  // ---- 공통 '푹신' 동물 코드(Tiny Fables 3종 공용 틀에서 복사, 접두 ms) ----
  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const PF = `fill="url(#msFurG)" stroke="${C.edge}" stroke-width="2.5"`, PFAR = `fill="url(#msFarG)" stroke="${C.edgeFar}" stroke-width="2.5"`;
  const PB = `fill="url(#msBellyG)" stroke="${C.edge}" stroke-width="2"`;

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
    `<circle cy="2" r="${(ry * 0.74).toFixed(1)}" fill="url(#msIris)"/><circle cy="3" r="${(ry * pr).toFixed(1)}" fill="url(#msPup)"/>` +
    `<ellipse cx="${(ry * 0.28).toFixed(1)}" cy="${(-ry * 0.32).toFixed(1)}" rx="${(ry * 0.25).toFixed(1)}" ry="${(ry * 0.19).toFixed(1)}" fill="#FFFFFF"/><circle cx="${(-ry * 0.3).toFixed(1)}" cy="${(ry * 0.42).toFixed(1)}" r="${(ry * 0.1).toFixed(1)}" fill="#FFFFFF" opacity="0.85"/>` +
    `<path d="M${-ry} ${(-ry * 0.2).toFixed(1)} Q0 ${(-ry * 1.25).toFixed(1)} ${ry} ${(-ry * 0.2).toFixed(1)}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`;
  const lidCut = (d) => `<clipPath id="msLid"><ellipse rx="13.4" ry="15.5"/></clipPath><path clip-path="url(#msLid)" d="${d}" fill="${C.lid}"/>`;   // 눈꺼풀은 흰자 안에서만(밖으로 네모가 보이지 않게)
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
  // 그라데이션·털 필터(id 는 ms 접두, 고정 seed 라 매 프레임 같음)
  const g3 = (id, a, b, c) => `<radialGradient id="${id}" cx="40%" cy="28%" r="78%"><stop offset="0" stop-color="${a}"/><stop offset="0.62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const DEFS = `<defs>` + g3("msFurG", C.furHi, C.fur, C.furLo) + g3("msFarG", C.fur, C.furLo, C.furLo) + g3("msBellyG", "#FFFFFF", C.belly, C.bellyLo) +
    `<radialGradient id="msIris" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="${C.irisHi}"/><stop offset="0.55" stop-color="${C.iris}"/><stop offset="1" stop-color="${C.irisLo}"/></radialGradient>` +
    `<radialGradient id="msPup" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#3A2A2A"/><stop offset="1" stop-color="#0E0A0A"/></radialGradient>` +
    `<radialGradient id="msEarIn" cx="50%" cy="70%" r="70%"><stop offset="0" stop-color="#FFC9C2"/><stop offset="1" stop-color="#E89C93"/></radialGradient>` +
    `<radialGradient id="msBlush"><stop offset="0" stop-color="#FF9F9A" stop-opacity="0.75"/><stop offset="1" stop-color="#FF9F9A" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="msRim"><stop offset="0.78" stop-color="#FFE7B8" stop-opacity="0"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0.35"/></radialGradient>` + EXTRA_DEFS +
    `<filter id="msFur" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.33 0.17" numOctaves="2" seed="13" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  function svg(opts = {}) {
    const raw = svgRaw(opts), i = raw.indexOf(">") + 1;
    return raw.slice(0, i) + DEFS + raw.slice(i);
  }
  // 얼굴 공통: 역광·볼·눈·코·입·눈물·땀
  function faceCommon(f, mouth, eyeX, o) {
    const blush = f.blush || 0.7;
    return `<ellipse cx="0" cy="0" rx="${o.rx}" ry="${o.ry}" fill="url(#msRim)"/>` +
      `<ellipse cx="${-o.ex - 12}" cy="${o.ey + 20}" rx="14" ry="8.5" fill="url(#msBlush)" opacity="${blush}"/><ellipse cx="${o.ex + 12}" cy="${o.ey + 20}" rx="14" ry="8.5" fill="url(#msBlush)" opacity="${blush}"/>` +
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
  // 기본 표정: 반쯤 감긴 졸린 눈(둥근 눈꺼풀 곡선) + 작은 미소
  const FACES = Object.assign({}, BASE_FACES, { neutral: { eye: eye(15, 0.42) + lidCut("M-15 -17 L15 -17 L15 -4 Q0 -10 -15 -4 Z") + `<path d="M-15 -4 Q0 -10 15 -4" fill="none" stroke="${C.line}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`, mouth: "smile" } });

  // hide 0 → 1: 머리·다리가 등딱지 속으로
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const L = () => [0, 1, 2, 3].map(() => ({ lift: 0, ang: 0, len: 30 }));
    const q = { dx: 0, dy: s * 1, rot: 0, legs: L(), head: s * 1.5, eyeX: 0, hide: 0, zz: 0, neck: 0 };
    if (name === "walk" || name === "enter" || name === "exit") { // 느릿느릿
      const w = Math.sin(TAU * (name === "walk" ? p : p * 2));
      q.legs[0].lift = q.legs[3].lift = Math.max(0, w) * 5;
      q.legs[1].lift = q.legs[2].lift = Math.max(0, -w) * 5;
      q.legs[0].ang = q.legs[3].ang = -w * 8; q.legs[1].ang = q.legs[2].ang = w * 8;
      q.dy = -Math.abs(w) * 2; q.head = w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "run") { // '전력 질주'(그래도 느림): 다리만 다다닥, 목 쭉
      const w = Math.sin(TAU * 4 * p);
      q.legs.forEach((g, i) => { g.ang = (i % 2 ? 1 : -1) * 30 * w; g.lift = Math.max(0, (i % 2 ? -w : w)) * 8; });
      q.dy = -Math.abs(w) * 3; q.neck = 10; q.head = -3;
    } else if (name === "look") {
      q.head = s * 8; q.eyeX = s * 7;
    } else if (name === "wave") { // 앞발 하나 들어 천천히 흔들기
      q.legs[0].ang = -100 + Math.sin(TAU * p) * 12; q.legs[0].lift = 6; q.head = 4;
    } else if (name === "jump") { // 작은 깡충(본인은 최선)
      const u = clamp01((p - 0.2) / 0.6);
      q.dy = -40 * 4 * u * (1 - u); q.legs.forEach((g) => (g.ang = (g === q.legs[0] || g === q.legs[1] ? -20 : 20) * Math.sin(Math.PI * u)));
    } else if (name === "hide") {
      q.hide = easeOut(clamp01(p / 0.4)); q.dy = 0;
    } else if (name === "peek") { // 등딱지에서 머리만 반쯤, 두리번
      q.hide = 0.55; q.head = Math.sin(TAU * p) * 8; q.eyeX = Math.sin(TAU * p) * 6; q.dy = 0;
    } else if (name === "sleep") {
      q.hide = 0.35; q.zz = p; q.dy = Math.sin(TAU * p) * 1;
    } else if (name === "startle") { // 깜짝: 등딱지째 펄쩍, 목·다리 쭉
      const k = easeOut(clamp01(p / 0.15));
      q.dy = -26 * k + Math.sin(TAU * 10 * p) * 2 * k; q.neck = 16 * k; q.legs.forEach((g) => (g.len = 30 + 10 * k));
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  const SHELL = "M-86 -36 Q-88 -128 0 -132 Q88 -128 86 -36 Z";
  function shellSvg() {
    let s = `<path d="M-94 -36 Q0 -18 94 -36 L92 -24 Q0 -6 -92 -24 Z" ${PB}/>`; // 배딱지 테
    s += `<path d="${SHELL}" fill="url(#msShellG)" stroke="${C.shellLo}" stroke-width="3"/>`;
    s += `<path d="M-40 -122 L-30 -86 L30 -86 L40 -122 M-30 -86 L-56 -44 M30 -86 L56 -44 M-30 -86 L0 -60 L30 -86 M-80 -76 L-48 -70 M80 -76 L48 -70" fill="none" stroke="${C.shellLo}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>`; // 등딱지 판
    // 이끼 덩어리(질감 필터로 보송)
    [[-46, -118, 26, 12], [-6, -130, 34, 12], [36, -122, 24, 10], [-70, -96, 14, 9]].forEach(([x, y, rx, ry], i) =>
      s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${i % 2 ? C.mossHi : C.moss}"/>`);
    return s;
  }
  // 작은 흰 꽃(필터 밖)
  const flower = (x, y) => `<g transform="translate(${x} ${y})">` + [0, 72, 144, 216, 288].map((a) => `<ellipse transform="rotate(${a})" cx="0" cy="-8" rx="5" ry="8" fill="${C.petal}" stroke="#E6DCD2" stroke-width="1"/>`).join("") +
    `<circle r="4.5" fill="${C.pollen}"/><path d="M0 8 Q-2 18 2 24" stroke="${C.moss}" stroke-width="3" fill="none"/></g>`;
  const cake = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-34" y="-34" width="68" height="34" rx="6" fill="#FFF3DC" stroke="#E2C9A6" stroke-width="2.5"/>` +
    `<path d="M-34 -24 Q-26 -16 -18 -24 Q-10 -16 -2 -24 Q6 -16 14 -24 Q22 -16 34 -24 L34 -34 L-34 -34 Z" fill="#F4B9B0"/>` +
    [-20, 0, 20].map((cx) => `<circle cx="${cx}" cy="-40" r="7" fill="#E04848"/>`).join("") + `</g>`;
  function headFace(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    return faceCommon(f, mouth, eyeX, { rx: 50, ry: 46, ex: 20, ey: -6, my: 20,
      nose: `<circle cx="-5" cy="8" r="2" fill="${C.edge}"/><circle cx="5" cy="8" r="2" fill="${C.edge}"/>` });
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2), onShell(null|"cake"), x, y, scale, flip(true 면 왼쪽을 봄), shade
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, onShell: null, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const expr = o.pose === "sleep" && o.expression === "neutral" ? "sleepy" : o.expression;
    const hk = q.hide, drop = 18 * hk;   // 숨으면 다리가 들어가 등딱지가 바닥에 내려앉는다
    const legs = q.legs.map((g) => Object.assign({}, g, { len: g.len * (1 - 0.85 * hk) }));
    const headAt = [(120 + q.neck - 82 * hk), -92 + 30 * hk + drop], hs = 1 - 0.55 * hk;
    let s = legSvg(30, -40, legs[1], true, 28, false) + legSvg(-58, -40, legs[3], true, 28, false);
    s += `<path d="M-90 -40 l-24 8 l22 6 Z" ${PF}/>`; // 짧은 꼬리
    // 목·머리(등딱지 뒤에서 나온다)
    s += `<path d="M50 -60 Q${headAt[0] - 30} ${headAt[1] + 10} ${headAt[0] - 10} ${headAt[1] + 20}" fill="none" stroke="${C.edge}" stroke-width="${40 * hs + 4}" stroke-linecap="round"/>`;
    s += `<path d="M50 -60 Q${headAt[0] - 30} ${headAt[1] + 10} ${headAt[0] - 10} ${headAt[1] + 20}" fill="none" stroke="${C.fur}" stroke-width="${40 * hs}" stroke-linecap="round"/>`;
    const headFur = `<g transform="translate(${headAt[0]} ${headAt[1]}) rotate(${q.head}) scale(${hs})"><ellipse cx="0" cy="0" rx="50" ry="46" ${PF}/><ellipse cx="0" cy="22" rx="26" ry="16" ${PB}/></g>`;
    // 그리는 순서: [뒷다리·꼬리·목·머리] → 얼굴 → [등딱지·앞다리] — 숨을 때 얼굴이 등딱지 뒤로 들어가게
    const furBack = `<g transform="translate(0 ${drop})">${s}</g>` + headFur;
    const furFront = `<g transform="translate(0 ${drop})">${shellSvg()}${legSvg(46, -40, legs[0], false, 28, false)}${legSvg(-40, -40, legs[2], false, 28, false)}</g>`;
    const under = o.shade ? `<g transform="translate(0 ${drop})"><clipPath id="msB"><path d="${SHELL}"/></clipPath><g clip-path="url(#msB)"><rect x="-90" y="-70" width="180" height="40" fill="#3A2A1A" opacity="0.18"/></g></g>` : "";
    const face = hk < 0.7 ? `<g opacity="${clamp01(1 - (hk - 0.4) / 0.3).toFixed(2)}" transform="translate(${headAt[0]} ${headAt[1]}) rotate(${q.head}) scale(${hs})">${headFace(expr, o.mouth, q.eyeX)}</g>` : "";
    const top = `<g transform="translate(0 ${drop})">${flower(22, -140)}${o.onShell === "cake" ? cake(-20, -128) : ""}</g>`;
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale})">` +
      `<g transform="rotate(${q.rot} -40 0)"><g filter="url(#msFur)">${furBack}</g>${face}<g filter="url(#msFur)">${furFront}</g>${under}${top}</g>` + zzSvg(q.zz, 80, -150) + `</g>`;
  }
  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    return shadowOf(110, pose(o.pose, clamp01(o.p)), o);
  }

  root.Moss = { svg, shadow, pose, COLORS: C, EXPRESSIONS, POSES, HEIGHT: 190 };
})(typeof window !== "undefined" ? window : globalThis);
