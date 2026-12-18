// Bramble 3D (왕립 마법학교 교장, 다정한 할머니 정원사 — 시즌 3, 정체는 재의 합창단장 26화) — three.js 코드 조립판(characters/base3d.js 사용). 2026-12-18 영주 승인(시트 characters/sheets3d/bramble3d-sheet.png).
// SVG(characters/bramble.js, 2026-11-01 승인)와 같은 색: 은발 둥근 쪽머리 #D9D4CC + 초록 나뭇잎 핀, 이끼색 뜨개 숄 #6A8D4E(술 + 금 나뭇잎 브로치 = 시즌 3 '나뭇잎 도장' 단서),
// 자두색 긴 원피스 #7A3E65, 초록 눈 #5E8C4A, 눈가 주름. 둥근 체형.
// 손 소품(setProp): "can" 구리 물뿌리개 #B87333(오른손) · "tea" 찻잔+받침(오른손) · "bell" 검은 종(오른손) · "mask" 합창단 흰 가면(왼손, 26화) · null 빈손(기본)
// 피할 것(SVG 와 같음): 긴 흰 수염·뾰족 모자·반달 안경·엄격한 마녀 교수.
// 순수 모듈: 시계·난수 없음. Bramble3D.build() → Base3D.humanoid api (+ setProp(name), joints.props)
// 표정: neutral(눈 감은 온화한 미소, SVG 와 같음) · happy(laugh) · surprised · sad · angry · embarrassed(flustered) · wink(sly)
(function (root) {
  const C = {
    hair: 0xD9D4CC, hairShade: 0xB9B2A8, dress: 0x7A3E65, dressDark: 0x5F2F4F, shawl: 0x6A8D4E, shawlDark: 0x557340, leaf: 0x3E7D3A, gold: 0xE0B354,
    stocking: 0xCFC6BE, shoe: 0x4A2E3F, skin: 0xF4D6C4, cheek: 0xEE9F98, wrinkle: 0xC99A88, iris: 0x5E8C4A,
    copper: 0xB87333, copperDark: 0x8E5626, cup: 0xFFF8EA, tea: 0x9C6B3A, mask: 0xF4F1EA, bell: 0x1E1A26,
  };
  function build() {
    const ref = { props: {} };
    const api = root.Base3D.humanoid({
      size: 1.0, height: 2.35, hipY: 0.7, legX: 0.11, legR: 0.075, shoulderX: 0.31, armLen: 0.46, armR: 0.085, headR: 0.36, eyeX: 0.35, eyeY: 0.02, eyeTall: 0.9,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: C.hairShade, sleeve: C.dress, cuff: C.dressDark, legs: C.stocking, boot: C.shoe },
      expressions: ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "wink"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const dress = mat(C.dress), dark = mat(C.dressDark), shawl = mat(C.shawl, { side: T.DoubleSide, roughness: 0.95 }), sDark = mat(C.shawlDark, { roughness: 0.95 });
        // 둥근 몸 + 발목 위까지 오는 원피스
        const prof = [[0, -0.6], [0.37, -0.58], [0.4, -0.3], [0.41, 0.0], [0.38, 0.25], [0.3, 0.48], [0.18, 0.58], [0, 0.6]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(prof, SEG), dress));
        const hem = mesh(new T.TorusGeometry(0.37 * S, 0.022 * S, 8, SEG), dark, 0, -0.57 * S, 0); hem.rotation.x = Math.PI / 2; body.add(hem);
        body.add(mesh(new T.BoxGeometry(0.16 * S, 0.12 * S, 0.03 * S), dark, -0.2 * S, -0.18 * S, 0.37 * S)); // 앞주머니
        // 이끼색 숄: 어깨를 덮는 낮은 원뿔 + 앞으로 늘어진 삼각 + 술
        const cape = mesh(new T.LatheGeometry([[0.17, 0.63], [0.3, 0.56], [0.42, 0.4], [0.47, 0.2]].map(([r, y]) => new T.Vector2(r * S, y * S)), SEG), shawl); body.add(cape); // 어깨를 덮는 숄
        const tsh = new T.Shape(); tsh.moveTo(-0.36 * S, 0.28 * S); tsh.lineTo(0.36 * S, 0.28 * S); tsh.lineTo(0, -0.32 * S); tsh.closePath();
        const tri = mesh(new T.ExtrudeGeometry(tsh, { depth: 0.02 * S, bevelEnabled: false }), shawl, 0, 0, 0.395 * S); tri.rotation.x = -0.12; body.add(tri); // 앞으로 늘어진 삼각(납작한 판)
        for (let i = 0; i < 11; i++) { const u = i / 10 - 0.5, y = -0.33 + Math.abs(u) * 1.15, x = u * 0.7; const f = mesh(new T.CylinderGeometry(0.009 * S, 0.009 * S, 0.07 * S, 5), sDark, x * S, (y - 0.04) * S, (0.44 - Math.abs(u) * 0.05) * S); body.add(f); } // 술
        // V 무늬(뜨개 느낌) 몇 줄
        [[0, 0.12], [-0.1, 0.2], [0.1, 0.2], [0, 0.0], [-0.18, 0.3], [0.18, 0.3]].forEach(([x, y]) => [-1, 1].forEach((s) => { const v = mesh(new T.BoxGeometry(0.035 * S, 0.008 * S, 0.008 * S), sDark, (x + s * 0.013) * S, y * S, 0.43 * S); v.rotation.z = s * 0.6; body.add(v); }));
        // 금 나뭇잎 브로치
        const br = mesh(new T.SphereGeometry(0.05 * S, 16, 10), mat(C.gold, { roughness: 0.3, metalness: 0.5 }), 0, 0.36 * S, 0.43 * S); br.scale.set(1.3, 0.75, 0.35); br.rotation.z = 0.5; body.add(br);
        return 0.6 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc, parts }) {
        const hair = mat(C.hair, { roughness: 0.8 }), shade = mat(C.hairShade, { roughness: 0.8 }), line = mat(0x22223B, { roughness: 0.4 }), wr = mat(C.wrinkle, { roughness: 0.9 });
        // 곱슬 은발: 덮개 + 이마 둘레 동글동글 + 옆 볼륨 + 둥근 쪽머리
        const cap = mesh(new T.SphereGeometry(HR * 1.07, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, hc + HR * 0.05, -HR * 0.05); cap.rotation.x = -0.55; head.add(cap);
        for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; const c = mesh(new T.SphereGeometry(HR * 0.2, 16, 12), hair, Math.sin(a) * HR * 0.95, hc + HR * (0.62 - 0.12 * Math.abs(a)), Math.cos(a) * HR * 0.62); head.add(c); }
        [-1, 1].forEach((s) => { for (let j = 0; j < 3; j++) { const c = mesh(new T.SphereGeometry(HR * 0.27, 16, 12), j % 2 ? shade : hair, s * HR * (1.0 - j * 0.02), hc + HR * (0.2 - j * 0.32), -HR * (0.05 + j * 0.06)); head.add(c); } });
        const bun = mesh(new T.SphereGeometry(HR * 0.42, 28, 20), hair, 0, hc + HR * 1.12, -HR * 0.18); bun.scale.set(1, 0.9, 1); head.add(bun);
        const bunLine = mesh(new T.TorusGeometry(HR * 0.3, HR * 0.025, 6, 24, Math.PI), shade, 0, hc + HR * 1.18, HR * 0.17); bunLine.rotation.x = -0.4; head.add(bunLine);
        // 초록 나뭇잎 핀
        const lf = mesh(new T.SphereGeometry(HR * 0.17, 16, 10), mat(C.leaf, { roughness: 0.6 }), HR * 0.34, hc + HR * 1.32, -HR * 0.05); lf.scale.set(1.5, 0.5, 0.3); lf.rotation.z = 0.6; head.add(lf);
        // 눈가 주름(양쪽 두 줄)
        [-1, 1].forEach((s) => [0.05, -0.08].forEach((dy, k) => { const w = mesh(new T.CylinderGeometry(HR * 0.012, HR * 0.012, HR * 0.13, 5), wr, s * HR * 0.62, hc + HR * (0.04 + dy), HR * 0.79); w.rotation.set(0, s * 0.6, Math.PI / 2 + s * (k ? -0.35 : 0.25)); head.add(w); }));
        // neutral = 눈 감은 온화한 미소(SVG 기본 얼굴): 기본 타원 눈을 지우고 위로 휜 호 + 부드러운 눈썹
        parts.eyes.neutral.clear();
        [-1, 1].forEach((s) => { const x = s * 0.35 * HR, y = hc + 0.02 * HR, z = HR * 0.92;
          const a = mesh(new T.TorusGeometry(HR * 0.14, HR * 0.04, 8, 20, Math.PI), line, x, y - HR * 0.05, z + HR * 0.02); parts.eyes.neutral.add(a);
          const b = mesh(new T.CylinderGeometry(HR * 0.035, HR * 0.035, HR * 0.26, 8), shade, x, y + HR * 0.3, z - HR * 0.02); b.rotation.z = Math.PI / 2 + s * 0.12; parts.eyes.neutral.add(b); });
      },
      handExtras({ T, S, mat, mesh, hands }) {
        const P = ref.props, hR = new T.Group(), hL = new T.Group(); hands.R.add(hR); hands.L.add(hL); ref.hR = hR; ref.hL = hL; // 팔을 들어도 소품이 똑바로 서게 setPose 가 반대로 돌린다
        const cop = mat(C.copper, { roughness: 0.35, metalness: 0.55 }), copD = mat(C.copperDark, { roughness: 0.4, metalness: 0.5 });
        // 물뿌리개(오른손이 손잡이를 쥠)
        const can = new T.Group(); can.position.set(0.04 * S, -0.22 * S, 0); hR.add(can);
        can.add(mesh(new T.CylinderGeometry(0.13 * S, 0.15 * S, 0.24 * S, 24), cop, 0, -0.04 * S, 0));
        const hd = mesh(new T.TorusGeometry(0.1 * S, 0.018 * S, 8, 20, Math.PI), copD, 0, 0.12 * S, 0); hd.rotation.y = Math.PI / 2; can.add(hd);
        const sp = mesh(new T.CylinderGeometry(0.018 * S, 0.03 * S, 0.34 * S, 10), cop, 0.22 * S, 0.02 * S, 0); sp.rotation.z = -1.0; can.add(sp); // 바깥(+x)으로 뻗은 주둥이
        const rose = mesh(new T.CylinderGeometry(0.055 * S, 0.03 * S, 0.04 * S, 14), copD, 0.36 * S, 0.11 * S, 0); rose.rotation.z = -1.0; can.add(rose);
        P.can = can;
        // 찻잔 + 받침
        const tea = new T.Group(); tea.position.set(0, 0.02 * S, 0.05 * S); hR.add(tea);
        const cupM = mat(C.cup, { roughness: 0.3 });
        tea.add(mesh(new T.CylinderGeometry(0.11 * S, 0.11 * S, 0.012 * S, 20), cupM, 0, -0.05 * S, 0));
        tea.add(mesh(new T.CylinderGeometry(0.06 * S, 0.04 * S, 0.07 * S, 18), cupM, 0, 0.0, 0));
        tea.add(mesh(new T.CylinderGeometry(0.055 * S, 0.055 * S, 0.005 * S, 18), mat(C.tea, { roughness: 0.2 }), 0, 0.031 * S, 0));
        P.tea = tea;
        // 검은 종
        const bell = new T.Group(); bell.position.set(0, -0.08 * S, 0.02 * S); hR.add(bell);
        const bm = mat(C.bell, { roughness: 0.35, metalness: 0.4 });
        bell.add(mesh(new T.CylinderGeometry(0.015 * S, 0.015 * S, 0.12 * S, 8), mat(C.copperDark), 0, 0.02 * S, 0));
        bell.add(mesh(new T.ConeGeometry(0.11 * S, 0.17 * S, 24, 1, true), bm, 0, -0.1 * S, 0));
        bell.add(mesh(new T.SphereGeometry(0.03 * S, 10, 8), bm, 0, -0.2 * S, 0));
        P.bell = bell;
        // 합창단 흰 가면(왼손, 앞면이 앞을 봄)
        const mk = new T.Group(); mk.position.set(0, 0.04 * S, 0.1 * S); hL.add(mk); mk.scale.setScalar(1.25);
        const mm = mesh(new T.SphereGeometry(0.13 * S, 24, 16, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.12, Math.PI * 0.74), mat(C.mask, { roughness: 0.35, side: T.DoubleSide }), 0, 0, -0.04 * S); mm.scale.set(0.95, 1.2, 0.7); mk.add(mm);
        [-1, 1].forEach((s) => { const e = mesh(new T.CylinderGeometry(0.012 * S, 0.012 * S, 0.05 * S, 6), mat(0x14121A), s * 0.045 * S, 0.02 * S, 0.055 * S); e.rotation.z = Math.PI / 2 + s * 0.12; mk.add(e); });
        P.mask = mk;
      },
      joints() { return { props: ref.props }; },
    });
    const sp0 = api.setPose; api.setPose = (p = {}) => { sp0(p); if (ref.hR) { ref.hR.rotation.set(-(p.armR || 0), 0, -(p.armRout === undefined ? 0.08 : p.armRout)); ref.hL.rotation.set(-(p.armL || 0), 0, (p.armLout === undefined ? 0.08 : p.armLout)); } };
    api.setProp = (name = null) => { Object.keys(ref.props).forEach((k) => (ref.props[k].visible = k === name)); };
    api.setProp(null);
    return api;
  }
  root.Bramble3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
