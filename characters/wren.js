// Wren (9살 편지 배달 아이, 세 번째 회귀자, 전생에서 Adam의 마지막 제자) — 시즌 3. 작업지시서 6장.
// Adam과 같은 좌표·관절·opts 규칙(arm 각도 +가 몸 바깥쪽). Wren.svg(opts)는 opts만으로 결정되는 순수 함수(시계·난수 없음).
// 좌표: 원점 = 두 발 사이 바닥, 위쪽이 -y. 키(발~머리 꼭대기) 약 360.
// 상징: 짧은 남색 단발 + 귀에 꽂은 연필, 겨자색 목도리, 짙은 청록 코트, 몸보다 큰 가죽 가방(편지), 손끝 잉크 얼룩.
// 피할 것: 빗자루·빨간 리본·검은 원피스·검은 고양이(배달하는 마녀 소녀 이미지).
(function (root) {
  const C = {
    hair: "#34406E", hairLight: "#56649A", coat: "#2F5D62", coatDark: "#244A4E", scarf: "#E0A526", scarfDark: "#B8841A",
    bag: "#8A5A3B", bagDark: "#6B4329", strap: "#5E3A22", buckle: "#E3C9A8", paper: "#FFF8EA", seal: "#C8423B",
    legs: "#2B2D3A", boot: "#5A3D2B", line: "#22223B", skin: "#FBE3CF", cheek: "#F2A49A", mouth: "#6B2A3A", tongue: "#E8828A",
    white: "#FFFFFF", ink: "#2B3A67", inkGlow: "#8FB4FF", pencil: "#FFD166", pencilTip: "#3A3A3A", eye: "#C98A2B", eyeLight: "#F2C46B", tear: "#8FD3FF",
  };
  const SW = 5; // v2: 안쪽 선 가늘게(바깥은 OUTLINE 필터)
  const PIVOT = {
    neck: [0, -180], shoulderL: [-40, -166], shoulderR: [40, -166],
    hipL: [-18, -72], hipR: [18, -72],
  };
  const EXPRESSIONS = ["neutral", "smile", "surprised", "sad", "angry", "embarrassed", "determined", "cry"];
  const POSES = ["stand", "walk", "wave", "look", "jump", "enter", "exit", "run", "letter", "write", "catch"];

  const TAU = Math.PI * 2;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (v) => 1 - (1 - v) * (1 - v);
  const st = (fill, extra = "") => `fill="${fill}" stroke="${C.line}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  // 동작. 배달로 단련된 아이라 기본 자세가 곧고, 걸음이 빠르다.
  // lean: 상체(몸·팔·머리·가방)를 엉덩이 기준으로 앞으로 숙인다(+ 가 진행 방향 = 오른쪽).
  function pose(name, p) {
    const s = Math.sin(TAU * p);
    const q = { dx: 0, dy: s * 2, sx: 1, sy: 1, armL: 8, armR: 8, liftL: 0, liftR: 0, head: 0, eyeX: 0, lean: 0, letter: 0, write: 0, ink: 0 };
    if (name === "walk" || name === "enter" || name === "exit") {
      const w = Math.sin(TAU * (name === "walk" ? p : p * 3));
      q.dy = -Math.abs(w) * 6;
      q.liftL = Math.max(0, w) * 14;
      q.liftR = Math.max(0, -w) * 14;
      q.armL = 10 + w * 14;
      q.armR = 10 - w * 14;
      q.head = w * 2;
      if (name === "enter") q.dx = -420 * (1 - easeOut(p));
      if (name === "exit") q.dx = 420 * p * p;
    } else if (name === "run") { // 새벽 배달길 달리기: 상체 앞으로, 팔 크게, 발 높이
      const w = Math.sin(TAU * 2 * p);
      q.dy = -Math.abs(w) * 16;
      q.liftL = Math.max(0, w) * 30;
      q.liftR = Math.max(0, -w) * 30;
      q.armL = 22 + w * 34;
      q.armR = 22 - w * 34;
      q.lean = 10;
      q.head = -4;
    } else if (name === "wave") {
      q.armR = 116 + Math.sin(TAU * 2 * p) * 16;
      q.head = 4;
    } else if (name === "look") {
      q.head = s * 8;
      q.eyeX = s * 9;
    } else if (name === "jump") {
      if (p < 0.2) {
        const k = Math.sin(Math.PI * (p / 0.2) * 0.5);
        q.sy = 1 - 0.12 * k; q.armL = q.armR = 8 + 20 * k;
      } else if (p < 0.8) {
        const u = (p - 0.2) / 0.6;
        q.dy = -140 * 4 * u * (1 - u); q.armL = q.armR = 125; q.liftL = q.liftR = 10;
      } else {
        const k = Math.sin(Math.PI * ((p - 0.8) / 0.2));
        q.sy = 1 - 0.1 * k; q.armL = q.armR = 30;
      }
      q.sx = 1 + (1 - q.sy) * 0.5;
    } else if (name === "letter") { // 두 손으로 편지를 내민다(3화 "To Adam")
      const k = easeOut(clamp01(p / 0.35));
      q.armL = q.armR = 8 - 40 * k;
      q.letter = k;
      q.head = 3 * k;
      q.dy = 0;
    } else if (name === "write") { // 잉크 마법: 오른손 펜으로 허공에 글씨, 빛나는 잉크 획이 p에 따라 그려진다
      const k = easeOut(clamp01(p / 0.25));
      q.armR = 8 + 92 * k;
      q.armL = 16;
      q.write = 1;
      q.ink = clamp01((p - 0.2) / 0.7);
      q.head = -3 * k;
      q.eyeX = 6 * k;
      q.dy = 0;
    } else if (name === "catch") { // 떨어지는 간판을 두 손으로 받는다(4화)
      const k = easeOut(clamp01(p / 0.3));
      q.armL = q.armR = 8 + 124 * k;
      q.head = -8 * k;
      q.sy = 1 - 0.06 * Math.sin(Math.PI * clamp01((p - 0.3) / 0.3));
      q.sx = 1 + (1 - q.sy) * 0.5;
      q.dy = 0;
    } else if (name !== "stand") {
      throw new Error("unknown pose: " + name);
    }
    return q;
  }

  function leg(hx, lift) { return "<!--L-->" + legBase(hx, lift) + "<!--/L-->"; } // 다리는 얇은 외곽선(svg 래퍼)
  function legBase(hx, lift) {
    return `<g transform="translate(0 ${-lift})">` +
      `<rect x="${hx - 10}" y="-76" width="20" height="66" rx="8" ${st(C.legs)}/>` +
      `<path d="M${hx - 13} -34 L${hx + 13} -34 L${hx + 13} -14 L${hx - 13} -14 Z" ${st(C.boot)}/>` + // 짧은 배달 부츠 목
      `<ellipse cx="${hx + (hx < 0 ? -5 : 5)}" cy="-10" rx="21" ry="12" ${st(C.boot)}/></g>`;
  }

  // 연필(손 기준 0,66 근처). write 자세에선 펜촉이 바깥(+y) 방향
  const pen = `<g transform="translate(0 70)"><rect x="-5" y="0" width="10" height="40" rx="3" ${st(C.ink, 'stroke-width="4"')}/>` +
    `<path d="M-5 40 L0 54 L5 40 Z" fill="${C.buckle}" stroke="${C.line}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="0" cy="53" r="3" fill="${C.inkGlow}"/></g>`;

  function arm(side, angle, opt = {}) {
    const [x, y] = side < 0 ? PIVOT.shoulderL : PIVOT.shoulderR;
    const rot = side < 0 ? angle : -angle;
    return `<g transform="rotate(${rot} ${x} ${y}) translate(${x} ${y})">` + (opt.pen ? pen : "") +
      `<path d="M-13 -6 L13 -6 L16 50 Q0 56 -16 50 Z" ${st(C.coat)}/>` +
      `<rect x="-17" y="42" width="34" height="12" rx="5" ${st(C.coatDark, 'stroke-width="4.5"')}/>` + // 소매 단
      `<ellipse cx="${-side * 10.2}" cy="60.6" rx="5.5" ry="7.2" ${st(C.skin)}/><circle cx="0" cy="66" r="12" ${st(C.skin)}/>` +
      `<path d="M-6 74 Q-2 79 3 76" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/></g>`; // 손끝 잉크 얼룩
  }

  const COAT = "M-38 -182 L38 -182 L64 -66 Q0 -54 -64 -66 Z";
  function body() {
    return `<path d="${COAT}" ${st(C.coat)}/>` +
      `<path d="M0 -168 L0 -64" stroke="${C.coatDark}" stroke-width="5" stroke-linecap="round"/>` + // 앞섶
      [-140, -112, -84].map((by) => `<circle cx="-11" cy="${by}" r="5.5" ${st(C.buckle, 'stroke-width="3.5"')}/>`).join("") +
      `<path d="M-60 -76 Q0 -66 60 -76" fill="none" stroke="${C.coatDark}" stroke-width="6" stroke-linecap="round"/>` + // 밑단
      `<path d="M-22 -118 Q-28 -96 -34 -78 M24 -150 Q30 -120 36 -96" fill="none" stroke="${C.coatDark}" stroke-width="3.5" stroke-linecap="round"/>`; // 옷 주름(v2)
  }
  // 가방끈(왼어깨→오른엉덩이) + 오른쪽 엉덩이의 큰 가죽 가방, 편지 두 장이 삐죽
  function satchel() {
    return `<path d="M-34 -178 L50 -96" stroke="${C.line}" stroke-width="17" stroke-linecap="round"/><path d="M-34 -178 L50 -96" stroke="${C.strap}" stroke-width="9" stroke-linecap="round"/>` +
      `<g transform="rotate(-8 64 -84)">` +
      `<rect x="34" y="-128" width="30" height="40" rx="3" transform="rotate(-14 49 -108)" ${st(C.paper, 'stroke-width="4"')}/>` +
      `<rect x="56" y="-124" width="30" height="40" rx="3" transform="rotate(10 71 -104)" ${st(C.paper, 'stroke-width="4"')}/><circle cx="72" cy="-112" r="5" fill="${C.seal}"/>` +
      `<rect x="26" y="-112" width="80" height="62" rx="12" ${st(C.bag)}/>` +
      `<path d="M26 -100 Q66 -78 106 -100 L106 -110 Q106 -112 104 -112 L28 -112 Q26 -112 26 -110 Z" ${st(C.bagDark, 'stroke-width="4.5"')}/>` + // 덮개
      `<rect x="58" y="-92" width="16" height="13" rx="3" ${st(C.buckle, 'stroke-width="3.5"')}/>` +
      `<path d="M34 -60 L98 -60" stroke="${C.bagDark}" stroke-width="3" stroke-dasharray="6 6"/></g>`; // 박음질
  }
  // 겨자색 목도리: 목 둘레 + 왼쪽으로 늘어진 끝(술 장식)
  function scarf() {
    return `<path d="M-46 -190 Q0 -166 46 -190 L44 -170 Q0 -148 -44 -170 Z" ${st(C.scarf)}/>` +
      `<path d="M-30 -172 L-40 -116 L-18 -114 L-14 -166 Z" ${st(C.scarf)}/>` +
      `<path d="M-38 -128 L-18 -126" stroke="${C.scarfDark}" stroke-width="4"/>` +
      `<path d="M-38 -114 v10 M-31 -114 v10 M-24 -114 v10" stroke="${C.scarfDark}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-24 -178 Q0 -166 24 -178" fill="none" stroke="${C.scarfDark}" stroke-width="4" stroke-linecap="round"/>`;
  }

  // 편지(몸 앞, 두 손 사이): 봉투 + 붉은 밀랍 봉인
  function letterSvg(k) {
    if (!k) return "";
    return `<g transform="translate(0 ${-112 + (1 - k) * 30}) rotate(-4)" opacity="${clamp01(k * 1.5)}">` +
      `<rect x="-40" y="-26" width="80" height="54" rx="4" ${st(C.paper)}/>` +
      `<path d="M-40 -24 L0 6 L40 -24" fill="none" stroke="${C.line}" stroke-width="4" stroke-linejoin="round"/>` +
      `<circle cx="0" cy="6" r="9" fill="${C.seal}" stroke="${C.line}" stroke-width="3.5"/></g>`;
  }

  // 잉크 획: 펜 끝(오른팔 92° → 손 ≈ (106,-176)) 바깥 위로 고리 모양 글씨, p 따라 dash 로 그려짐
  const INK_LEN = 560;
  function inkSvg(t) {
    if (!t) return "";
    const d = "M112 -186 C150 -230 196 -236 204 -204 C210 -178 176 -170 170 -196 C164 -226 212 -262 240 -240 C262 -222 246 -196 228 -206 C214 -214 230 -250 262 -262";
    const off = (INK_LEN * (1 - t)).toFixed(1);
    return `<path d="${d}" fill="none" stroke="${C.inkGlow}" stroke-width="20" stroke-linecap="round" opacity="0.35" stroke-dasharray="${INK_LEN}" stroke-dashoffset="${off}"/>` +
      `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${INK_LEN}" stroke-dashoffset="${off}"/>`;
  }

  function pair(svgR, x, y) {
    return `<g transform="translate(${x} ${y})">${svgR}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${svgR}</g>`;
  }
  // 호박색 눈, 반짝임 둘(살짝 가늘고 또렷함 — 고집 센 아이)
  const eye = (ry = 13) =>
    `<ellipse cx="0" cy="0" rx="10" ry="${ry}" fill="${C.line}"/><ellipse cx="0" cy="${(ry * 0.32).toFixed(1)}" rx="7.4" ry="${(ry * 0.52).toFixed(1)}" fill="${C.eye}"/><ellipse cx="0" cy="${(ry * 0.5).toFixed(1)}" rx="4" ry="${(ry * 0.2).toFixed(1)}" fill="${C.eyeLight}"/><circle cx="3.5" cy="-5" r="4" fill="${C.white}"/><circle cx="-3" cy="4.5" r="2" fill="${C.white}"/>`;
  const lid = (ry = 13) => eye(ry) + `<path d="M-13 ${-ry + 2} Q0 ${-ry - 4} 13 ${-ry + 4}" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/>`;
  const brow = (d) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="7" stroke-linecap="round"/>`;
  const tearPath = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 q-7 12 0 16 q7 -4 0 -16 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="3"/>`;

  const FACES = {
    neutral: { eye: lid(), brow: "M-12 -1 L12 -3", browY: -290, mouth: "flat" },
    smile: { eye: `<path d="M-13 4 Q0 -10 13 4" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`, brow: "M-12 -2 Q0 -8 12 -4", browY: -292, mouth: "grin" },
    surprised: { eye: `<circle r="16" fill="${C.white}" stroke="${C.line}" stroke-width="5"/><circle r="6.5" fill="${C.line}"/>`, brow: "M-12 -4 Q0 -12 12 -6", browY: -302, mouth: "o" },
    sad: { eye: eye(11), brow: "M-12 -9 L12 2", browY: -288, mouth: "frown", tears: 1 },
    angry: { eye: `<path d="M-12 2 L12 -6 L10 10 Q0 15 -10 10 Z" fill="${C.line}"/><circle cx="2" cy="4" r="3.2" fill="${C.eye}"/>`, brow: "M-14 4 L12 -10", browY: -284, mouth: "teeth" },
    embarrassed: { eye: `<path d="M10 -10 L-8 0 L10 10" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, brow: "M-12 -4 Q-4 -10 4 -4 T12 -6", browY: -294, mouth: "wavy", sweat: true, blush: 0.95 },
    determined: { eye: lid(11), brow: "M-13 2 L12 -8", browY: -288, mouth: "smirk" },
    cry: { eye: `<path d="M-13 2 Q0 -10 13 2" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`, brow: "M-12 -10 L12 2", browY: -286, mouth: "wail", tears: 2, blush: 0.9 },
  };

  function mouthSvg(kind) {
    const y = -214;
    switch (kind) {
      case 0: return `<path d="M-9 ${y} L9 ${y}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case 1: return `<ellipse cx="0" cy="${y}" rx="10" ry="6" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case 2: return `<ellipse cx="0" cy="${y + 2}" rx="13" ry="12" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 8}" rx="7" ry="4" fill="${C.tongue}"/>`;
      case "flat": return `<path d="M-10 ${y} Q0 ${y + 3} 10 ${y}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "grin": return `<path d="M-19 ${y - 7} Q0 ${y + 18} 19 ${y - 7} Z" ${st(C.mouth, 'stroke-width="5"')}/><path d="M-8 ${y + 5} Q0 ${y} 8 ${y + 5} Q0 ${y + 9} -8 ${y + 5}" fill="${C.tongue}"/>`;
      case "o": return `<ellipse cx="0" cy="${y}" rx="9" ry="12" ${st(C.mouth, 'stroke-width="5"')}/>`;
      case "frown": return `<path d="M-12 ${y + 4} Q0 ${y - 7} 12 ${y + 4}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "teeth": return `<rect x="-15" y="${y - 7}" width="30" height="14" rx="5" ${st(C.white, 'stroke-width="5"')}/><path d="M-15 ${y} H15" stroke="${C.line}" stroke-width="3"/>`;
      case "wavy": return `<path d="M-16 ${y} q4 -6 8 0 t8 0 t8 0 t8 0" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "smirk": return `<path d="M-12 ${y + 2} Q2 ${y + 6} 14 ${y - 6}" fill="none" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
      case "wail": return `<path d="M-20 ${y + 10} Q-16 ${y - 16} 0 ${y - 16} Q16 ${y - 16} 20 ${y + 10} Q0 ${y + 4} -20 ${y + 10} Z" ${st(C.mouth, 'stroke-width="5"')}/><ellipse cx="0" cy="${y + 4}" rx="9" ry="4" fill="${C.tongue}"/>`;
    }
    throw new Error("unknown mouth: " + kind);
  }

  // 짧은 남색 단발(턱선, 끝이 바깥으로 살짝 뻗침) + 옆으로 넘긴 앞머리 + 오른쪽 귀에 연필
  // 연필: 오른쪽 귀 뒤에 꽂혀 머리 위로 비스듬히 삐죽(얼굴 앞을 지나지 않게 뒷머리보다 먼저 그린다)
  const PENCIL = `<g transform="translate(70 -296) rotate(-50)"><rect x="-6" y="-7" width="54" height="14" rx="3" ${st(C.pencil, 'stroke-width="4"')}/>` +
    `<path d="M48 -7 L62 0 L48 7 Z" fill="${C.buckle}" stroke="${C.line}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="60" cy="0" r="2.6" fill="${C.pencilTip}"/></g>`;
  function hairBack() {
    return PENCIL + `<path d="M-98 -258 C-106 -372 106 -372 98 -258 L100 -206 Q108 -196 96 -192 L62 -200 L-62 -200 L-96 -192 Q-108 -196 -100 -206 Z" ${st(C.hair)}/>`;
  }
  function hairFront() {
    return `<path d="M-88 -266 C-92 -352 88 -352 88 -266 Q80 -300 50 -306 Q34 -284 10 -290 Q-20 -300 -36 -284 Q-60 -296 -72 -276 Q-82 -272 -88 -266 Z" ${st(C.hair)}/>` +
      `<path d="M-30 -326 Q4 -340 40 -330" fill="none" stroke="${C.hairLight}" stroke-width="7" stroke-linecap="round"/>`;
  }

  function head(expr, mouth, eyeX) {
    const f = FACES[expr];
    if (!f) throw new Error("unknown expression: " + expr);
    const blush = f.blush || 0.55;
    let tears = "";
    if (f.tears === 1) tears = tearPath(-40, -238);
    if (f.tears === 2) tears = `<path d="M-40 -246 q-6 40 -2 70 M40 -246 q6 40 2 70" fill="none" stroke="${C.tear}" stroke-width="10" stroke-linecap="round"/>` + tearPath(-58, -208, 1.2) + tearPath(58, -204, 1.2);
    return (
      hairBack() +
      `<circle cx="-84" cy="-250" r="13" ${st(C.skin)}/><circle cx="84" cy="-250" r="13" ${st(C.skin)}/>` +
      `<circle cx="0" cy="-256" r="82" ${st(C.skin)}/>` +
      hairFront() +
      `<ellipse cx="50" cy="-224" rx="15" ry="8.5" fill="${C.cheek}" opacity="${blush}"/><ellipse cx="-50" cy="-224" rx="15" ry="8.5" fill="${C.cheek}" opacity="${blush}"/>` +
      // 왼뺨 잉크 자국(작은 점 셋)
      `<circle cx="-56" cy="-206" r="3.2" fill="${C.ink}"/><circle cx="-47" cy="-200" r="2.4" fill="${C.ink}"/><circle cx="-62" cy="-198" r="1.8" fill="${C.ink}"/>` +
      `<g transform="translate(${eyeX} 0)">` +
      pair(f.eye, 31, -252) + pair(brow(f.brow), 31, f.browY) +
      mouthSvg(mouth === null || mouth === undefined ? f.mouth : mouth) + `</g>` +
      tears +
      (f.sweat ? `<path d="M76 -304 q-11 18 0 24 q11 -6 0 -24 Z" fill="${C.tear}" stroke="${C.line}" stroke-width="4"/>` : "")
    );
  }

  // opts: expression, pose, p(0~1), mouth(null|0|1|2 립싱크), pen(오른손 펜; write는 자동), bag(가방, 기본 true), x, y, scale, flip, shade
  // 셀 셰이딩 한 단계(기본 켜짐): 코트 오른쪽·목 아래 그림자, 얼굴 오른쪽 아래 초승달. clipPath id 는 wr 접두로 다른 캐릭터와 겹치지 않게.
  const shadeOverlay = (q, nx, ny) => `<clipPath id="wrB"><path d="${COAT}"/></clipPath><g clip-path="url(#wrB)"><path d="M13 -182 L38 -182 L64 -66 L13 -66 Z" fill="#000" opacity="0.2"/><path d="M-38 -182 L38 -182 L42 -166 Q0 -154 -42 -166 Z" fill="#000" opacity="0.14"/></g>` +
    `<g transform="rotate(${q.head} ${nx} ${ny})"><clipPath id="wrF"><circle cx="0" cy="-256" r="82"/></clipPath><path d="M-82 -256 a82 82 0 1 0 164 0 a82 82 0 1 0 -164 0 Z M-95.4 -271.2 a82 82 0 1 0 164 0 a82 82 0 1 0 -164 0 Z" fill-rule="evenodd" fill="#000" opacity="0.17" clip-path="url(#wrF)"/></g>`;
  function svgRaw(opts = {}) {
    const o = Object.assign({ expression: "neutral", pose: "stand", p: 0, mouth: null, pen: false, bag: true, x: 0, y: 0, scale: 1, flip: false, shade: true }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const [nx, ny] = PIVOT.neck;
    const sx = o.scale * (o.flip ? -1 : 1);
    const upper = body() + (o.bag ? satchel() : "") + scarf() +
      arm(-1, q.armL) + arm(1, q.armR, { pen: o.pen || q.write === 1 }) + letterSvg(q.letter) +
      `<g transform="rotate(${q.head} ${nx} ${ny})">${head(o.expression, o.mouth, q.eyeX)}</g>` +
      (o.shade ? shadeOverlay(q, nx, ny) : "");
    return `<g transform="translate(${o.x + q.dx * o.scale} ${o.y + q.dy * o.scale}) scale(${sx} ${o.scale}) scale(${q.sx} ${q.sy})">` +
      leg(PIVOT.hipL[0], q.liftL) + leg(PIVOT.hipR[0], q.liftR) +
      `<g transform="rotate(${q.lean} 0 -72)">${upper}</g>` + "<!--L-->" + inkSvg(q.ink) + "<!--/L-->" + `</g>`;
  }

  function shadow(opts = {}) {
    const o = Object.assign({ pose: "stand", p: 0, x: 0, y: 0, scale: 1 }, opts);
    const q = pose(o.pose, clamp01(o.p));
    const k = 1 - Math.min(1, -Math.min(0, q.dy) / 200);
    return `<ellipse cx="${o.x + q.dx * o.scale}" cy="${o.y}" rx="${86 * k * o.scale}" ry="${14 * k * o.scale}" fill="#000" opacity="${0.18 * k}"/>`;
  }

  // 굵기가 다른 외곽선(v2): 안쪽 선은 SW 5, 바깥 실루엣은 필터로 더 굵게. 다리(·잉크 획)는 <!--L--> 로 감싸 얇게.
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

  root.Wren = { svg, shadow, pose, COLORS: C, PIVOT, EXPRESSIONS, POSES, HEIGHT: 360 };
})(typeof window !== "undefined" ? window : globalThis);
