// Bean (짧은 다리 갈색 강아지) — Pocket Shorts · Cozy Critters 고정 출연진. 작업지시서 6장, docs/shorts/cozy-critters.md.
// Tofu 와 같은 네발 동물 리그: 몸은 옆모습(기본 오른쪽을 봄, flip 으로 왼쪽), 큰 머리는 카메라를 본다. Bean.svg(opts)는 opts만으로 결정되는 순수 함수.
// 좌표: 원점 = 네 발 사이 바닥 가운데, 위쪽이 -y. 선 키(머리 꼭대기까지) 약 200 — 다리가 짧고 몸이 길다.
// 상징: 갈색 털 + 크림 주둥이·배, 늘어진 귀, 늘 내민 혀, 빨간 목줄 + 금 방울, 살랑대는 꼬리. 말하지 않는다(입 0·1·2 는 '멍'용).
// 피할 것: 점박이 무늬, 빨간 개집, 유명 강아지 캐릭터의 특징.
// 그림체(2026-11-01 영주 승인 '푹신'): 굵은 외곽선 대신 털 그라데이션 + 털 가장자리(고정 seed feTurbulence) + 유리알 눈 + 역광. 얼굴·목줄은 털 필터 밖.
(function (root) {
  const C = {
    fur: "#C98B4A", furShade: "#A8703A", cream: "#FBE7C6", ear: "#8E5A2E", nose: "#3A2A2A", collar: "#D9534F", tag: "#F2C94C",
    eye: "#5A3A22", eyeLight: "#B07A4A", line: "#3A2E2E", mouth: "#6B2A3A", tongue: "#F08A9A", cheek: "#F2A49A", white: "#FFFFFF",
    z: "#8FB4FF", tear: "#8FD3FF", ball: "#7FD6C2", bone: "#FFF8EA",
  };
  const SW = 5;
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "sleepy", "excited"];
  const POSES = ["stand", "walk", "run", "sit", "wag", "look", "jump", "beg", "fetch", "cower", "sleep", "enter", "exit"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const PF = `fill="url(#bnFurG)" stroke="#8E5A2E" stroke-width="2.5"`, PFAR = `fill="url(#bnFarG)" stroke="#7A4A26" stroke-width="2.5"`;
  const PCR = `fill="url(#bnCreamG)" stroke="#CFAE7E" stroke-width="2.5"`, PEAR = `fill="url(#bnEarG)" stroke="#5E3A1E" stroke-width="2.5"`;
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 자세 종류: "stand" · "sit" · "beg"(뒷발로 서기) · "sleep"(엎드려 잠)
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const L = () => [{ lift: 0, ang: 0, len: 36 }, { lift: 0, ang: 0, len: 36 }, { lift: 0, ang: 0, len: 36 }, { lift: 0, ang: 0, len: 36 }];
    const q = { kind: "stand", dx: 0, dy: s * 1.5, rot: 0, legs: L(), head: s * 2, eyeX: 0, tail: Math.sin(TAU * 2 * p) * 12, ears: 0, hold: 0, zz: 0, shake: 0, bodySy: 1 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.legs[0].lift = q.legs[3].lift = Math.max(0, w) * 9;
      q.legs[1].lift = q.legs[2].lift = Math.max(0, -w) * 9;
      q.legs[0].ang = q.legs[3].ang = -w * 14;
      q.legs[1].ang = q.legs[2].ang = w * 14;
      q.dy = -Math.abs(w) * 4;
      q.head = w * 3;
      q.tail = Math.sin(TAU * 4 * p) * 20;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "run") {
      const w = Math.sin(TAU * 2 * p);
      q.legs[0].ang = q.legs[1].ang = -32 * w;
      q.legs[2].ang = q.legs[3].ang = 32 * w;
      q.legs[0].lift = q.legs[1].lift = Math.max(0, w) * 12;
      q.legs[2].lift = q.legs[3].lift = Math.max(0, -w) * 12;
      q.dy = -Math.abs(w) * 16;
      q.rot = -w * 5;
      q.ears = 0.6 * Math.abs(w);
      q.tail = 24;
    } else if (name === "sit") {
      q.kind = "sit";
    } else if (name === "wag") { // 신나서 꼬리 붕붕 + 엉덩이 흔들
      q.tail = Math.sin(TAU * 6 * p) * 30;
      q.rot = Math.sin(TAU * 6 * p) * 2;
      q.dy = -Math.abs(Math.sin(TAU * 3 * p)) * 6;
      q.ears = Math.abs(Math.sin(TAU * 3 * p)) * 0.5;
    } else if (name === "look") {
      q.head = s * 8;
      q.eyeX = s * 7;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.bodySy = 1 - 0.12 * k; q.legs.forEach((g) => (g.len = 36 - 8 * k));
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -110 * 4 * u * (1 - u); q.legs[0].ang = q.legs[1].ang = -34; q.legs[2].ang = q.legs[3].ang = 34; q.rot = -10 * (1 - 2 * u); q.ears = 0.8;
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.bodySy = 1 - 0.1 * k;
      }
    } else if (name === "beg") { // 뒷발로 서서 앞발 모으기(간식 조르기)
      q.kind = "beg";
      q.dy = Math.sin(TAU * 2 * p) * 3;
      q.legs[0].ang = -70 + Math.sin(TAU * 4 * p) * 10;
    } else if (name === "fetch") { // 무언가를 물고 신나게(opts.hold 로 물건: ball·bone·stick·glasses)
      q.hold = 1;
      q.tail = Math.sin(TAU * 5 * p) * 26;
      q.dy = -Math.abs(Math.sin(TAU * 2 * p)) * 5;
    } else if (name === "cower") { // 천둥 무서워 납작 엎드려 덜덜
      q.legs.forEach((g) => (g.len = 22));
      q.ears = -1;
      q.shake = Math.sin(TAU * 14 * p) * 2.5;
      q.tail = -14;
      q.dy = 0;
    } else if (name === "sleep") {
      q.kind = "sleep";
      q.zz = p;
      q.dy = Math.sin(TAU * p) * 1.5;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function legSvg(x, top, g, far) {
    return "<!--L-->" + `<g transform="translate(${x} ${top - g.lift}) rotate(${g.ang})">` +
      `<rect x="-11" y="-4" width="22" height="${g.len}" rx="10" ${far ? PFAR : PF}/>` +
      `<ellipse cx="4" cy="${g.len - 4}" rx="14" ry="9" ${far ? PFAR : PCR}/></g>` + "<!--/L-->";
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 유리알 눈(갈색 홍채)
  const eye = (ry = 15, pr = 0.44) => `<ellipse rx="${(ry * 0.86).toFixed(1)}" ry="${ry}" fill="#FFFFFF" stroke="#D9C2A6" stroke-width="1.5"/>` +
    `<circle cy="2" r="${(ry * 0.74).toFixed(1)}" fill="url(#bnIris)"/><circle cy="3" r="${(ry * pr).toFixed(1)}" fill="url(#bnPup)"/>` +
    `<ellipse cx="${(ry * 0.28).toFixed(1)}" cy="${(-ry * 0.32).toFixed(1)}" rx="${(ry * 0.25).toFixed(1)}" ry="${(ry * 0.19).toFixed(1)}" fill="#FFFFFF"/><circle cx="${(-ry * 0.3).toFixed(1)}" cy="${(ry * 0.42).toFixed(1)}" r="${(ry * 0.1).toFixed(1)}" fill="#FFFFFF" opacity="0.85"/>` +
    `<path d="M${-ry} ${(-ry * 0.2).toFixed(1)} Q0 ${(-ry * 1.25).toFixed(1)} ${ry} ${(-ry * 0.2).toFixed(1)}" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`;
  const happyEye = `<path d="M-11 3 Q0 -8 11 3" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
  const FACES = {
    neutral: { eye: eye(), mouth: "tongue" },
    happy: { eye: happyEye, mouth: "pant", blush: 0.9 },
    surprised: { eye: eye(16, 0.24), mouth: "o" },
    sad: { eye: eye(17, 0.55) + `<path d="M-14 -8 Q0 -16 14 -12" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>`, mouth: "frown", tear: true }, // 강아지 눈(크고 촉촉)
    angry: { eye: eye(14, 0.36) + `<path d="M-14 -14 L14 -14 L14 -2 L-14 -10 Z" fill="#C98B4A"/><path d="M-14 -10 L14 -2" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`, mouth: "growl" },
    embarrassed: { eye: `<path d="M8 -8 L-6 0 L8 8" fill="none" stroke="${C.line}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`, mouth: "wavy", sweat: true, blush: 1 },
    sleepy: { eye: `<path d="M-10 0 Q0 6 10 0" fill="none" stroke="${C.line}" stroke-width="5.5" stroke-linecap="round"/>`, mouth: "closed", blush: 0.6 },
    excited: { eye: `<path d="M0 -12 L3.4 -3.4 L12 0 L3.4 3.4 L0 12 L-3.4 3.4 L-12 0 L-3.4 -3.4 Z" fill="${C.tag}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/>`, mouth: "pant", blush: 0.9 },
  };
  function mouthSvg(kind) {
    const y = 26;
    const base = `<path d="M-12 ${y - 4} Q-6 ${y + 2} 0 ${y - 4} Q6 ${y + 2} 12 ${y - 4}" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round"/>`;
    switch (kind) {
      case 0: case "closed": return base;
      case "tongue": return base + `<path d="M-6 ${y - 2} Q-7 ${y + 14} 0 ${y + 14} Q7 ${y + 14} 6 ${y - 2} Z" ${st(C.tongue, 'stroke-width="3.5"')}/><path d="M0 ${y} L0 ${y + 9}" stroke="${C.mouth}" stroke-width="2"/>`;
      case 1: return base + `<ellipse cx="0" cy="${y + 4}" rx="7" ry="5" ${st(C.mouth, 'stroke-width="3.5"')}/>`;
      case 2: case "pant": return `<path d="M-13 ${y - 4} Q0 ${y + 20} 13 ${y - 4} Q0 ${y + 2} -13 ${y - 4} Z" ${st(C.mouth, 'stroke-width="3.5"')}/><path d="M-6 ${y + 4} Q-7 ${y + 20} 0 ${y + 20} Q7 ${y + 20} 6 ${y + 4} Z" ${st(C.tongue, 'stroke-width="3.5"')}/>`;
      case "o": return `<ellipse cx="0" cy="${y + 2}" rx="6" ry="8" ${st(C.mouth, 'stroke-width="3.5"')}/>`;
      case "frown": return `<path d="M-9 ${y + 4} Q0 ${y - 3} 9 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round"/>`;
      case "growl": return `<rect x="-12" y="${y - 6}" width="24" height="12" rx="4" ${st(C.white, 'stroke-width="4"')}/><path d="M-6 ${y - 6} L-6 ${y + 6} M0 ${y - 6} L0 ${y + 6} M6 ${y - 6} L6 ${y + 6}" stroke="${C.line}" stroke-width="2"/>`;
      case "wavy": return `<path d="M-12 ${y} q3 -5 6 0 t6 0 t6 0 t6 0" fill="none" stroke="${C.line}" stroke-width="4.5" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }
  // 물고 있는 물건(주둥이 앞)
  function heldSvg(kind) {
    if (kind === "ball") return `<circle cx="0" cy="36" r="17" ${st(C.ball)}/><path d="M-14 30 Q0 40 14 30" fill="none" stroke="${C.white}" stroke-width="3"/>`;
    if (kind === "stick") return `<rect x="-46" y="30" width="92" height="12" rx="6" ${st("#8C5A3C")}/>`;
    if (kind === "glasses") return `<g transform="translate(0 36)"><circle cx="-16" cy="0" r="12" fill="#DDEBFF" stroke="${C.line}" stroke-width="4"/><circle cx="16" cy="0" r="12" fill="#DDEBFF" stroke="${C.line}" stroke-width="4"/><path d="M-4 0 L4 0" stroke="${C.line}" stroke-width="4"/></g>`;
    return `<g transform="translate(0 36)"><rect x="-26" y="-6" width="52" height="12" rx="6" ${st(C.bone)}/><circle cx="-28" cy="-6" r="8" ${st(C.bone, 'stroke-width="4"')}/><circle cx="-28" cy="6" r="8" ${st(C.bone, 'stroke-width="4"')}/><circle cx="28" cy="-6" r="8" ${st(C.bone, 'stroke-width="4"')}/><circle cx="28" cy="6" r="8" ${st(C.bone, 'stroke-width="4"')}/></g>`; // bone(기본)
  }
  function headFur(ears) {
    const ear = (side) => { // 늘어진 귀: ears>0 펄럭 위로, <0 납작
      const a = side * (12 - ears * 30);
      return `<g transform="translate(${side * 44} -30) rotate(${a})"><path d="M-14 -6 Q${side * 4} -14 16 -4 Q20 34 6 52 Q-12 56 -16 30 Z" ${PEAR}/></g>`;
    };
    return ear(-1) + ear(1) + `<ellipse cx="0" cy="0" rx="58" ry="52" ${PF}/>` +
      `<path d="M-14 -50 Q0 -36 14 -50" fill="none" stroke="#9A6532" stroke-width="5" stroke-linecap="round"/>` + // 이마 털
      `<ellipse cx="0" cy="22" rx="31" ry="23" ${PCR}/>`; // 주둥이
  }
  function headFace(expr, mouth, eyeX, hold) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.6;
    return `<ellipse cx="0" cy="0" rx="58" ry="52" fill="url(#bnRim)"/>` +
      `<ellipse cx="-38" cy="14" rx="14" ry="8" fill="url(#bnBlush)" opacity="${blush}"/><ellipse cx="38" cy="14" rx="14" ry="8" fill="url(#bnBlush)" opacity="${blush}"/>` +
      `<g transform="translate(${eyeX} 0)">` + pair(f.eye, 23, -12) +
      `<ellipse cx="0" cy="10" rx="11" ry="7.5" fill="url(#bnNose)"/><ellipse cx="-3" cy="7.5" rx="3.5" ry="2" fill="#FFFFFF" opacity="0.8"/>` +
      (hold ? heldSvg(hold) : mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth)) + `</g>` +
      (f.tear ? `<path d="M-26 4 q-6 10 0 14 q6 -4 0 -14 Z" fill="${C.tear}" opacity="0.9"/>` : "") +
      (f.sweat ? `<path d="M50 -36 q-9 14 0 19 q9 -5 0 -19 Z" fill="${C.tear}" opacity="0.9"/>` : "");
  }
  // 살랑 꼬리(뒤쪽 위로 휜 가는 꼬리)
  const tailSvg = (x, y, ang) => `<g transform="translate(${x} ${y}) rotate(${-30 + ang})"><path d="M0 0 Q-10 -30 -2 -52" fill="none" stroke="#8E5A2E" stroke-width="16" stroke-linecap="round"/><path d="M0 0 Q-10 -30 -2 -52" fill="none" stroke="${C.fur}" stroke-width="10" stroke-linecap="round"/><circle cx="-2" cy="-52" r="4" fill="${C.cream}"/></g>`;
  const collarSvg = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-36 -6 Q0 12 36 -6 L36 6 Q0 24 -36 6 Z" ${st(C.collar, 'stroke-width="4"')}/><circle cx="0" cy="18" r="8" ${st(C.tag, 'stroke-width="3.5"')}/></g>`;

  function zzSvg(t) {
    if (!t) return "";
    let s = "";
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.5 + i / 3) % 1;
      s += `<text x="${(96 + u * 30 + i * 6).toFixed(1)}" y="${(-110 - u * 70).toFixed(1)}" font-family="Pretendard, sans-serif" font-weight="800" font-size="${24 + i * 7}" fill="${C.z}" stroke="${C.line}" stroke-width="4" paint-order="stroke" opacity="${(1 - u).toFixed(2)}">z</text>`;
    }
    return s;
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 '멍'), hold("bone"|"ball"|"stick"|"glasses", fetch 자세 기본 bone), x, y, scale, flip(true 면 왼쪽을 봄), shade
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, hold: null, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    let expr = o.expression;
    if (o.pose === "sleep" && expr === "neutral") expr = "sleepy";
    if (o.pose === "cower" && expr === "neutral") expr = "sad";
    const hold = o.hold || (q.hold ? "bone" : null);
    let s = "", headAt, bodyPath, collar;
    if (q.kind === "sit" || q.kind === "beg") {
      const beg = q.kind === "beg";
      headAt = beg ? [18, -176] : [24, -140];
      bodyPath = beg ? "M-40 -50 Q-46 -150 10 -150 Q48 -146 42 -60 Q40 -20 0 -18 Q-38 -20 -40 -50 Z" : "M-48 -50 Q-54 -116 4 -120 Q50 -116 46 -54 Q44 -18 0 -16 Q-46 -18 -48 -50 Z";
      s += tailSvg(-46, -18, q.tail);
      if (!beg) s += legSvg(14, -58, { lift: 0, ang: 0, len: 56 }, true);
      s += `<path d="${bodyPath}" ${PF}/><ellipse cx="10" cy="${beg ? -90 : -66}" rx="22" ry="${beg ? 44 : 30}" fill="${C.cream}"/>`;
      s += `<ellipse cx="-22" cy="-30" rx="32" ry="26" ${PF}/><ellipse cx="-2" cy="-8" rx="18" ry="9" ${PCR}/>`;
      s += beg ? legSvg(26, -126, { lift: 0, ang: q.legs[0].ang, len: 34 }, false) + legSvg(12, -122, { lift: 0, ang: q.legs[0].ang + 8, len: 34 }, true)
        : legSvg(30, -58, { lift: 0, ang: 0, len: 56 }, false);
      collar = collarSvg(headAt[0] - 4, headAt[1] + 46, -6);
    } else if (q.kind === "sleep") {
      headAt = [62, -54];
      bodyPath = "M-84 -32 Q-84 -66 -20 -68 Q50 -70 64 -36 Q66 -4 0 -4 Q-84 -4 -84 -32 Z";
      s += tailSvg(-80, -20, 70);
      s += `<path d="${bodyPath}" ${PF}/>`;
      s += `<ellipse cx="96" cy="-8" rx="17" ry="9" ${PCR}/><ellipse cx="74" cy="-6" rx="17" ry="9" ${PCR}/>`;
      collar = "";
    } else {
      const sy = q.bodySy, legTop = -34;
      headAt = [62, -112];
      bodyPath = `M-78 ${-54 * sy} Q-78 ${-90 * sy} -20 ${-90 * sy} L28 ${-90 * sy} Q76 ${-90 * sy} 76 ${-54 * sy} Q76 ${-20 * sy} 28 ${-20 * sy} L-20 ${-20 * sy} Q-78 ${-20 * sy} -78 ${-54 * sy} Z`;
      s += legSvg(32, legTop, q.legs[1], true) + legSvg(-58, legTop, q.legs[3], true);
      s += tailSvg(-74, -78 * sy, q.tail);
      s += `<path d="${bodyPath}" ${PF}/><ellipse cx="8" cy="${-30 * sy}" rx="50" ry="9" fill="${C.cream}"/>`;
      s += legSvg(48, legTop, q.legs[0], false) + legSvg(-42, legTop, q.legs[2], false);
      const drop = 36 - q.legs[0].len;   // 다리가 짧아지면(cower) 몸을 낮춘다
      s = `<g transform="translate(0 ${drop})">${s}</g>`;
      headAt = [62, -112 + drop * 1.3];
      collar = collarSvg(headAt[0] - 6, headAt[1] + 46, -10);
    }
    // 털 층(몸) → 목줄 → 털 층(머리) → 얼굴. 털 가장자리 필터는 털 층에만.
    const hT = `translate(${headAt[0]} ${headAt[1]}) rotate(${q.head})`;
    const under = o.shade ? `<clipPath id="bnB"><path d="${bodyPath}"/></clipPath><g clip-path="url(#bnB)"><rect x="-100" y="-44" width="200" height="60" fill="#5A3A22" opacity="0.14"/></g>` : "";
    const sx = o.scale * (o.flip ? -1 : 1);
    return `<g transform="translate(${o.x + (q.dx + q.shake) * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale})">` +
      `<g transform="rotate(${q.rot} -50 0)"><g filter="url(#bnFur)">${s}${under}</g>${collar}` +
      `<g filter="url(#bnFur)"><g transform="${hT}">${headFur(q.ears)}</g></g><g transform="${hT}">${headFace(expr, o.mouth, q.eyeX, hold)}</g></g>` + zzSvg(q.zz) + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${(q.kind === "sit" || q.kind === "beg" ? 70 : 100) * k * o.scale}" ry="${12 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  const DEFS = `<defs>` +
    `<radialGradient id="bnFurG" cx="40%" cy="28%" r="78%"><stop offset="0" stop-color="#EDB878"/><stop offset="0.62" stop-color="#C98B4A"/><stop offset="1" stop-color="#8E5A2E"/></radialGradient>` +
    `<radialGradient id="bnFarG" cx="40%" cy="28%" r="78%"><stop offset="0" stop-color="#C98B4A"/><stop offset="1" stop-color="#7A4A26"/></radialGradient>` +
    `<radialGradient id="bnCreamG" cx="45%" cy="30%" r="75%"><stop offset="0" stop-color="#FFF6E6"/><stop offset="1" stop-color="#E9CFA4"/></radialGradient>` +
    `<radialGradient id="bnEarG" cx="40%" cy="25%" r="80%"><stop offset="0" stop-color="#A8703A"/><stop offset="1" stop-color="#5E3A1E"/></radialGradient>` +
    `<radialGradient id="bnIris" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="#D9A06A"/><stop offset="0.55" stop-color="#8A5A2B"/><stop offset="1" stop-color="#3E2614"/></radialGradient>` +
    `<radialGradient id="bnPup" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#3A2A2A"/><stop offset="1" stop-color="#0E0A0A"/></radialGradient>` +
    `<radialGradient id="bnNose" cx="40%" cy="30%" r="70%"><stop offset="0" stop-color="#5A4646"/><stop offset="1" stop-color="#1A1212"/></radialGradient>` +
    `<radialGradient id="bnBlush"><stop offset="0" stop-color="#FF8F80" stop-opacity="0.7"/><stop offset="1" stop-color="#FF8F80" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="bnRim"><stop offset="0.78" stop-color="#FFE7B8" stop-opacity="0"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0.35"/></radialGradient>` +
    `<filter id="bnFur" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.33 0.17" numOctaves="2" seed="11" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  function svg(opts = {}) {
    const raw = svgRaw(opts), i = raw.indexOf(">") + 1;
    return raw.slice(0, i) + DEFS + raw.slice(i);
  }

  root.Bean = { svg, shadow, pose, COLORS: C, EXPRESSIONS, POSES, HEIGHT: 200 };
})(typeof window !== "undefined" ? window : globalThis);
