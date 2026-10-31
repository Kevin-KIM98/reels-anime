// Bramble — 왕립 마법학교 교장. 다정한 할머니 정원사, 정체는 재의 합창단장(시즌 3 26화 공개). 작업지시서 6장.
// Adam과 같은 opts 규칙(arm 각도 +가 몸 바깥쪽). Bramble.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 어른이라 내부 1.08배, 같은 scale에서 키 약 555(쪽머리 끝까지).
// 상징: 은발 둥근 쪽머리 + 나뭇잎 핀, 이끼색 뜨개 숄 + 나뭇잎 브로치(= 시즌 3 '나뭇잎 도장' 단서), 자두색 원피스, 구리 물뿌리개.
// 피할 것: 긴 흰 수염·뾰족 모자·반달 안경·엄격한 마녀 교수(흔한 '마법학교 교장' 이미지).
(function (root) {
  const C = {
    hair: "#D9D4CC", hairShade: "#B9B2A8", dress: "#7A3E65", dressDark: "#5F2F4F", shawl: "#6A8D4E", shawlDark: "#557340",
    leaf: "#3E7D3A", leafLight: "#7DBB5A", gold: "#E0B354", stocking: "#CFC6BE", shoe: "#4A2E3F",
    line: "#22223B", skin: "#F4D6C4", cheek: "#EE9F98", wrinkle: "#C99A88", mouth: "#6B2A3A", white: "#FFFFFF", eye: "#5E8C4A",
    copper: "#B87333", copperDark: "#8E5626", water: "#8FD3FF", cup: "#FFF8EA", tea: "#9C6B3A", mask: "#F4F1EA", bell: "#1E1A26", tear: "#8FD3FF",
  };
  const SW = 5; // v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const K = 1.08;
  const PIVOT = {
    neck: [0, -306], shoulderL: [-54, -286], shoulderR: [54, -286],
    hipL: [-26, -60], hipR: [26, -60],
  };
  const EXPRESSIONS = ["neutral", "laugh", "surprised", "sad", "angry", "flustered", "sly"];
  const POSES = ["stand", "walk", "wave", "look", "enter", "exit", "water", "tea", "mask", "bell", "clasp"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 느긋한 할머니라 움직임이 작고 부드럽다. prop: 0 없음 · "can" · "cup" · "mask" · "bell"
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 1.5, armL: 12, armR: 12, liftL: 0, liftR: 0, head: 2, eyeX: 0, propL: 0, propR: 0, tilt: 0, water: 0, swing: 0, ring: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 3;
      q.liftL = Math.max(0, w) * 8;
      q.liftR = Math.max(0, -w) * 8;
      q.armL = 12 + w * 8;
      q.armR = 12 - w * 8;
      q.head = 2 + w * 1.5;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "wave") { // 손바닥만 살랑살랑
      q.armL = 112 + Math.sin(TAU * 2 * p) * 12;
      q.head = -3;
    } else if (name === "look") {
      q.head = 2 + s * 6;
      q.eyeX = s * 7;
    } else if (name === "water") { // 물뿌리개를 기울여 화분에 물 주기
      const k = easeOut(clamp01(p / 0.3));
      q.armR = 12 + 38 * k;
      q.propR = "can";
      q.tilt = 40 * k;
      q.water = clamp01((p - 0.25) / 0.1) * p;
      q.head = 5;
      q.eyeX = 5;
    } else if (name === "tea") { // 찻잔을 내민다(2화·23화 다과회)
      const k = easeOut(clamp01(p / 0.35));
      q.armR = 12 + 40 * k;
      q.propR = "cup";
      q.head = 4 * k;
    } else if (name === "mask") { // 흰 가면을 옆구리에서 가슴 높이로 들어 올린다(26화 정체 공개)
      const k = easeOut(clamp01(p / 0.5));
      q.armL = 10 + 36 * k;
      q.propL = "mask";
      q.head = -2 * k;
      q.dy = 0;
    } else if (name === "bell") { // 검은 종을 높이 들고 흔든다(21·27화)
      const k = easeOut(clamp01(p / 0.3));
      q.armR = 12 + 128 * k;
      q.propR = "bell";
      q.swing = k * Math.sin(TAU * 3 * p) * 22;
      q.ring = k;
      q.head = -4 * k;
      q.dy = 0;
    } else if (name === "clasp") { // 두 손을 가슴 앞에 모으고 고개 갸웃(다정한 교장 기본 자세)
      q.armL = q.armR = -20;
      q.head = -6 + Math.sin(TAU * p) * 2;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 11}" y="-62" width="22" height="50" rx="8" ${st(C.stocking)}/>` +
      `<ellipse cx="${hx + (hx < 0 ? -6 : 6)}" cy="-12" rx="24" ry="13" ${st(C.shoe)}/></g>`;
  }

  // ── 손에 드는 소품: 손잡이가 원점, 화면 기준으로 똑바로(팔 회전을 되돌림) ──
  function canSvg(tilt, water) {
    let drops = "";
    if (water) {
      for (let i = 0; i < 6; i++) {
        const u = (water * 4 + i / 6) % 1;
        drops += `<path transform="translate(${(i % 3 - 1) * 9} ${u * 150})" d="M0 0 q-5 9 0 12 q5 -3 0 -12 Z" fill="${C.water}" stroke="${C.line}" stroke-width="2.5" opacity="${(1 - u).toFixed(2)}"/>`;
      }
      const a = tilt * Math.PI / 180, rx = 86 * Math.cos(a) - 14 * Math.sin(a), ry = 86 * Math.sin(a) + 14 * Math.cos(a); // 기울어진 물뿌리개 꼭지 아래
      drops = `<g transform="translate(${rx.toFixed(1)} ${ry.toFixed(1)})">${drops}</g>`;
    }
    return `<g transform="scale(1.3)"><g transform="rotate(${tilt})">` +
      `<path d="M30 34 L80 4 L86 14 L32 50 Z" ${st(C.copper, 'stroke-width="4.5"')}/><ellipse cx="86" cy="9" rx="7" ry="11" transform="rotate(-30 86 9)" ${st(C.copperDark, 'stroke-width="4"')}/>` +
      `<path d="M-24 18 Q-2 -16 22 18" fill="none" stroke="${C.line}" stroke-width="13" stroke-linecap="round"/><path d="M-24 18 Q-2 -16 22 18" fill="none" stroke="${C.copper}" stroke-width="6" stroke-linecap="round"/>` +
      `<rect x="-36" y="14" width="68" height="58" rx="12" ${st(C.copper)}/><path d="M-30 30 H26" stroke="${C.copperDark}" stroke-width="4"/>` +
      `<path d="M-14 46 q8 -10 16 0 q-8 10 -16 0 Z" fill="${C.leaf}" stroke="${C.line}" stroke-width="3"/></g>` + drops + `</g>`; // 물뿌리개에도 나뭇잎 표식
  }
  function cupSvg() {
    return `<path d="M-8 -30 q-6 -10 0 -18 q6 -8 0 -16 M8 -28 q-6 -10 0 -18" fill="none" stroke="${C.white}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>` +
      `<ellipse cx="0" cy="12" rx="34" ry="7" ${st(C.cup, 'stroke-width="4"')}/>` +
      `<path d="M-22 -22 L22 -22 Q20 8 0 10 Q-20 8 -22 -22 Z" ${st(C.cup, 'stroke-width="4"')}/>` +
      `<ellipse cx="0" cy="-22" rx="22" ry="5" fill="${C.tea}" stroke="${C.line}" stroke-width="3.5"/>` +
      `<path d="M22 -16 q14 0 12 10 q-2 8 -14 6" fill="none" stroke="${C.line}" stroke-width="4"/>` +
      `<path d="M-10 -6 q5 -6 10 0 q-5 6 -10 0 Z" fill="${C.leaf}"/>`;
  }
  function maskSvg() { // 재의 합창단 가면: 흰 타원, 가는 눈구멍만, 입 없음(무표정)
    return `<g transform="translate(0 30)"><ellipse cx="0" cy="0" rx="32" ry="42" ${st(C.mask)}/>` +
      `<path d="M-20 -8 Q-12 -14 -4 -8 M4 -8 Q12 -14 20 -8" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-14 22 Q0 26 14 22" fill="none" stroke="#CFC9BD" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  function bellSvg(swing, ring) {
    const waves = ring ? `<g opacity="${(0.85 * ring).toFixed(2)}" fill="none" stroke="${C.bell}" stroke-width="5" stroke-linecap="round">` +
      `<path d="M-46 22 Q-58 42 -46 62 M-62 14 Q-80 42 -62 70 M46 22 Q58 42 46 62 M62 14 Q80 42 62 70"/></g>` : "";
    return waves + `<g transform="rotate(${swing} 0 0)">` +
      `<rect x="-6" y="-6" width="12" height="18" rx="4" ${st(C.bell, 'stroke-width="4"')}/>` +
      `<path d="M-26 64 Q-28 14 0 12 Q28 14 26 64 L34 74 L-34 74 Z" ${st(C.bell)}/>` +
      `<path d="M-14 30 Q-12 22 -4 20" fill="none" stroke="#4A4458" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="0" cy="80" r="8" ${st(C.bell, 'stroke-width="4"')}/></g>`;
  }
  function propSvg(kind, q) {
    if (kind === "can") return canSvg(q.tilt, q.water);
    if (kind === "cup") return cupSvg();
    if (kind === "mask") return maskSvg();
    if (kind === "bell") return bellSvg(q.swing, q.ring);
    return "";
  }

  function arm(side, angle, prop) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    const held = prop ? `<g transform="translate(0 104) rotate(${-rot})">${prop}</g>` : "";
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` +
      `<path d="M-17 -8 L17 -8 L19 72 Q0 80 -19 72 Z" ${st(C.dress)}/>` +
      `<path d="M-19 64 Q0 72 19 64 L19 74 Q0 82 -19 74 Z" ${st(C.dressDark, 'stroke-width="4.5"')}/>` + // 소맷부리
      `<path d="M-10 78 L10 78 L9 94 L-9 94 Z" ${st(C.skin)}/>` +
      `<ellipse cx="${-side * 12.6}" cy="98" rx="6.6" ry="8.6" ${st(C.skin)}/><circle cx="0" cy="104" r="15" ${st(C.skin)}/>` + held + `</g>`;
  }

  const DRESS = "M-54 -308 L54 -308 Q100 -210 94 -50 Q0 -34 -94 -50 Q-100 -210 -54 -308 Z";
  function body() {
    return `<path d="${DRESS}" ${st(C.dress)}/>` +
      `<path d="M-92 -66 Q0 -50 92 -66" fill="none" stroke="${C.dressDark}" stroke-width="9" stroke-linecap="round"/>` + // 밑단 단
      // 왼쪽 주머니 + 삐져나온 허브 한 줄기
      `<path d="M-68 -150 q8 -26 -2 -46 M-68 -150 q-14 -18 -10 -40" fill="none" stroke="${C.leaf}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-72 -194 q-10 -6 -6 -16 q10 4 6 16 Z M-66 -188 q8 -8 16 -4 q-6 10 -16 4 Z" fill="${C.leafLight}" stroke="${C.line}" stroke-width="3"/>` +
      `<rect x="-88" y="-160" width="44" height="40" rx="8" ${st(C.dressDark, 'stroke-width="4.5"')}/>` +
      `<path d="M-30 -200 Q-38 -150 -46 -100 M34 -210 Q42 -160 52 -104" fill="none" stroke="${C.dressDark}" stroke-width="3.5" stroke-linecap="round"/>`; // 옷 주름(v2)
  }
  // 뜨개 숄: 어깨를 덮고 앞에서 역삼각형으로 늘어짐 + 술 + 나뭇잎 브로치
  function shawl() {
    const knit = [];
    for (let r = 0; r < 4; r++) for (let c = -2; c <= 2; c++) {
      const x = c * 22 + (r % 2 ? 11 : 0), y = -290 + r * 18;
      if (Math.abs(x) < 60 - r * 12) knit.push(`M${x - 5} ${y} l5 6 l5 -6`);
    }
    return `<path d="M-64 -312 Q0 -296 64 -312 L76 -262 Q36 -232 0 -196 Q-36 -232 -76 -262 Z" ${st(C.shawl)}/>` +
      `<path d="${knit.join(" ")}" fill="none" stroke="${C.shawlDark}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M-70 -258 v12 M-56 -248 v12 M-42 -238 v12 M-28 -226 v12 M-14 -212 v12 M0 -198 v12 M14 -212 v12 M28 -226 v12 M42 -238 v12 M56 -248 v12 M70 -258 v12" stroke="${C.shawlDark}" stroke-width="4" stroke-linecap="round"/>` +
      // 나뭇잎 브로치(금 테두리)
      `<g transform="translate(0 -292) rotate(-30)"><path d="M-17 0 Q0 -16 17 0 Q0 16 -17 0 Z" fill="${C.leaf}" stroke="${C.gold}" stroke-width="4"/>` +
      `<path d="M-12 0 H12 M-4 0 l5 -5 M4 0 l5 -5 M-4 0 l5 5 M4 0 l5 5" stroke="${C.leafLight}" stroke-width="2" stroke-linecap="round"/></g>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  const dot = (ry = 10) => `<ellipse rx="8" ry="${ry}" fill="${C.line}"/><ellipse cy="${(ry * 0.32).toFixed(1)}" rx="5.8" ry="${(ry * 0.5).toFixed(1)}" fill="${C.eye}"/><circle cx="3" cy="-3.5" r="3" fill="${C.white}"/>`;
  const arc = (d, w = 6) => `<path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w}" stroke-linecap="round"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hairShade}" stroke-width="7" stroke-linecap="round"/>`;
  const closed = arc("M-11 1 Q0 -8 11 1");

  const FACES = {
    neutral: { eye: closed, brow: "M-11 0 Q0 -5 11 0", browY: -412, mouth: "smile" },
    laugh: { eye: arc("M-11 3 Q0 -9 11 3", 7), brow: "M-11 -2 Q0 -8 11 -2", browY: -414, mouth: "laugh", blush: 0.85 },
    surprised: { eye: `<circle r="11" fill="${C.white}" stroke="${C.line}" stroke-width="4"/><circle r="4.5" fill="${C.line}"/>`, brow: "M-11 -4 Q0 -12 11 -6", browY: -420, mouth: "o" },
    sad: { eye: dot(8) + arc("M-11 -8 Q0 -12 11 -6", 4), brow: "M-11 -8 L11 2", browY: -410, mouth: "frown" },
    angry: { eye: `<path d="M-10 -1 L10 -4 L9 6 Q0 10 -9 6 Z" fill="${C.line}"/>`, brow: "M-12 4 L11 -6", browY: -406, mouth: "flat" },
    flustered: { eye: arc("M-10 -6 L8 0 L-10 6", 5), brow: "M-11 -4 Q-4 -10 4 -4 T11 -6", browY: -416, mouth: "wavy", sweat: true, blush: 0.95 },
    sly: { eye: dot(10), eyeR: closed, brow: "M-11 2 L11 -6", browY: -410, mouth: "smirk", glint: true },
  };

  function mouthSvg(kind) {
    const y = -346;
    switch (kind) {
      case 0: return `<path d="M-9 ${y} L9 ${y}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="10" ry="6" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="13" ry="12" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "smile": return `<path d="M-14 ${y - 3} Q0 ${y + 9} 14 ${y - 3}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "laugh": return `<path d="M-18 ${y - 6} Q0 ${y + 18} 18 ${y - 6} Z" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="9" ry="11" ${st(C.mouth, 'stroke-width="4"')}/>`;
      case "frown": return `<path d="M-12 ${y + 4} Q0 ${y - 6} 12 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "flat": return `<path d="M-12 ${y + 2} L12 ${y + 2}" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "wavy": return `<path d="M-16 ${y} q4 -6 8 0 t8 0 t8 0 t8 0" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
      case "smirk": return `<path d="M-14 ${y + 2} Q4 ${y + 6} 16 ${y - 8}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  function head(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.6;
    let s = "";
    // 귀밑까지 오는 은발 뒷머리 + 둥근 쪽머리 + 나뭇잎 핀
    s += `<path d="M-90 -388 C-100 -476 100 -476 90 -388 Q108 -372 96 -352 Q104 -330 82 -326 Q70 -318 60 -332 L-60 -332 Q-70 -318 -82 -326 Q-104 -330 -96 -352 Q-108 -372 -90 -388 Z" ${st(C.hair)}/>`;
    s += pair(`<path d="M0 0 q10 4 8 16" fill="none" stroke="${C.hairShade}" stroke-width="4" stroke-linecap="round"/>`, 88, -366);
    s += `<circle cx="0" cy="-482" r="38" ${st(C.hair)}/><path d="M-22 -492 Q0 -506 22 -492 M-26 -474 Q0 -462 26 -474" fill="none" stroke="${C.hairShade}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<g transform="translate(34 -498) rotate(-40)"><path d="M-20 0 Q0 -14 20 0 Q0 14 -20 0 Z" ${st(C.leaf, 'stroke-width="4"')}/><path d="M-14 0 H14" stroke="${C.leafLight}" stroke-width="2.5" stroke-linecap="round"/></g>`;
    s += `<circle cx="0" cy="-386" r="78" ${st(C.skin)}/>`;
    // 가운데 가르마 물결 앞머리
    s += `<path d="M-84 -394 Q-82 -464 0 -468 Q82 -464 84 -394 Q70 -430 32 -428 Q12 -446 0 -432 Q-12 -446 -32 -428 Q-70 -430 -84 -394 Z" ${st(C.hair)}/>`;
    s += `<path d="M-60 -438 Q-40 -452 -18 -446 M18 -446 Q40 -452 60 -438" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
    s += `<ellipse cx="48" cy="-358" rx="15" ry="9" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-48" cy="-358" rx="15" ry="9" fill="${C.cheek}" opacity="${blush}"/>`;
    // 웃음 주름(눈꼬리 두 줄, 팔자 짧게)
    s += pair(`<path d="M0 -6 l9 -4 M0 2 l9 3" fill="none" stroke="${C.wrinkle}" stroke-width="3" stroke-linecap="round"/>`, 46, -386);
    s += pair(`<path d="M0 0 q-4 10 2 18" fill="none" stroke="${C.wrinkle}" stroke-width="3" stroke-linecap="round"/>`, 26, -366);
    const eyes = f.eyeR
      ? `<g transform="translate(-28 -386)">${f.eye}</g><g transform="translate(28 -386) scale(-1 1)">${f.eyeR}</g>`
      : pair(f.eye, 28, -386);
    s += `<g transform="translate(${eyeX} 0)">` + eyes + pair(brow(f.brow), 28, f.browY) + mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>`;
    if (f.glint) s += `<path transform="translate(${-28 + eyeX + 12} -398)" d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>`;
    if (f.sweat) s += `<path d="M72 -424 q-10 16 0 22 q10 -6 0 -22 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>`;
    return s;
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), prop(오른손 "can"|"cup"|"bell", 왼손은 mask 자세에서만), x, y, scale, flip, shade
  // 셀 셰이딩 한 단계(기본 켜짐): 원피스 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath id 는 br 접두.
  const shadeOverlay = (q, nx, ny) => `<clipPath id="brB"><path d="${DRESS}"/></clipPath><g clip-path="url(#brB)"><path d="M22 -308 L60 -308 L100 -50 L22 -50 Z" fill="#000" opacity="0.2"/><path d="M-54 -308 L54 -308 L60 -292 Q0 -280 -60 -292 Z" fill="#000" opacity="0.14"/></g>` +
    `<g transform="rotate(${q.head} ${nx} ${ny})"><clipPath id="brF"><circle cx="0" cy="-386" r="78"/></clipPath><path d="M-78 -386 a78 78 0 1 0 156 0 a78 78 0 1 0 -156 0 Z M-90.7 -400.5 a78 78 0 1 0 156 0 a78 78 0 1 0 -156 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#brF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, prop: null, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sc = o.scale * K;
    const pr = q.propR || o.prop || 0;
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sc * (o.flip ? -1 : 1)} ${sc})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      body() +
      arm(-1, q.armL, propSvg(q.propL, q)) + arm(1, q.armR, propSvg(pr, q)) +
      shawl() +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny) : "") + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${110 * k * o.scale * K}" ry="${16 * k * o.scale * K}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  // 굵기가 다른 외곽선(v2): 안쪽 선은 SW 5, 바깥 실루엣은 필터로 더 굵게. 다리는 <!--L--> 로 감싸 얇게.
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

  root.Bramble = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 555, SCALE: K };
})(typeof window !== "undefined" ? window : globalThis);
