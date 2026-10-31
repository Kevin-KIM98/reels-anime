// Pell (10살 떠돌이 꼬마 악사, 합창곡의 작곡자, S1-4 비를 피한 옥수수 마을 아이) — 시즌 4. 작업지시서 6장.
// Adam과 같은 좌표·관절·opts 규칙(arm 각도 +가 몸 바깥쪽). Pell.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 키(발~곱슬머리 꼭대기) 약 370.
// 상징: 곱슬 밤색 머리 + 주근깨, 덧댄 녹슨 주홍 조끼, 걷어 올린 바지, 등에 노끈으로 묶은 손수 만든 바이올린, 손목 옥수수 껍질 팔찌.
// 피할 것: 피리 부는 사나이식 알록달록 옷·깃털 모자, 유명한 음악 소년 캐릭터의 모습.
(function (root) {
  const C = {
    hair: "#8B5A2B", hairLight: "#B07A44", vest: "#B5523B", vestDark: "#8E3F2D", patch: "#D9A55B", shirt: "#FFF1D6", shirtDark: "#E8D6B3",
    pants: "#6B5B4A", pantsDark: "#56483A", shoe: "#5A3D2B", line: "#22223B", skin: "#F7D7BC", cheek: "#EFA08F", freckle: "#B9774E",
    mouth: "#6B2A3A", tongue: "#E8828A", white: "#FFFFFF", eye: "#5C8F4E", eyeLight: "#A8D08D",
    wood: "#C98B4A", woodDark: "#9A6532", string: "#F2E3C2", twine: "#C8B48A", husk: "#EED9A0", note: "#FFD166", tear: "#8FD3FF",
  };
  const SW = 5; // v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const PIVOT = {
    neck: [0, -184], shoulderL: [-40, -170], shoulderR: [40, -170],
    hipL: [-18, -78], hipR: [18, -78],
  };
  const EXPRESSIONS = ["neutral", "smile", "surprised", "sad", "angry", "embarrassed", "scared", "sing"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "run", "play", "cower", "thanks"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 겁 많은 아이라 기본 자세에서 어깨가 살짝 움츠러든다(팔을 몸에 붙임). 노래할 때만 자세가 펴진다.
  // lean: 상체를 엉덩이 기준으로 기울임(+ = 오른쪽). dip: 상체를 아래로 눌러 내림(인사·웅크리기).
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, sx: 1, sy: 1, armL: 5, armR: 5, liftL: 0, liftR: 0, head: 0, eyeX: 0, lean: 0, dip: 0, play: 0, bow: 0, notes: 0, shake: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 6;
      q.liftL = Math.max(0, w) * 14;
      q.liftR = Math.max(0, -w) * 14;
      q.armL = 8 + w * 12;
      q.armR = 8 - w * 12;
      q.head = w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "run") { // 쫓기며 달리기: 상체 앞으로, 팔 크게
      const w = Math.sin(TAU * 2 * p);
      q.dy = -Math.abs(w) * 16;
      q.liftL = Math.max(0, w) * 30;
      q.liftR = Math.max(0, -w) * 30;
      q.armL = 22 + w * 34;
      q.armR = 22 - w * 34;
      q.lean = 10;
      q.head = -3;
    } else if (name === "wave") { // 수줍게 작게
      q.armR = 96 + Math.sin(TAU * 2 * p) * 12;
      q.head = 5;
    } else if (name === "look") {
      q.head = s * 8;
      q.eyeX = s * 9;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.sy = 1 - 0.12 * k; q.armL = q.armR = 8 + 20 * k;
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -130 * 4 * u * (1 - u); q.armL = q.armR = 120; q.liftL = q.liftR = 10;
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.sy = 1 - 0.1 * k; q.armL = q.armR = 30;
      }
      q.sx = 1 + (1 - q.sy) * 0.5;
    } else if (name === "play") { // 바이올린을 턱에 끼우고 활을 켠다. 음표가 p 따라 떠오른다
      const k = easeOut(clamp01(p / 0.2));
      q.play = k;
      q.armL = 5 + 55 * k;
      q.bow = k * Math.sin(TAU * 3 * p);
      q.armR = 5 - 35 * k + 12 * q.bow;
      q.head = -10 * k;
      q.notes = clamp01((p - 0.15) / 0.85);
      q.dy = Math.sin(TAU * 3 * p) * 2 * k;
    } else if (name === "cower") { // 겁먹고 웅크려 떨기
      const k = easeOut(clamp01(p / 0.25));
      q.dip = 26 * k;
      q.armL = q.armR = 5 - 40 * k;
      q.shake = k * Math.sin(TAU * 12 * p) * 3;
      q.head = 4 * k;
      q.dy = 0;
    } else if (name === "thanks") { // 연주 끝 인사: 오른손을 가슴에, 왼팔은 옆으로, 고개 숙임
      const k = Math.sin(Math.PI * clamp01(p / 0.8));
      q.armR = 5 - 48 * k;
      q.armL = 5 + 45 * k;
      q.dip = 18 * k;
      q.head = 14 * k;
      q.dy = 0;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 11}" y="-82" width="22" height="48" rx="8" ${st(C.pants)}/>` +
      `<rect x="${hx - 13}" y="-44" width="26" height="12" rx="5" ${st(C.pantsDark, 'stroke-width="4.5"')}/>` + // 걷어 올린 바짓단
      `<rect x="${hx - 8}" y="-34" width="16" height="22" rx="5" ${st(C.skin)}/>` + // 드러난 발목
      `<ellipse cx="${hx + (hx < 0 ? -5 : 5)}" cy="-10" rx="20" ry="11" ${st(C.shoe)}/></g>`;
  }

  // 바이올린(로컬: 몸통 중심 원점, 긴 축 +x 방향으로 목). 노끈으로 감은 손수 만든 티
  function fiddle() {
    return `<path d="M-38 -16 Q-46 -24 -36 -30 Q-20 -34 -10 -24 Q0 -30 12 -24 Q22 -30 32 -22 Q40 -14 34 0 Q40 14 32 22 Q22 30 12 24 Q0 30 -10 24 Q-20 34 -36 30 Q-46 24 -38 16 Q-32 0 -38 -16 Z" ${st(C.wood)}/>` +
      `<path d="M-14 -8 q4 -4 8 0 M-14 8 q4 4 8 0" fill="none" stroke="${C.line}" stroke-width="3.5" stroke-linecap="round"/>` + // f구멍 대신 단순한 소리구멍
      `<rect x="28" y="-6" width="64" height="12" rx="4" ${st(C.woodDark, 'stroke-width="4"')}/>` +
      `<path d="M92 -8 q16 -4 14 8 q-2 10 -14 6 Z" ${st(C.woodDark, 'stroke-width="4"')}/>` + // 머리 소용돌이
      `<path d="M-30 -2 H96 M-30 2 H96" stroke="${C.string}" stroke-width="2"/>` +
      `<rect x="-24" y="-10" width="8" height="20" rx="2" fill="${C.woodDark}" stroke="${C.line}" stroke-width="3"/>` +
      `<path d="M48 -8 l6 16 M56 -8 l6 16" stroke="${C.twine}" stroke-width="4" stroke-linecap="round"/>`; // 목에 감은 노끈
  }
  // 등에 멘 바이올린: 몸 뒤로 비스듬히, 머리는 왼어깨 위로 삐죽
  function fiddleBack() {
    return `<g transform="translate(46 -110) rotate(-128)">${fiddle()}</g>`;
  }
  // 노끈 끈: 왼어깨→오른엉덩이(가늘게, 가방끈과 다르게)
  function twineStrap() {
    return `<path d="M-34 -178 Q8 -136 44 -100" fill="none" stroke="${C.line}" stroke-width="10" stroke-linecap="round"/><path d="M-34 -178 Q8 -136 44 -100" fill="none" stroke="${C.twine}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="7 4"/>`;
  }

  // 손 위치(몸 좌표): 팔 회전으로 (0,66) 이동
  function handPos(side, angle) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = (side < 0 ? angle : -angle) * Math.PI / 180;
    return [x - 66 * Math.sin(rot), y + 66 * Math.cos(rot)];
  }

  function arm(side, angle, extra = "") {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` +
      `<path d="M-12 -6 L12 -6 L15 48 Q0 54 -15 48 Z" ${st(C.shirt)}/>` +
      `<path d="M-15 36 Q0 42 15 36 L15 46 Q0 52 -15 46 Z" ${st(C.shirtDark, 'stroke-width="4.5"')}/>` + // 걷어 올린 소매
      `<ellipse cx="${-side * 10.2}" cy="60.6" rx="5.5" ry="7.2" ${st(C.skin)}/><circle cx="0" cy="66" r="12" ${st(C.skin)}/>` +
      (side < 0 ? `<rect x="-11" y="50" width="22" height="7" rx="3" fill="${C.husk}" stroke="${C.line}" stroke-width="3"/>` : "") + // 옥수수 껍질 팔찌(왼손목)
      extra + `</g>`;
  }
  // 활(오른손, 팔 로컬): 손에서 안쪽 위로 길게
  const bowStick = `<path d="M0 70 L-118 18" stroke="${C.line}" stroke-width="9" stroke-linecap="round"/><path d="M0 70 L-118 18" stroke="${C.woodDark}" stroke-width="4" stroke-linecap="round"/><path d="M-4 76 L-116 26" stroke="${C.string}" stroke-width="2.5"/>`;

  const VEST = "M-38 -186 L38 -186 L58 -80 Q0 -70 -58 -80 Z";
  function body() {
    return `<path d="${VEST}" ${st(C.shirt)}/>` +
      `<path d="M-38 -186 L-12 -186 L-4 -78 Q-30 -76 -58 -80 Z M38 -186 L12 -186 L4 -78 Q30 -76 58 -80 Z" ${st(C.vest)}/>` + // 앞이 트인 조끼
      `<path d="M-14 -186 L0 -168 L14 -186" fill="none" stroke="${C.shirtDark}" stroke-width="6" stroke-linejoin="round"/>` + // 셔츠 깃
      `<rect x="-46" y="-130" width="22" height="20" rx="3" transform="rotate(-8 -35 -120)" ${st(C.patch, 'stroke-width="4"')}/>` + // 덧댄 천
      `<path d="M-43 -127 l16 0 M-43 -119 l16 0" stroke="${C.vestDark}" stroke-width="2.5" stroke-dasharray="3 3"/>` +
      `<circle cx="-10" cy="-150" r="4" fill="${C.vestDark}"/><circle cx="-8" cy="-118" r="4" fill="${C.vestDark}"/>` +
      `<path d="M-56 -84 Q0 -74 56 -84" fill="none" stroke="${C.vestDark}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M24 -150 Q30 -124 36 -102" fill="none" stroke="${C.vestDark}" stroke-width="3.5" stroke-linecap="round"/>`; // 옷 주름(v2)
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 초록 눈, 살짝 처진 눈꼬리(겁 많은 인상)
  const eye = (ry = 13) =>
    `<ellipse cx="0" cy="0" rx="10" ry="${ry}" fill="${C.line}"/><ellipse cx="0" cy="${(ry * 0.32).toFixed(1)}" rx="7.4" ry="${(ry * 0.52).toFixed(1)}" fill="${C.eye}"/><ellipse cx="0" cy="${(ry * 0.5).toFixed(1)}" rx="4" ry="${(ry * 0.2).toFixed(1)}" fill="${C.eyeLight}"/><circle cx="3.5" cy="-5" r="4" fill="${C.white}"/><circle cx="-3" cy="4.5" r="2" fill="${C.white}"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="7" stroke-linecap="round"/>`;
  const tearPath = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 q-7 12 0 16 q7 -4 0 -16 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>`;
  const shut = `<path d="M-13 2 Q0 -9 13 2" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`;

  const FACES = {
    neutral: { eye: eye(), brow: "M-12 -4 L12 0", browY: -294, mouth: "small" },
    smile: { eye: shut, brow: "M-12 -2 Q0 -8 12 -4", browY: -296, mouth: "grin" },
    surprised: { eye: `<circle r="16" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><circle r="6.5" fill="${C.line}"/>`, brow: "M-12 -4 Q0 -12 12 -6", browY: -306, mouth: "o" },
    sad: { eye: eye(11), brow: "M-12 -9 L12 2", browY: -292, mouth: "frown", tears: 1 },
    angry: { eye: `<path d="M-12 2 L12 -6 L10 10 Q0 15 -10 10 Z" fill="${C.line}"/><circle cx="2" cy="4" r="3.2" fill="${C.eye}"/>`, brow: "M-14 4 L12 -10", browY: -288, mouth: "pout" },
    embarrassed: { eye: `<path d="M10 -10 L-8 0 L10 10" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -298, mouth: "wavy", sweat: true, blush: 0.95 },
    scared: { eye: `<circle r="13" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><circle cx="2" cy="2" r="4.5" fill="${C.line}"/>`, brow: "M-12 -10 L12 0", browY: -298, mouth: "wobble", sweat: true },
    sing: { eye: shut, brow: "M-12 -4 Q0 -10 12 -4", browY: -298, mouth: "song", blush: 0.8 },
  };

  function mouthSvg(kind) {
    const y = -218;
    switch (kind) {
      case 0: return `<path d="M-9 ${y} L9 ${y}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="10" ry="6" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="13" ry="12" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 8}" rx="7" ry="4" fill="${C.tongue}"/>`;
      case "small": return `<path d="M-8 ${y - 2} Q0 ${y + 5} 8 ${y - 2}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "grin": return `<path d="M-19 ${y - 7} Q0 ${y + 18} 19 ${y - 7} Z" ${st(C.mouth, 'stroke-width="5"')}/><path d="M-8 ${y + 5} Q0 ${y} 8 ${y + 5} Q0 ${y + 9} -8 ${y + 5}" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="9" ry="12" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case "frown": return `<path d="M-12 ${y + 4} Q0 ${y - 7} 12 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "pout": return `<path d="M-12 ${y + 2} Q-6 ${y - 6} 0 ${y} Q6 ${y - 6} 12 ${y + 2}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "wavy": return `<path d="M-16 ${y} q4 -6 8 0 t8 0 t8 0 t8 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "wobble": return `<path d="M-14 ${y + 2} q3.5 -6 7 0 t7 0 t7 0 t7 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "song": return `<ellipse cx="0" cy="${y}" rx="11" ry="10" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 5}" rx="6" ry="3.5" fill="${C.tongue}"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  // 곱슬 밤색 머리: 둥근 덩어리 여러 개로 된 실루엣 + 이마에 내려온 곱슬 셋
  const CURLS = [[-78, -300, 30], [-56, -336, 32], [-20, -352, 32], [20, -352, 32], [56, -336, 32], [78, -300, 30], [-88, -262, 24], [88, -262, 24]];
  function hairBack() {
    return CURLS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${st(C.hair)}/>`).join("") +
      `<path d="M-90 -280 C-96 -360 96 -360 90 -280 Z" fill="${C.hair}"/>`;
  }
  function hairFront() {
    return `<path d="M-80 -270 Q-84 -330 -40 -344 Q0 -356 40 -344 Q84 -330 80 -270 Q70 -296 46 -300 Q34 -282 16 -292 Q0 -278 -16 -292 Q-34 -282 -46 -300 Q-70 -296 -80 -270 Z" ${st(C.hair)}/>` +
      `<path d="M-40 -334 Q-14 -344 12 -338 M30 -330 q12 -2 22 6" fill="none" stroke="${C.hairLight}" stroke-width="6" stroke-linecap="round"/>`;
  }

  // 떠오르는 음표(몸 좌표, 바이올린 위 왼쪽). t 0~1 에 따라 3개가 차례로 올라가며 흐려진다
  function notesSvg(t) {
    if (!t) return "";
    let s = "";
    for (let i = 0; i < 3; i++) {
      const u = (t * 2 + i / 3) % 1;
      const x = -130 - i * 22 + Math.sin(TAU * u) * 12, y = -250 - u * 150;
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity="${(1 - u).toFixed(2)}">` +
        `<ellipse cx="0" cy="0" rx="10" ry="7.5" transform="rotate(-20)" fill="${C.note}" stroke="${C.line}" stroke-width="3.5"/>` +
        `<path d="M8 -3 V-36 q10 4 14 14" fill="none" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/></g>`;
    }
    return s;
  }

  function head(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.55;
    const freckles = [[-50, -232], [-40, -226], [-58, -224], [50, -232], [40, -226], [58, -224]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.freckle}"/>`).join("");
    return (
      hairBack() +
      `<circle cx="-82" cy="-254" r="13" ${st(C.skin)}/><circle cx="82" cy="-254" r="13" ${st(C.skin)}/>` +
      `<circle cx="0" cy="-260" r="80" ${st(C.skin)}/>` +
      hairFront() +
      `<ellipse cx="50" cy="-238" rx="15" ry="8" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-50" cy="-238" rx="15" ry="8" fill="${C.cheek}" opacity="${blush}"/>` + freckles +
      `<g transform="translate(${eyeX} 0)">` +
      pair(f.eye, 30, -256) + pair(brow(f.brow), 30, f.browY) +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>` +
      (f.tears === 1 ? tearPath(-38, -240) : "") +
      (f.sweat ? `<path d="M74 -306 q-11 18 0 24 q11 -6 0 -24 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>` : "")
    );
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), fiddle(등 바이올린, 기본 true; play 자세는 손에), x, y, scale, flip, shade
  // 셀 셰이딩 한 단계(기본 켜짐): 조끼 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath id 는 pe 접두.
  const shadeOverlay = (q, nx, ny) => `<clipPath id="peB"><path d="${VEST}"/></clipPath><g clip-path="url(#peB)"><path d="M13 -186 L38 -186 L58 -80 L13 -80 Z" fill="#000" opacity="0.2"/><path d="M-38 -186 L38 -186 L42 -170 Q0 -158 -42 -170 Z" fill="#000" opacity="0.14"/></g>` +
    `<g transform="rotate(${q.head} ${nx} ${ny})"><clipPath id="peF"><circle cx="0" cy="-260" r="80"/></clipPath><path d="M-80 -260 a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0 Z M-93.1 -274.8 a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#peF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, fiddle: true, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sx = o.scale * (o.flip ? -1 : 1);
    let held = "";
    if (q.play) { // 턱 아래 바이올린: 몸통은 턱 밑, 목은 왼손 쪽으로
      const [hx, hy] = handPos(-1, q.armL);
      const bx = -30, by = -176, ang = Math.atan2(hy - by, hx - bx) * 180 / Math.PI;
      held = `<g transform="translate(${bx} ${by}) rotate(${ang.toFixed(1)})">${fiddle()}</g>`;
    }
    const upper = (o.fiddle && !q.play ? fiddleBack() : "") + body() + (o.fiddle && !q.play ? twineStrap() : "") +
      arm(-1, q.armL) + held + arm(1, q.armR, q.play ? bowStick : "") +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny) : "");
    return `<g transform="translate(${o.x + (q.dx + q.shake) * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale}) scale(${q.sx} ${q.sy})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      `<g transform="translate(0 ${q.dip}) rotate(${q.lean} 0 -78)">${upper}</g>` + "<!--L-->" + notesSvg(q.notes) + "<!--/L-->" + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${86 * k * o.scale}" ry="${14 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  // 굵기가 다른 외곽선(v2): 안쪽 선은 SW 5, 바깥 실루엣은 필터로 더 굵게. 다리·음표는 <!--L--> 로 감싸 얇게.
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

  root.Pell = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 370 };
})(typeof window !== "undefined" ? window : globalThis);
