// 예시(사람형이 아닌 펫, 호스트 위에 얹는 onHat). 원본: reels-anime characters/mochi.js.
// Mochi — Adam의 모자를 집으로 삼은 슬라임 펫. 마왕 마나를 맡으면 검게 변한다(dark). 작업지시서 6장.
// Mochi.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 몸 바닥 가운데, 위쪽이 -y. 기본 크기 폭 130 · 높이 105.
// Adam 모자 위에 얹기: Mochi.onHat(adamOpts, mochiOpts) — Adam과 같은 x·y·scale을 넘기면 모자 꼭대기 근처에 앉힌다.
(function (root) {
  const C = {
    body: "#7FD6C2", bodyLight: "#B5EFE2", line: "#22223B", cheek: "#F4A7A0", white: "#FFFFFF", mouth: "#2F6B5E",
    darkBody: "#2C2A45", darkLight: "#4A4670", darkEye: "#FF4D6D", darkLine: "#8A80D6",
  };
  const SW = 5; // 2026-10-31 v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const W0 = 130, H0 = 105;
  const EXPRESSIONS = ["neutral", "happy", "surprised", "sad", "angry", "sleepy"];
  const POSES = ["idle", "bounce", "stretch", "flat", "gulp", "shake"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  // 동작: 몸 폭·높이 배율(sx, sy), 띄우기(dy), 기울기(rot), 입 크게(gulp 0~1)
  function pose(name, p) {
    const q = { sx: 1, sy: 1, dy: 0, rot: 0, gulp: 0 };
    const s = Math.sin(TAU * p);
    if (name === "idle") {
      q.sx = 1 + 0.04 * s; q.sy = 1 - 0.04 * s;
    } else if (name === "bounce") {
      if (p < 0.15) { const k = Math.sin(Math.PI * p / 0.3); q.sx = 1 + 0.25 * k; q.sy = 1 - 0.25 * k; }
      else if (p < 0.8) { const u = (p - 0.15) / 0.65; q.dy = -160 * 4 * u * (1 - u); q.sx = 0.88; q.sy = 1.14; }
      else { const k = Math.sin(Math.PI * (p - 0.8) / 0.2); q.sx = 1 + 0.3 * k; q.sy = 1 - 0.3 * k; }
    } else if (name === "stretch") {
      const k = Math.sin(Math.PI * clamp01(p));
      q.sx = 1 - 0.22 * k; q.sy = 1 + 0.55 * k;
    } else if (name === "flat") {
      const k = Math.min(1, p * 4);
      q.sx = 1 + 0.45 * k; q.sy = 1 - 0.55 * k;
    } else if (name === "gulp") { // 입 크게 벌려 삼키고 몸이 부풂
      q.gulp = Math.sin(Math.PI * clamp01(p / 0.5));
      const k = clamp01((p - 0.5) / 0.5);
      q.sx = 1 + 0.18 * Math.sin(Math.PI * k); q.sy = 1 + 0.1 * Math.sin(Math.PI * k);
    } else if (name === "shake") { // 도리도리
      q.rot = Math.sin(TAU * 3 * p) * 12;
    } else {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function blob(w, h, fill, light, line = C.line) {
    const hw = w / 2;
    return `<path d="M${-hw} -6 C${-hw} ${-h * 0.72} ${-w * 0.3} ${-h} 0 ${-h} C${w * 0.3} ${-h} ${hw} ${-h * 0.72} ${hw} -6 Q0 8 ${-hw} -6 Z" fill="${fill}" stroke="${line}" stroke-width="${SW}" stroke-linejoin="round"/>` +
      // 꼭대기 물방울 꼬리
      `<path d="M-6 ${-h + 2} Q4 ${-h - 22} 18 ${-h - 18} Q8 ${-h - 8} 8 ${-h + 1}" fill="${fill}" stroke="${line}" stroke-width="${SW - 1}" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<ellipse cx="${-w * 0.2}" cy="${-h * 0.7}" rx="${w * 0.12}" ry="${h * 0.1}" fill="${light}" transform="rotate(-25 ${-w * 0.2} ${-h * 0.7})"/>` +
      `<circle cx="${-w * 0.34}" cy="${-h * 0.5}" r="4" fill="${light}"/>`;
  }

  // 셀 셰이딩(2026-10-30 영주 승인, 기본 켜짐): 블롭 오른쪽 아래 그림자
  const blobShade = (w, h) => { const hw = w / 2, d = `M${-hw} -6 C${-hw} ${-h * 0.72} ${-w * 0.3} ${-h} 0 ${-h} C${w * 0.3} ${-h} ${hw} ${-h * 0.72} ${hw} -6 Q0 8 ${-hw} -6 Z`;
    const id = `shM${Math.round(w)}_${Math.round(h)}`; // 모양이 동작마다 달라 id 도 크기별로(같은 id 면 첫 정의만 쓰여 그림자가 샌다)
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><ellipse cx="${w * 0.28}" cy="${-h * 0.28}" rx="${w * 0.62}" ry="${h * 0.6}" fill="#000" opacity="0.14" clip-path="url(#${id})"/>`; };
  function face(expr, w, h, dark, gulp) {
    const ey = -h * 0.46, ex = w * 0.17, my = -h * 0.26;
    const eyeCol = dark ? C.darkEye : C.line;
    const dot = (rx = 7, ry = 9) => `<ellipse rx="${rx}" ry="${ry}" fill="${eyeCol}"/>` + (dark ? "" : `<circle cx="2.5" cy="-3.5" r="2.6" fill="${C.white}"/><circle cx="-2.4" cy="3.6" r="1.4" fill="${C.white}"/>`);
    const arc = (d) => `<path d="${d}" fill="none" stroke="${eyeCol}" stroke-width="5" stroke-linecap="round"/>`;
    const eyes = {
      neutral: dot(), happy: arc("M-8 3 Q0 -7 8 3"), surprised: `<circle r="10" fill="${C.white}" stroke="${eyeCol}" stroke-width="4"/><circle r="4.5" fill="${eyeCol}"/>`,
      sad: dot(6, 7) + arc("M-8 -10 L7 -6"), angry: `<path d="M-8 1 L8 -5 L7 6 Q0 9 -7 6 Z" fill="${eyeCol}"/>`, sleepy: arc("M-8 0 L8 0"),
    }[expr];
    if (eyes === undefined) throw new Error("unknown expression: " + expr);
    const mouths = {
      neutral: `<path d="M-6 ${my} Q0 ${my + 5} 6 ${my}" fill="none" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`,
      happy: `<path d="M-9 ${my - 2} Q0 ${my + 10} 9 ${my - 2} Z" fill="${C.mouth}" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/>`,
      surprised: `<ellipse cx="0" cy="${my}" rx="5" ry="7" fill="${C.mouth}" stroke="${C.line}" stroke-width="4"/>`,
      sad: `<path d="M-6 ${my + 3} Q0 ${my - 3} 6 ${my + 3}" fill="none" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`,
      angry: `<path d="M-8 ${my + 2} L8 ${my + 2}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`,
      sleepy: `<ellipse cx="0" cy="${my + 1}" rx="4" ry="3" fill="${C.mouth}"/>`,
    };
    const mouth = gulp > 0.05
      ? `<ellipse cx="0" cy="${my}" rx="${8 + 16 * gulp}" ry="${6 + 14 * gulp}" fill="${C.mouth}" stroke="${C.line}" stroke-width="4"/>`
      : mouths[expr];
    let s = `<g transform="translate(${ex} ${ey})">${eyes}</g><g transform="translate(${-ex} ${ey}) scale(-1 1)">${eyes}</g>` + mouth;
    if (!dark) s += `<ellipse cx="${w * 0.3}" cy="${-h * 0.3}" rx="9" ry="5" fill="${C.cheek}" opacity="0.7"/><ellipse cx="${-w * 0.3}" cy="${-h * 0.3}" rx="9" ry="5" fill="${C.cheek}" opacity="0.7"/>`;
    if (expr === "sleepy") s += `<text x="${w * 0.42}" y="${-h * 0.95}" font-family="Pretendard, sans-serif" font-weight="800" font-size="26" fill="${C.line}">z</text><text x="${w * 0.58}" y="${-h * 1.2}" font-family="Pretendard, sans-serif" font-weight="800" font-size="18" fill="${C.line}">z</text>`;
    if (expr === "sad") s += `<path d="M${-ex - 4} ${ey + 10} q-5 9 0 12 q5 -3 0 -12 Z" fill="#8FD3FF" stroke="${C.line}" stroke-width="2.5"/>`;
    return s;
  }

  // opts: expression, pose, p(0~1), dark(검게 변한 상태), x, y, scale, flip
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "idle", p: 0, dark: false, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const w = W0 * q.sx, h = H0 * q.sy;
    const fill = o.dark ? C.darkBody : C.body, light = o.dark ? C.darkLight : C.bodyLight;
    const aura = o.dark ? `<ellipse cx="0" cy="${-h / 2}" rx="${w * 0.75}" ry="${h * 0.75}" fill="${C.darkEye}" opacity="0.12"/>` : "";
    return `<g transform="translate(${o.x} ${o.y + q.dy * o.scale}) scale(${o.scale * (o.flip ? -1 : 1)} ${o.scale}) rotate(${q.rot} 0 0)">` +
      aura + blob(w, h, fill, light, o.dark ? C.darkLine : C.line) + (o.shade ? blobShade(w, h) : "") + face(o.expression, w, h, o.dark, q.gulp) + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "idle", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -q.dy / 220);
    return `<ellipse cx="${o.x}" cy="${o.y}" rx="${60 * q.sx * k * o.scale}" ry="${10 * k * o.scale}" fill="#000" opacity="${0.16 * k}"/>`;
  }

  // Adam 모자 위 자리(Adam 좌표 기준 (-6, -404) 근처, 모자 기울기 반영). Adam과 같은 x·y·scale을 넘긴다.
  function onHat(adam = {}, mochi = {}) {
    const a = Object.assign({ x: 0, y: 0, scale: 1, flip: false }, adam);
    const fx = a.flip ? -1 : 1;
    return svg(Object.assign({ scale: a.scale * 0.62 }, mochi, { x: a.x + fx * -14 * a.scale, y: a.y - 402 * a.scale }));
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

  root.Mochi = { svg, shadow, pose, onHat, COLORS: C, EXPRESSIONS, POSES, WIDTH: W0, HEIGHT: H0 };
})(typeof window !== "undefined" ? window : globalThis);
