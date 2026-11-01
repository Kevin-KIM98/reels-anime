// Nutmeg (걱정 많은 붉은 다람쥐) — Pocket Shorts · Tiny Fables 고정 출연진. 작업지시서 6장, docs/shorts/tiny-fables.md.
// 다람쥐 리그: 기본은 뒷발로 앉아 선 옆모습(기본 오른쪽을 봄, flip 으로 왼쪽), 큰 머리는 카메라를 본다. Nutmeg.svg(opts)는 opts만으로 결정되는 순수 함수.
// 좌표: 원점 = 발 아래 바닥, 위쪽이 -y. 앉은 키(귀 끝까지) 약 250, 꼬리 끝까지 약 260.
// 상징: 적갈색 털 + 크림 배, 끝이 밝은 큰 꼬리(우산처럼 쓴다), 귀 끝 털 술. 걱정 많은 계획가, 무엇이든 숨기고 잊어버린다. 말하지 않는다.
// 피할 것: 송곳니 다람쥐가 도토리에 집착하는 모습·쌍둥이 줄무늬 다람쥐(유명 캐릭터).
// 그림체: '푹신'(2026-11-01 영주 승인). 얼굴·도토리는 털 필터 밖.
// opts.hold: "acorn" 이면 앞발에 도토리(eat 자세는 자동).
(function (root) {
  const C = {
    furHi: "#F2A06A", fur: "#C2643A", furLo: "#8E4424", edge: "#7A3A1E", edgeFar: "#6A321A", belly: "#FFF0DC", bellyLo: "#EBCFAE",
    lid: "#D98A5A", line: "#3A2E2E", mouth: "#6B2A3A", tongue: "#E8828A", nose: "#5A2A2A", tailTip: "#F0A060",
    irisHi: "#E8B07A", iris: "#7A3A1A", irisLo: "#2E140A", nut: "#B07A4A", nutCap: "#6E4A2A", dirt: "#7A5A3A", z: "#8FB4FF", tear: "#8FD3FF",
  };
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "worried", "embarrassed", "sleepy", "angry"];
  const POSES = ["stand", "sit", "walk", "run", "look", "wave", "jump", "worry", "eat", "dig", "umbrella", "sleep", "startle", "enter", "exit"];
  const EXTRA_DEFS = `<radialGradient id="nmTailG" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${C.tailTip}"/><stop offset="0.5" stop-color="${C.fur}"/><stop offset="1" stop-color="${C.furLo}"/></radialGradient>`;
  // ---- 공통 '푹신' 동물 코드(Tiny Fables 3종 공용 틀에서 복사, 접두 nm) ----
  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const PF = `fill="url(#nmFurG)" stroke="${C.edge}" stroke-width="2.5"`, PFAR = `fill="url(#nmFarG)" stroke="${C.edgeFar}" stroke-width="2.5"`;
  const PB = `fill="url(#nmBellyG)" stroke="${C.edge}" stroke-width="2"`;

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
    `<circle cy="2" r="${(ry * 0.74).toFixed(1)}" fill="url(#nmIris)"/><circle cy="3" r="${(ry * pr).toFixed(1)}" fill="url(#nmPup)"/>` +
    `<ellipse cx="${(ry * 0.28).toFixed(1)}" cy="${(-ry * 0.32).toFixed(1)}" rx="${(ry * 0.25).toFixed(1)}" ry="${(ry * 0.19).toFixed(1)}" fill="#FFFFFF"/><circle cx="${(-ry * 0.3).toFixed(1)}" cy="${(ry * 0.42).toFixed(1)}" r="${(ry * 0.1).toFixed(1)}" fill="#FFFFFF" opacity="0.85"/>` +
    `<path d="M${-ry} ${(-ry * 0.2).toFixed(1)} Q0 ${(-ry * 1.25).toFixed(1)} ${ry} ${(-ry * 0.2).toFixed(1)}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`;
  const lidCut = (d) => `<clipPath id="nmLid"><ellipse rx="13.4" ry="15.5"/></clipPath><path clip-path="url(#nmLid)" d="${d}" fill="${C.lid}"/>`;   // 눈꺼풀은 흰자 안에서만(밖으로 네모가 보이지 않게)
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
  // 그라데이션·털 필터(id 는 nm 접두, 고정 seed 라 매 프레임 같음)
  const g3 = (id, a, b, c) => `<radialGradient id="${id}" cx="40%" cy="28%" r="78%"><stop offset="0" stop-color="${a}"/><stop offset="0.62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const DEFS = `<defs>` + g3("nmFurG", C.furHi, C.fur, C.furLo) + g3("nmFarG", C.fur, C.furLo, C.furLo) + g3("nmBellyG", "#FFFFFF", C.belly, C.bellyLo) +
    `<radialGradient id="nmIris" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="${C.irisHi}"/><stop offset="0.55" stop-color="${C.iris}"/><stop offset="1" stop-color="${C.irisLo}"/></radialGradient>` +
    `<radialGradient id="nmPup" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#3A2A2A"/><stop offset="1" stop-color="#0E0A0A"/></radialGradient>` +
    `<radialGradient id="nmEarIn" cx="50%" cy="70%" r="70%"><stop offset="0" stop-color="#FFC9C2"/><stop offset="1" stop-color="#E89C93"/></radialGradient>` +
    `<radialGradient id="nmBlush"><stop offset="0" stop-color="#FF9F9A" stop-opacity="0.75"/><stop offset="1" stop-color="#FF9F9A" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="nmRim"><stop offset="0.78" stop-color="#FFE7B8" stop-opacity="0"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0.35"/></radialGradient>` + EXTRA_DEFS +
    `<filter id="nmFur" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.33 0.17" numOctaves="2" seed="21" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  function svg(opts = {}) {
    const raw = svgRaw(opts), i = raw.indexOf(">") + 1;
    return raw.slice(0, i) + DEFS + raw.slice(i);
  }
  // 얼굴 공통: 역광·볼·눈·코·입·눈물·땀
  function faceCommon(f, mouth, eyeX, o) {
    const blush = f.blush || 0.7;
    return `<ellipse cx="0" cy="0" rx="${o.rx}" ry="${o.ry}" fill="url(#nmRim)"/>` +
      `<ellipse cx="${-o.ex - 12}" cy="${o.ey + 20}" rx="14" ry="8.5" fill="url(#nmBlush)" opacity="${blush}"/><ellipse cx="${o.ex + 12}" cy="${o.ey + 20}" rx="14" ry="8.5" fill="url(#nmBlush)" opacity="${blush}"/>` +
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

  // kind: "up"(앉아 선 자세) · "run"(네발) · "dig"(앞으로 숙여 파기) · "sleep"(꼬리 덮고 웅크림)
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { kind: "up", dx: 0, dy: s * 1.5, rot: 0, head: s * 2, eyeX: 0, armN: 20, armF: 26, tail: s * 3, tailOver: 0, puff: 0, hold: 0, zz: 0, shake: 0, legs: null };
    if (name === "walk" || name === "enter" || name === "exit") { // 통통 뛰어 걷기
      const u = (name === "walk" ? p : p * 3) % 1;
      q.dy = -34 * 4 * u * (1 - u); q.tail = Math.sin(TAU * u) * 10; q.armN = q.armF = 10;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "run") {
      q.kind = "run";
      const w = Math.sin(TAU * 2 * p);
      q.legs = [0, 1, 2, 3].map((i) => ({ lift: Math.max(0, (i < 2 ? w : -w)) * 14, ang: (i < 2 ? -30 : 30) * w, len: 32 }));
      q.dy = -Math.abs(w) * 14; q.rot = -w * 4; q.tail = w * 8;
    } else if (name === "look") {
      q.head = s * 9; q.eyeX = s * 7;
    } else if (name === "wave") {
      q.armN = -110 + Math.sin(TAU * 2 * p) * 14; q.head = 5;
    } else if (name === "jump") {
      const u = clamp01((p - 0.15) / 0.7);
      q.dy = -130 * 4 * u * (1 - u); q.tail = -20 * Math.sin(Math.PI * u); q.armN = q.armF = -60 * Math.sin(Math.PI * u);
    } else if (name === "worry") { // 앞발을 턱 아래 모으고 덜덜
      q.armN = q.armF = -40; q.shake = Math.sin(TAU * 12 * p) * 2; q.head = 4;
    } else if (name === "eat") { // 도토리를 갉작갉작
      q.armN = q.armF = -46; q.hold = 1; q.head = 6 + Math.abs(Math.sin(TAU * 4 * p)) * 4;
    } else if (name === "dig") {
      q.kind = "dig";
      q.armN = 40 + Math.sin(TAU * 4 * p) * 30; q.armF = 40 - Math.sin(TAU * 4 * p) * 30; q.tail = Math.sin(TAU * 2 * p) * 10;
    } else if (name === "umbrella") { // 꼬리를 머리 위로 우산처럼
      q.tailOver = easeOut(clamp01(p / 0.3)); q.head = 3;
    } else if (name === "sleep") {
      q.kind = "sleep"; q.zz = p; q.dy = Math.sin(TAU * p) * 1.5;
    } else if (name === "startle") { // 깜짝: 펄쩍 + 꼬리 부풀기
      const k = easeOut(clamp01(p / 0.15));
      q.dy = -24 * k + Math.sin(TAU * 10 * p) * 2 * k; q.puff = k; q.armN = q.armF = -80 * k;
    } else if (name !== "stand" && name !== "sit") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  // 큰 꼬리: 뿌리(-28,-30)에서 등 뒤로 S자. over 1 이면 머리 위로 우산처럼 넘어간다.
  function tailSvg(q) {
    const r = -q.tail + q.tailOver * 30, k = 1 + 0.18 * q.puff + 0.14 * q.tailOver;   // over: 뿌리를 올리고 시계 방향으로 넘겨 머리 위로 아치(머리 뒤에 그려 얼굴은 가리지 않음)
    return `<g transform="translate(${-28 + 6 * q.tailOver} ${-30 - 56 * q.tailOver}) rotate(${r}) scale(${k})"><path d="M0 0 C-90 -10 -104 -120 -50 -160 C-10 -190 34 -172 22 -138 C4 -150 -44 -140 -40 -90 C-38 -50 -10 -24 0 0 Z" fill="url(#nmTailG)" stroke="${C.edge}" stroke-width="2.5"/>` +
      `<path d="M-30 -60 Q-60 -110 -30 -148 M-14 -40 Q-44 -90 -6 -150" fill="none" stroke="${C.tailTip}" stroke-width="3" opacity="0.6"/></g>`;
  }
  function ears(q) {
    const e = (x, sd) => `<g transform="translate(${x} -40) rotate(${sd * 14})"><path d="M-12 0 L0 -40 L12 0 Z" ${PF}/><path d="M-6 -4 L0 -28 L6 -4 Z" fill="url(#nmEarIn)"/><path d="M0 -40 l-5 -12 M0 -40 l2 -14 M0 -40 l7 -10" stroke="${C.fur}" stroke-width="4" stroke-linecap="round"/></g>`;
    return e(-30, -1) + e(30, 1);
  }
  const headFur = (q) => ears(q) + `<ellipse cx="0" cy="0" rx="52" ry="48" ${PF}/><ellipse cx="0" cy="20" rx="28" ry="20" ${PB}/>` +
    `<ellipse cx="-30" cy="14" rx="14" ry="10" fill="${C.belly}" opacity="0.5"/><ellipse cx="30" cy="14" rx="14" ry="10" fill="${C.belly}" opacity="0.5"/>`; // 볼주머니
  function headFace(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    return faceCommon(f, mouth, eyeX, { rx: 52, ry: 48, ex: 21, ey: -6, my: 22,
      nose: `<ellipse cx="0" cy="12" rx="6" ry="4.5" fill="${C.nose}"/><ellipse cx="-1.5" cy="11" rx="1.8" ry="1" fill="#FFFFFF" opacity="0.7"/>` });
  }
  const acorn = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="4" rx="11" ry="13" fill="${C.nut}" stroke="#7A4A2A" stroke-width="2"/><path d="M-13 -4 Q0 -14 13 -4 L12 0 Q0 -6 -12 0 Z" fill="${C.nutCap}"/><path d="M0 -10 l2 -7" stroke="${C.nutCap}" stroke-width="3" stroke-linecap="round"/></g>`;

  // opts: expression, pose, p(0~1), mouth(null|0|1|2), hold(null|"acorn"), x, y, scale, flip(true 면 왼쪽을 봄), shade
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, hold: null, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const expr = o.pose === "sleep" && o.expression === "neutral" ? "sleepy" : o.expression;
    let back = "", body = "", headAt, bodyPath, extra = "";
    if (q.kind === "run") {
      headAt = [50, -100];
      bodyPath = "M-50 -50 Q-50 -86 -6 -88 L14 -88 Q56 -88 56 -50 Q56 -20 14 -20 L-6 -20 Q-50 -20 -50 -50 Z";
      back = `<g transform="translate(-22 -14) rotate(14 -28 -30)">${tailSvg(q)}</g>` + legSvg(20, -36, q.legs[1], true, 18) + legSvg(-36, -36, q.legs[3], true, 18);
      body = `<path d="${bodyPath}" ${PF}/><ellipse cx="4" cy="-30" rx="34" ry="8" ${PB}/>` + legSvg(34, -36, q.legs[0], false, 18) + legSvg(-24, -36, q.legs[2], false, 18);
    } else if (q.kind === "sleep") {
      headAt = [30, -60];
      bodyPath = "M-60 -34 Q-60 -80 0 -82 Q56 -80 58 -36 Q58 -4 0 -4 Q-60 -4 -60 -34 Z";
      body = `<path d="${bodyPath}" ${PF}/>`;
      extra = `<g transform="translate(0 -6)"><path d="M-70 -20 C-80 -90 20 -110 70 -60 C40 -84 -30 -80 -40 -30 Z" fill="url(#nmTailG)" stroke="${C.edge}" stroke-width="2.5"/></g>`; // 꼬리 이불
    } else {
      const dig = q.kind === "dig";
      headAt = dig ? [62, -96] : [14, -168];
      bodyPath = "M-36 -40 Q-42 -124 6 -128 Q46 -124 40 -44 Q38 -10 0 -8 Q-34 -10 -36 -40 Z";
      back = tailSvg(q);
      const arms = legSvg(10, -108, { lift: 0, ang: q.armF, len: 40 }, true, 16) ;
      body = `<g transform="rotate(${dig ? 40 : 0} 0 -8)">` + arms + `<path d="${bodyPath}" ${PF}/><ellipse cx="10" cy="-72" rx="20" ry="36" ${PB}/>` +
        `<ellipse cx="-16" cy="-30" rx="28" ry="24" ${PF}/><ellipse cx="4" cy="-7" rx="24" ry="8" ${PB}/>` +
        legSvg(24, -106, { lift: 0, ang: q.armN, len: 40 }, false, 16) + `</g>`;
      if (dig) extra = [0, 1, 2, 3, 4].map((i) => { const u = (o.p * 3 + i / 5) % 1; return `<circle cx="${(90 + u * 60 + i * 6).toFixed(1)}" cy="${(-10 - Math.sin(Math.PI * u) * 60).toFixed(1)}" r="${5 + (i % 3) * 2}" fill="${C.dirt}" opacity="${(1 - u).toFixed(2)}"/>`; }).join("");
    }
    const hT = `translate(${headAt[0]} ${headAt[1]}) rotate(${q.head})`;
    const under = o.shade ? `<clipPath id="nmB"><path d="${bodyPath}"/></clipPath><g clip-path="url(#nmB)"><rect x="-80" y="-44" width="160" height="50" fill="#5A2A10" opacity="0.14"/></g>` : "";
    const over = "";
    const fur = `<g filter="url(#nmFur)">${back}${body}${under}<g transform="${hT}">${headFur(q)}</g>${over}</g>`;
    const hold = (o.hold === "acorn" || q.hold) && q.kind === "up" ? acorn(26, -112) : "";
    const face = `<g transform="${hT}">${headFace(expr, o.mouth, q.eyeX)}</g>`;
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + (q.dx + q.shake) * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale})">` +
      `<g transform="rotate(${q.rot} -30 0)">${fur + face}${extra}${hold}</g>` +
      zzSvg(q.zz, 70, -110) + `</g>`;
  }
  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    return shadowOf(q.kind === "up" ? 64 : 84, q, o);
  }

  root.Nutmeg = { svg, shadow, pose, COLORS: C, EXPRESSIONS, POSES, HEIGHT: 250 };
})(typeof window !== "undefined" ? window : globalThis);
