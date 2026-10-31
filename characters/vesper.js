// Vesper — 재의 합창단의 지휘자, 북쪽 천문대의 마지막 천문대지기. 정체는 5년 전 혜성에 아이(Noct)를 잃은 엄마 — 시즌 4. 작업지시서 6장.
// Adam과 같은 opts 규칙(arm 각도 +가 몸 바깥쪽). Vesper.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 어른이라 내부 1.08배, 같은 scale에서 키 약 560(머리 꼭대기까지).
// mask: true(기본) — 얼굴 전체를 덮는 은색 가면(초승달 무늬, 입 없음). false — 맨얼굴(25화 이후). pose "unmask" 는 가면을 벗는 동작.
// 상징: 별을 수놓은 한밤색 긴 코트 + 높은 깃, 흰 줄 섞인 검은 머리의 긴 땋은 머리(오른어깨 앞으로), 끝에 금별이 달린 유리 지휘봉.
// 피할 것: 오페라 유령식 흰 반가면, 마녀 모자, 흔한 '어둠의 여왕' 드레스.
(function (root) {
  const C = {
    coat: "#1F2A4D", coatLight: "#2E3D6B", inner: "#9AA1B3", silver: "#C9CED8", silverDark: "#9EA5B5", star: "#F2D16B", starDark: "#C9A43E",
    hair: "#2B2735", hairLight: "#4A4458", streak: "#D8D4E0", boot: "#1B1A26", line: "#22223B", skin: "#F1D9CB", cheek: "#E2A49A", under: "#C9A6B0",
    mouth: "#6B2A3A", white: "#FFFFFF", eye: "#6B4A7A", eyeLight: "#B79AC7", glass: "#DDEBFF", maskHole: "#1F2A4D", tear: "#8FD3FF",
  };
  const SW = 5; // v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const K = 1.08;
  const PIVOT = {
    neck: [0, -330], shoulderL: [-48, -314], shoulderR: [48, -314],
    hipL: [-20, -170], hipR: [20, -170],
  };
  const FACE = [0, -414], FR = 72; // 얼굴 원
  const EXPRESSIONS = ["neutral", "smile", "surprised", "sad", "angry", "cry", "hum"];
  const POSES = ["stand", "walk", "wave", "look", "enter", "exit", "conduct", "freeze", "unmask", "reach"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 곧은 자세, 움직임은 느리고 크다(지휘자). unmask 는 maskK(0 얼굴 위 → 1 왼손에 내려 듦)를 정한다.
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 1.2, armL: 8, armR: 10, liftL: 0, liftR: 0, head: 0, eyeX: 0, trail: 0, glow: 0, maskK: -1 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 3;
      q.liftL = Math.max(0, w) * 9;
      q.liftR = Math.max(0, -w) * 9;
      q.armL = 8 + w * 7;
      q.armR = 10 - w * 7;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") { // 손끝만 천천히
      q.armL = 104 + Math.sin(TAU * 1.5 * p) * 10;
      q.head = -2;
    } else if (name === "look") {
      q.head = s * 6;
      q.eyeX = s * 7;
    } else if (name === "conduct") { // 지휘: 오른팔로 큰 호, 별 끝에 금빛 자취
      const k = easeOut(clamp01(p / 0.2));
      q.armR = 10 + k * (80 + Math.sin(TAU * 2 * p) * 40);
      q.armL = 8 + 52 * k;
      q.trail = k;
      q.head = -3 * k + Math.sin(TAU * 2 * p) * 2 * k;
      q.dy = 0;
    } else if (name === "freeze") { // 지휘봉을 높이 들어 시간을 멈춘다(S4-6): 별 끝에 빛 고리
      const k = easeOut(clamp01(p / 0.3));
      q.armR = 10 + 150 * k;
      q.armL = 8 + 22 * k;
      q.glow = clamp01((p - 0.2) / 0.3);
      q.head = -6 * k;
      q.dy = 0;
    } else if (name === "unmask") { // 왼손으로 가면을 벗어 내린다(S4-25)
      const k = easeOut(clamp01((p - 0.15) / 0.6));
      q.maskK = k;
      q.armL = 150 - 92 * k;
      q.head = 4 * k;
      q.dy = 0;
    } else if (name === "reach") { // 두 팔을 벌려 다가간다(S4-27)
      const k = easeOut(clamp01(p / 0.4));
      q.armL = q.armR = 10 + 58 * k;
      q.head = 6 * k;
      q.dy = 0;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 11}" y="-44" width="22" height="32" rx="8" ${st(C.boot)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -6 : 6)}" cy="-12" rx="22" ry="12" ${st(C.boot)}/></g>`;
  }

  const star4 = (x, y, r, fill = C.star) => `<path transform="translate(${x} ${y})" d="M0 ${-r} L${r * 0.28} ${-r * 0.28} L${r} 0 L${r * 0.28} ${r * 0.28} L0 ${r} L${-r * 0.28} ${r * 0.28} L${-r} 0 L${-r * 0.28} ${-r * 0.28} Z" fill="${fill}"/>`;

  // 지휘봉(팔 로컬, 손 0,110 에서 바깥으로): 유리 막대 + 금별
  function baton(glow) {
    let g = "";
    if (glow) g = [60, 40, 22].map((r, i) => `<circle cx="0" cy="214" r="${(r * (0.6 + 0.4 * glow)).toFixed(1)}" fill="none" stroke="${i === 2 ? C.star : C.glass}" stroke-width="${i === 2 ? 5 : 4}" opacity="${(glow * (0.35 + i * 0.25)).toFixed(2)}"/>`).join("");
    return g + `<rect x="-5" y="100" width="10" height="108" rx="5" ${st(C.glass, 'stroke-width="4"')}/>` +
      `<path transform="translate(0 214)" d="M0 -16 L4.6 -4.6 L16 0 L4.6 4.6 L0 16 L-4.6 4.6 L-16 0 L-4.6 -4.6 Z" fill="${C.star}" stroke="${C.line}" stroke-width="3.5" stroke-linejoin="round"/>`;
  }

  function arm(side, angle, extra = "") {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` + extra +
      `<path d="M-15 -8 L15 -8 L18 80 L-18 80 Z" ${st(C.coat)}/>` +
      `<path d="M-18 74 L18 74 L24 96 L-24 96 Z" ${st(C.coatLight, 'stroke-width="4.5"')}/><path d="M-22 92 L22 92" stroke="${C.silver}" stroke-width="4"/>` + // 넓은 소맷부리 + 은 테
      star4(-4, 36, 6) +
      `<ellipse cx="${-side * 11}" cy="104" rx="6" ry="8" ${st(C.skin)}/><circle cx="0" cy="110" r="13" ${st(C.skin)}/></g>`;
  }
  function handPos(side, angle) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = (side < 0 ? angle : -angle) * Math.PI / 180;
    return [x - 110 * Math.sin(rot), y + 110 * Math.cos(rot)];
  }

  const COAT = "M-46 -332 L46 -332 Q62 -200 84 -24 Q0 -8 -84 -24 Q-62 -200 -46 -332 Z";
  const STARS = [[-40, -270, 8], [30, -230, 6], [-56, -150, 7], [52, -110, 9], [-28, -70, 6], [64, -46, 6], [-70, -60, 5], [40, -300, 5]];
  function body() {
    return `<path d="${COAT}" ${st(C.coat)}/>` +
      `<path d="M-12 -262 L12 -262 L24 -18 L-24 -18 Z" ${st(C.inner, 'stroke-width="4.5"')}/>` + // 안쪽 은회색 옷
      `<path d="M-12 -262 L-24 -18 M12 -262 L24 -18" stroke="${C.silver}" stroke-width="4"/>` +
      STARS.map(([x, y, r]) => star4(x, y, r)).join("") +
      `<path d="M-80 -30 Q0 -14 80 -30" fill="none" stroke="${C.silver}" stroke-width="5" stroke-linecap="round"/>` + // 밑단 은 테
      `<path d="M-30 -220 Q-38 -150 -48 -80 M34 -200 Q44 -130 56 -70" fill="none" stroke="${C.coatLight}" stroke-width="3.5" stroke-linecap="round"/>`; // 옷 주름(v2)
  }
  // 높은 깃(목을 감싸고 귀 아래까지)
  function collar() {
    return `<path d="M-42 -326 L-54 -372 L-24 -350 L0 -342 L24 -350 L54 -372 L42 -326 Q0 -312 -42 -326 Z" ${st(C.coat)}/>` +
      `<path d="M-50 -366 L-24 -348 L0 -340 L24 -348 L50 -366" fill="none" stroke="${C.silver}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  // 땋은 머리: 오른어깨 앞으로 늘어뜨림(마디 9개) + 은 머리끈
  function braid() { // 한 덩어리로 가늘어지는 땋은 머리 + 엇갈린 무늬(흰 줄 섞임)
    let chev = "";
    for (let k = 0; k < 8; k++) {
      const y = -360 + k * 19, w = 14 - k * 0.9, cx = 52 + k * 0.8;
      chev += `<path d="M${(cx - w).toFixed(1)} ${y} Q${cx} ${y + 9} ${(cx + w).toFixed(1)} ${y}" fill="none" stroke="${k % 3 === 1 ? C.streak : C.hairLight}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    return `<path d="M36 -378 Q52 -386 68 -376 Q70 -300 62 -212 L48 -212 Q38 -300 36 -378 Z" ${st(C.hair)}/>` + chev +
      `<rect x="44" y="-214" width="22" height="9" rx="4" ${st(C.silver, 'stroke-width="3.5"')}/>` +
      `<path d="M50 -205 q-2 14 -6 20 M56 -205 q0 14 2 22 M62 -205 q4 12 8 18" fill="none" stroke="${C.hair}" stroke-width="6" stroke-linecap="round"/>`;
  }
  function hairBack() {
    return `<path d="M-78 -420 C-86 -500 86 -500 78 -420 L74 -360 Q40 -340 0 -346 Q-40 -340 -74 -360 Z" ${st(C.hair)}/>`;
  }
  function hairFront() { // 가운데 가르마, 매끈하게 넘긴 앞머리 + 왼쪽 흰 줄
    return `<path d="M-74 -420 Q-74 -488 0 -490 Q74 -488 74 -420 Q60 -458 18 -462 L0 -446 L-18 -462 Q-60 -458 -74 -420 Z" ${st(C.hair)}/>` +
      `<path d="M-14 -464 Q-48 -462 -66 -432" fill="none" stroke="${C.streak}" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M14 -470 Q44 -470 60 -446" fill="none" stroke="${C.hairLight}" stroke-width="5" stroke-linecap="round"/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 어른 눈: 가는 아몬드형 + 위 속눈썹 선, 눈 밑 지친 그늘
  const eye = (ry = 9) => `<ellipse rx="9" ry="${ry}" fill="${C.line}"/><ellipse cy="${(ry * 0.3).toFixed(1)}" rx="6.4" ry="${(ry * 0.55).toFixed(1)}" fill="${C.eye}"/><ellipse cy="${(ry * 0.5).toFixed(1)}" rx="3.4" ry="${(ry * 0.22).toFixed(1)}" fill="${C.eyeLight}"/><circle cx="3" cy="-3" r="2.8" fill="${C.white}"/>` +
    `<path d="M-14 ${-ry + 1} Q0 ${-ry - 6} 15 ${-ry + 2} L19 ${-ry - 3}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shut = `<path d="M-12 0 Q0 7 12 0 L16 -3" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="5" stroke-linecap="round"/>`;
  const FACES = {
    neutral: { eye: eye(), brow: "M-12 0 Q0 -3 12 -1", browY: -438, mouth: "flat" },
    smile: { eye: shut, brow: "M-12 -1 Q0 -6 12 -2", browY: -440, mouth: "smile", blush: 0.55 },
    surprised: { eye: `<circle r="11" fill="${C.white}" stroke="${C.line}" stroke-width="4"/><circle r="4.5" fill="${C.line}"/>`, brow: "M-12 -3 Q0 -10 12 -5", browY: -448, mouth: "o" },
    sad: { eye: eye(8), brow: "M-12 -7 L12 2", browY: -436, mouth: "frown" },
    angry: { eye: `<path d="M-11 -2 L11 -6 L10 5 Q0 9 -10 5 Z" fill="${C.line}"/><circle cx="2" cy="2" r="2.6" fill="${C.eye}"/>`, brow: "M-13 3 L12 -7", browY: -434, mouth: "tight" },
    cry: { eye: shut, brow: "M-12 -8 L12 2", browY: -436, mouth: "wail", tears: true, blush: 0.75 },
    hum: { eye: shut, brow: "M-12 -2 Q0 -6 12 -2", browY: -438, mouth: "hum" },
  };
  function mouthSvg(kind) {
    const y = -376;
    switch (kind) {
      case 0: return `<path d="M-8 ${y} L8 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="9" ry="5.5" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="11" ry="10" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "flat": return `<path d="M-9 ${y} Q0 ${y + 2} 9 ${y}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "smile": return `<path d="M-11 ${y - 2} Q0 ${y + 7} 11 ${y - 2}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="8" ry="10" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "frown": return `<path d="M-10 ${y + 3} Q0 ${y - 5} 10 ${y + 3}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "tight": return `<path d="M-11 ${y + 2} L11 ${y - 1}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "wail": return `<path d="M-14 ${y + 6} Q-10 ${y - 10} 0 ${y - 10} Q10 ${y - 10} 14 ${y + 6} Q0 ${y + 2} -14 ${y + 6} Z" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "hum": return `<ellipse cx="0" cy="${y}" rx="5.5" ry="6.5" ${st(C.mouth, 'stroke-width="4"')}/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }
  function face(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    let s = `<circle cx="${FACE[0]}" cy="${FACE[1]}" r="${FR}" ${st(C.skin)}/>`;
    s += `<ellipse cx="42" cy="-388" rx="13" ry="7" fill="${C.cheek}" opacity="${f.blush || 0.4}"/><ellipse cx="-42" cy="-388" rx="13" ry="7" fill="${C.cheek}" opacity="${f.blush || 0.4}"/>`;
    s += pair(`<path d="M-9 0 Q0 4 9 0" fill="none" stroke="${C.under}" stroke-width="3" stroke-linecap="round"/>`, 27, -398); // 눈 밑 그늘
    s += `<g transform="translate(${eyeX} 0)">` + pair(f.eye, 27, -412) + pair(brow(f.brow), 27, f.browY) + mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>`;
    if (f.tears) s += `<path d="M-30 -404 q-5 30 -2 52 M30 -404 q5 30 2 52" fill="none" stroke="${C.tear}" stroke-width="8" stroke-linecap="round"/>`;
    return s;
  }
  // 가면: 얼굴 전체를 덮는 은색 타원, 이마의 금 초승달, 아몬드 눈구멍, 콧날 선만(입 없음)
  function maskSvg() {
    return `<ellipse cx="0" cy="0" rx="${FR + 4}" ry="${FR + 12}" ${st(C.silver)}/>` +
      `<path d="M-60 -30 Q-70 20 -40 64" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>` +
      `<path transform="translate(-44 -26) rotate(-30)" d="M-9 -12 A14 14 0 1 0 9 -12 A10.5 10.5 0 1 1 -9 -12 Z" fill="${C.star}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/>` + // 왼눈 위 작은 초승달(비대칭)
      `<path d="M-8 -50 L6 -60 L18 -48" fill="none" stroke="${C.silverDark}" stroke-width="3" stroke-linecap="round"/><circle cx="-8" cy="-50" r="3.5" fill="${C.star}"/><circle cx="6" cy="-60" r="3.5" fill="${C.star}"/><circle cx="18" cy="-48" r="3.5" fill="${C.star}"/>` + // 이마의 작은 별자리
      pair(`<path d="M-15 0 Q0 -11 16 -2 Q2 9 -15 0 Z" fill="${C.maskHole}" stroke="${C.line}" stroke-width="3.5" stroke-linejoin="round"/>`, 28, -4) +
      `<path d="M0 6 L0 30" stroke="${C.silverDark}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-30 52 Q0 62 30 52" fill="none" stroke="${C.silverDark}" stroke-width="3.5" stroke-linecap="round"/>`;
  }

  // 지휘 자취: 오른쪽 어깨 위 금빛 호(몸 좌표)
  function trailSvg(t) {
    if (!t) return "";
    return `<path d="M120 -260 A200 200 0 0 0 150 -470" fill="none" stroke="${C.star}" stroke-width="12" stroke-linecap="round" opacity="${(0.45 * t).toFixed(2)}"/>` +
      star4(150, -470, 9 * t) + star4(170, -380, 6 * t) + star4(128, -300, 5 * t);
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크; 가면을 쓰면 보이지 않음), mask(기본 true), baton(오른손 지휘봉, 기본 true), x, y, scale, flip, shade
  // 셀 셰이딩 한 단계(기본 켜짐): 코트 오른쪽·목 아래 그림자, 맨얼굴 오른쪽 아래 초승달. clipPath id 는 ve 접두.
  const shadeBody = `<clipPath id="veB"><path d="${COAT}"/></clipPath><g clip-path="url(#veB)"><path d="M18 -332 L50 -332 L90 -24 L18 -24 Z" fill="#000" opacity="0.2"/><path d="M-46 -332 L46 -332 L50 -316 Q0 -304 -50 -316 Z" fill="#000" opacity="0.14"/></g>`;
  const shadeFace = `<clipPath id="veF"><circle cx="${FACE[0]}" cy="${FACE[1]}" r="${FR}"/></clipPath><path d="M-72 -414 a72 72 0 1 0 144 0 a72 72 0 1 0 -144 0 Z M-83.7 -427.4 a72 72 0 1 0 144 0 a72 72 0 1 0 -144 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#veF)"/>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, mask: true, baton: true, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sc = o.scale * K;
    // 가면 위치: 기본은 얼굴 위(o.mask), unmask 자세는 얼굴→왼손으로 내려온다
    let maskOn = o.mask, maskFree = "";
    if (q.maskK >= 0) {
      maskOn = false;
      const [hx, hy] = handPos(-1, q.armL);
      const k = q.maskK, mx = FACE[0] + (hx + 30 - FACE[0]) * k, my = FACE[1] + (hy + 40 - FACE[1]) * k;
      maskFree = `<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${(-28 * k).toFixed(1)}) scale(${(1 - 0.25 * k).toFixed(3)})">${maskSvg()}</g>`;
    }
    const headSvg = hairBack() + face(o.expression, o.mouth, q.eyeX) + hairFront() +
      (maskOn ? `<g transform="translate(${FACE[0]} ${FACE[1] + 4})">${maskSvg()}</g>` : "") +
      (o.shade && !maskOn ? shadeFace : "");
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sc * (o.flip ? -1 : 1)} ${sc})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body() + (o.shade ? shadeBody : "") +
      arm(-1, q.armL) + arm(1, q.armR, o.baton ? baton(q.glow) : "") +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${headSvg}</g>` + collar() + braid() + maskFree +
      "<!--L-->" + trailSvg(q.trail) + "<!--/L-->" + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${100 * k * o.scale * K}" ry="${15 * k * o.scale * K}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  // 굵기가 다른 외곽선(v2): 안쪽 선은 SW 5, 바깥 실루엣은 필터로 더 굵게. 다리·지휘 자취는 <!--L--> 로 감싸 얇게.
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

  root.Vesper = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 560, SCALE: K };
})(typeof window !== "undefined" ? window : globalThis);
