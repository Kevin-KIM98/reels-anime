// Pell 3D (10살 떠돌이 꼬마 악사, 합창곡 작곡자, S1-4 비를 피한 옥수수 마을 아이 — 시즌 4) — three.js 코드 조립판(characters/base3d.js 사용). 2026-12-18 영주 승인(시트 characters/sheets3d/pell3d-sheet.png).
// SVG(characters/pell.js, 2026-11-01 승인)와 같은 색: 곱슬 밤색 머리 #8B5A2B + 주근깨, 덧댄 녹슨 주홍 조끼 #B5523B(겨자 덧댐), 크림 셔츠 #FFF1D6,
// 걷어 올린 바지 #6B5B4A, 등에 노끈으로 묶은 손수 만든 바이올린 #C98B4A, 왼손목 옥수수 껍질 팔찌 #EED9A0, 초록 눈 #5C8F4E.
// 피할 것(SVG 와 같음): 피리 부는 사나이식 알록달록 옷·깃털 모자, 유명한 음악 소년 캐릭터의 모습.
// 순수 모듈: 시계·난수 없음. Pell3D.build() → Base3D.humanoid api (+ setPlay(on): 바이올린을 등에서 왼어깨로 옮기고 오른손에 활, joints.fiddle·bow)
// 연주 자세 예: setPlay(true) + setPose({ armL: -1.25, armLout: 0.55, armR: -1.1, armRout: -0.25, headTilt: 0.12, headRoll: -0.2 })
// 표정: neutral · happy(SVG smile) · surprised · sad · angry · embarrassed · scared · sing(눈 감고 노래)
(function (root) {
  const C = {
    hair: 0x8B5A2B, hairLight: 0xB07A44, vest: 0xB5523B, vestDark: 0x8E3F2D, patch: 0xD9A55B, shirt: 0xFFF1D6, shirtDark: 0xE8D6B3,
    pants: 0x6B5B4A, pantsDark: 0x56483A, shoe: 0x5A3D2B, skin: 0xF7D7BC, cheek: 0xEFA08F, freckle: 0xB9774E, iris: 0x5C8F4E,
    wood: 0xC98B4A, woodDark: 0x9A6532, string: 0xF2E3C2, twine: 0xC8B48A, husk: 0xEED9A0,
  };
  function fiddle(T, mat, mesh, S) {
    const g = new T.Group(), wood = mat(C.wood, { roughness: 0.45 }), dark = mat(C.woodDark, { roughness: 0.5 }), str = mat(C.string, { roughness: 0.4 });
    const lo = mesh(new T.SphereGeometry(0.13 * S, 24, 16), wood, 0, -0.07 * S, 0); lo.scale.set(1, 1.05, 0.32); g.add(lo);
    const up = mesh(new T.SphereGeometry(0.105 * S, 24, 16), wood, 0, 0.12 * S, 0); up.scale.set(1, 1.0, 0.32); g.add(up);
    g.add(mesh(new T.BoxGeometry(0.035 * S, 0.24 * S, 0.03 * S), dark, 0, 0.32 * S, 0.01 * S)); // 목
    const scr = mesh(new T.SphereGeometry(0.03 * S, 12, 8), dark, 0, 0.46 * S, 0.01 * S); g.add(scr);
    g.add(mesh(new T.BoxGeometry(0.06 * S, 0.02 * S, 0.02 * S), dark, 0, 0.0, 0.045 * S)); // 브리지
    [-0.012, 0.004, 0.012, -0.004].slice(0, 3).forEach((x) => g.add(mesh(new T.BoxGeometry(0.004 * S, 0.5 * S, 0.004 * S), str, x * S, 0.17 * S, 0.05 * S)));
    return g;
  }
  function build() {
    const ref = {};
    const api = root.Base3D.humanoid({
      size: 0.93, height: 1.62, hipY: 0.44, legX: 0.1, legR: 0.068, shoulderX: 0.25, armLen: 0.31, armR: 0.068, headR: 0.36, eyeX: 0.37, eyeY: 0.02,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: C.hair, sleeve: C.shirt, cuff: C.shirtDark, legs: C.pants, boot: C.shoe },
      expressions: ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "scared", "sing"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const shirt = mat(C.shirt), vest = mat(C.vest, { side: T.DoubleSide }), vDark = mat(C.vestDark), pants = mat(C.pants), pDark = mat(C.pantsDark);
        body.add(mesh(new T.CylinderGeometry(0.21 * S, 0.22 * S, 0.16 * S, SEG), pants, 0, -0.03 * S, 0)); // 바지 허리
        const prof = [[0, 0.02], [0.24, 0.03], [0.25, 0.12], [0.22, 0.34], [0.17, 0.48], [0, 0.5]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(prof, SEG), shirt));
        // 앞이 열린 녹슨 주홍 조끼 + 겨자색 덧댐
        const vp = [[0.255, 0.02], [0.255, 0.14], [0.235, 0.32], [0.19, 0.47]].map(([r, y]) => new T.Vector2(r * S, y * S));
        const GAP = 0.5; body.add(mesh(new T.LatheGeometry(vp, SEG, GAP, Math.PI * 2 - 2 * GAP), vest));
        const vh = mesh(new T.TorusGeometry(0.255 * S, 0.016 * S, 8, SEG, Math.PI * 2 - 2 * GAP), vDark, 0, 0.02 * S, 0); vh.rotation.set(Math.PI / 2, 0, Math.PI / 2 + GAP); body.add(vh);
        const pt = mesh(new T.BoxGeometry(0.09 * S, 0.08 * S, 0.02 * S), mat(C.patch), -0.16 * S, 0.12 * S, 0.19 * S); pt.rotation.set(0, -0.7, 0.12); body.add(pt);
        [[-0.035, 0.0], [0.035, 0.0], [0, -0.03], [0, 0.03]].forEach(([dx, dy]) => { const st = mesh(new T.BoxGeometry(0.012 * S, 0.003 * S, 0.004 * S), vDark, -0.16 * S + dx * S * 0.7, (0.12 + dy) * S, 0.205 * S); st.rotation.y = -0.7; body.add(st); }); // 바늘땀
        // 셔츠 깃(V)
        [-1, 1].forEach((s) => { const c = mesh(new T.BoxGeometry(0.04 * S, 0.1 * S, 0.02 * S), mat(C.shirtDark), s * 0.05 * S, 0.45 * S, 0.17 * S); c.rotation.z = s * 0.6; body.add(c); });
        // 등의 바이올린(노끈으로 묶음, 목이 화면 왼쪽 위로)
        const back = fiddle(T, mat, mesh, S); back.position.set(0.02 * S, 0.24 * S, -0.27 * S); back.rotation.set(0, Math.PI, 0.45); body.add(back);
        const tw = mat(C.twine, { roughness: 0.9 });
        const t1 = mesh(new T.TorusGeometry(0.27 * S, 0.012 * S, 6, 40), tw, 0, 0.28 * S, 0); t1.rotation.set(Math.PI / 2, 0, 0); t1.rotation.y = 0.55; body.add(t1); // 가슴을 가로지르는 노끈
        ref.back = back; ref.twine = t1;
        // 연주용 바이올린(왼어깨, 기본 숨김)
        const play = fiddle(T, mat, mesh, S); play.position.set(0.13 * S, 0.46 * S, 0.22 * S); play.rotation.set(-1.25, 0, -1.05); play.visible = false; body.add(play); ref.play = play;
        return 0.5 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc, parts }) {
        const hair = mat(C.hair, { roughness: 0.7 }), hl = mat(C.hairLight, { roughness: 0.7 }), fr = mat(C.freckle, { roughness: 0.9 }), line = mat(0x22223B, { roughness: 0.4 });
        // 곱슬머리: 덮개 + 동글동글 덩어리(고정 배치)
        const cap = mesh(new T.SphereGeometry(HR * 1.06, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.6), hair, 0, hc + HR * 0.05, -HR * 0.06); cap.rotation.x = -0.55; head.add(cap);
        const CURLS = [[0, 1.02, 0.28], [-0.42, 0.92, 0.22], [0.42, 0.92, 0.22], [-0.78, 0.62, 0.1], [0.78, 0.62, 0.1], [-0.25, 0.98, -0.25], [0.25, 0.98, -0.25], [-0.9, 0.2, -0.05], [0.9, 0.2, -0.05], [0, 0.85, -0.6], [-0.6, 0.55, -0.6], [0.6, 0.55, -0.6], [-0.55, 0.82, 0.5], [0.55, 0.82, 0.5], [0, 0.78, 0.68], [-0.85, -0.15, -0.25], [0.85, -0.15, -0.25]];
        CURLS.forEach(([x, y, z], i) => head.add(mesh(new T.SphereGeometry(HR * (i % 3 ? 0.28 : 0.32), 16, 12), i % 4 === 1 ? hl : hair, x * HR, hc + y * HR, z * HR)));
        // 주근깨(양 볼 셋씩)
        [-1, 1].forEach((s) => [[0.5, -0.32], [0.62, -0.24], [0.6, -0.4]].forEach(([x, y]) => { const d = mesh(new T.SphereGeometry(HR * 0.03, 8, 6), fr, s * x * HR, hc + y * HR, HR * 0.83); d.scale.z = 0.4; head.add(d); }));
        // scared: 작은 동그란 눈 + 걱정 눈썹 + 식은땀 / sing: 눈 감은 호(아래로 휜 웃는 눈)
        const iris = mat(C.iris, { roughness: 0.3 }), white = mat(0xFFFFFF, { roughness: 0.3, emissive: 0xFFFFFF, emissiveIntensity: 0.25 });
        [-1, 1].forEach((s) => { const x = s * 0.37 * HR, y = hc + 0.02 * HR, z = HR * 0.92;
          const w = mesh(new T.SphereGeometry(HR * 0.17, 20, 14), white, x, y, z); w.scale.set(1, 1, 0.3); parts.eyes.scared.add(w);
          const ir = mesh(new T.SphereGeometry(HR * 0.07, 14, 10), line, x, y, z + HR * 0.05); ir.scale.z = 0.4; parts.eyes.scared.add(ir);
          const b = mesh(new T.CylinderGeometry(HR * 0.04, HR * 0.04, HR * 0.28, 8), hair, x, y + HR * 0.34, z - HR * 0.02); b.rotation.z = Math.PI / 2 + s * 0.4; parts.eyes.scared.add(b);
          const a = mesh(new T.TorusGeometry(HR * 0.14, HR * 0.04, 8, 20, Math.PI), line, x, y - HR * 0.05, z + HR * 0.02); parts.eyes.sing.add(a);
          const b2 = mesh(new T.CylinderGeometry(HR * 0.04, HR * 0.04, HR * 0.26, 8), hair, x, y + HR * 0.33, z - HR * 0.02); b2.rotation.z = Math.PI / 2 + s * 0.12; parts.eyes.sing.add(b2); });
        const sweat = mesh(new T.SphereGeometry(HR * 0.07, 12, 8), mat(0x8FD3FF, { roughness: 0.2, emissive: 0x8FD3FF, emissiveIntensity: 0.3 }), HR * 0.78, hc + HR * 0.35, HR * 0.62); sweat.scale.set(0.7, 1.2, 0.5); parts.eyes.scared.add(sweat);
      },
      handExtras({ T, S, mat, mesh, hands }) {
        // 왼손목 옥수수 껍질 팔찌
        const hb = mesh(new T.TorusGeometry(0.075 * S, 0.022 * S, 8, 20), mat(C.husk, { roughness: 0.9 }), 0, 0.05 * S, 0); hb.rotation.x = Math.PI / 2; hands.L.add(hb);
        // 활(오른손, 기본 숨김)
        const bow = new T.Group(); bow.rotation.set(0, 0, Math.PI / 2 - 0.2); hands.R.add(bow);
        bow.add(mesh(new T.CylinderGeometry(0.008 * S, 0.01 * S, 0.62 * S, 8), mat(C.woodDark), 0, 0.27 * S, 0));
        bow.add(mesh(new T.BoxGeometry(0.004 * S, 0.58 * S, 0.012 * S), mat(C.string), 0.02 * S, 0.27 * S, 0));
        bow.visible = false; ref.bow = bow;
      },
      joints() { return { fiddle: ref.play, bow: ref.bow }; },
    });
    api.setPlay = (on = true) => { ref.play.visible = on; ref.bow.visible = on; ref.back.visible = !on; ref.twine.visible = !on; };
    return api;
  }
  root.Pell3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
