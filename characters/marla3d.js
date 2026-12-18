// Marla 3D (연금술 교수, 명랑한 실험광 — 시즌 2 처음엔 용의자, 뒤에 아군) — three.js 코드 조립판(characters/base3d.js 사용). 2026-12-18 영주 승인(시트 characters/sheets3d/marla3d-sheet.png).
// SVG(characters/marla.js, 2026-10-30 승인)와 같은 색: 청록 블라우스 #2A9D8F + 흰 V깃, 주황 앞치마 #F4A261(가슴판·주머니·시험관 2개),
// 짙은 자두색 단발 + 올림머리(노란 연필 꽂힘), 이마에 얹은 구리 고글 #C8733A, 청록 눈, 갈색 바지·부츠, 왼손 보라 물약 플라스크.
// 순수 모듈: 시계·난수 없음. Marla3D.build() → Base3D.humanoid api (+ joints.flask, setFlask(on))
// 표정: neutral · happy(SVG laugh) · surprised · sad(SVG worried) · smug(SVG suspicious) · excited(별 눈)
(function (root) {
  const C = {
    hair: 0x3A2E3F, blouse: 0x2A9D8F, blouseDark: 0x21867A, apron: 0xF4A261, apronDark: 0xD9854A, pants: 0x4A3B33, boot: 0x5A3D2B,
    skin: 0xF6D2B8, cheek: 0xEFA290, iris: 0x2A9D8F, copper: 0xC8733A, glass: 0xBFE8E2, pencil: 0xFFD166, flask: 0xE6F4F1, potion: 0xC77DFF, white: 0xFFFFFF,
  };
  function build() {
    const ref = {};
    const api = root.Base3D.humanoid({
      size: 1.0, height: 2.4, hipY: 0.8, legX: 0.11, legR: 0.075, shoulderX: 0.28, armLen: 0.48, armR: 0.075, headR: 0.34, eyeX: 0.36, eyeY: 0.02, eyeTall: 0.95,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: C.hair, sleeve: C.blouse, cuff: C.blouseDark, legs: C.pants, boot: C.boot },
      expressions: ["neutral", "happy", "surprised", "sad", "smug", "excited"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const blouse = mat(C.blouse), apron = mat(C.apron), aDark = mat(C.apronDark), white = mat(C.white, { roughness: 0.6 });
        body.add(mesh(new T.CylinderGeometry(0.21 * S, 0.22 * S, 0.14 * S, SEG), mat(C.pants), 0, -0.02 * S, 0));
        const prof = [[0, -0.08], [0.24, -0.07], [0.25, 0.05], [0.23, 0.3], [0.23, 0.56], [0, 0.6]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(prof, SEG), blouse));
        // 흰 V깃
        [-1, 1].forEach((s) => { const v = mesh(new T.BoxGeometry(0.035 * S, 0.17 * S, 0.02 * S), white, s * 0.045 * S, 0.53 * S, 0.215 * S); v.rotation.z = s * 0.55; body.add(v); });
        // 앞치마: 허리 아래 앞쪽 치마(부분 회전체) + 가슴판 + 끈
        const ap = [[0.255, 0.26], [0.27, 0.1], [0.3, -0.12], [0.33, -0.42]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(ap, SEG, -1.15, 2.3), mat(C.apron, { side: T.DoubleSide })));
        const bib = mesh(new T.BoxGeometry(0.28 * S, 0.26 * S, 0.03 * S), apron, 0, 0.36 * S, 0.235 * S); body.add(bib);
        const tie = mesh(new T.TorusGeometry(0.245 * S, 0.022 * S, 8, SEG), aDark, 0, 0.25 * S, 0); tie.rotation.x = Math.PI / 2; body.add(tie);
        [-1, 1].forEach((s) => { const st = mesh(new T.BoxGeometry(0.035 * S, 0.2 * S, 0.02 * S), aDark, s * 0.12 * S, 0.53 * S, 0.2 * S); st.rotation.x = -0.35; body.add(st); });
        // 앞 주머니 + 시험관 2개
        body.add(mesh(new T.BoxGeometry(0.18 * S, 0.13 * S, 0.03 * S), aDark, 0, 0.0 * S, 0.3 * S));
        [[-0.035, 0xBFE8E2], [0.035, 0xC77DFF]].forEach(([x, c]) => {
          body.add(mesh(new T.CylinderGeometry(0.018 * S, 0.018 * S, 0.14 * S, 10), mat(c, { roughness: 0.25, transparent: true, opacity: 0.9 }), x * S, 0.09 * S, 0.3 * S));
        });
        return 0.6 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc, parts }) {
        const hair = mat(C.hair, { roughness: 0.65 }), copper = mat(C.copper, { roughness: 0.35, metalness: 0.4 }), glass = mat(C.glass, { roughness: 0.1, emissive: C.glass, emissiveIntensity: 0.15 });
        // 단발: 뒤통수 덮개 + 이마 앞머리 + 양옆 턱까지 내려오는 머리
        const cap = mesh(new T.SphereGeometry(HR * 1.08, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.62), hair, 0, hc + HR * 0.04, -HR * 0.08); cap.rotation.x = -0.6; head.add(cap);
        const bang = mesh(new T.SphereGeometry(HR * 1.03, 48, 24, -Math.PI * 0.45, Math.PI * 0.9, Math.PI * 0.08, Math.PI * 0.17), hair, 0, hc + HR * 0.06, HR * 0.02); head.add(bang);
        [-1, 1].forEach((s) => { const side = mesh(new T.SphereGeometry(HR * 0.42, 24, 16), hair, s * HR * 0.92, hc - HR * 0.25, -HR * 0.12); side.scale.set(0.55, 1.35, 0.95); head.add(side); });
        // 올림머리 + 노란 연필
        const bun = mesh(new T.SphereGeometry(HR * 0.42, 32, 20), hair, 0, hc + HR * 1.12, -HR * 0.22); bun.scale.set(1, 0.85, 1); head.add(bun);
        const pen = new T.Group(); pen.position.set(HR * 0.22, hc + HR * 1.35, -HR * 0.18); pen.rotation.z = -0.6; head.add(pen);
        pen.add(mesh(new T.CylinderGeometry(HR * 0.045, HR * 0.045, HR * 0.5, 6), mat(C.pencil), 0, 0, 0));
        pen.add(mesh(new T.ConeGeometry(HR * 0.045, HR * 0.1, 6), mat(0x3A2E3F), 0, HR * 0.3, 0));
        // 이마에 얹은 구리 고글(띠 + 렌즈 2개)
        const strap = mesh(new T.TorusGeometry(HR * 0.99, HR * 0.065, 10, 48), copper, 0, hc + HR * 0.5, -HR * 0.02); strap.rotation.x = Math.PI / 2 - 0.3; head.add(strap);
        [-1, 1].forEach((s) => {
          const g = new T.Group(); g.position.set(s * HR * 0.34, hc + HR * 0.66, HR * 0.86); g.rotation.x = -0.4; head.add(g);
          g.add(mesh(new T.TorusGeometry(HR * 0.22, HR * 0.07, 12, 28), copper));
          const l = mesh(new T.CircleGeometry(HR * 0.2, 24), glass, 0, 0, HR * 0.01); g.add(l);
          g.add(mesh(new T.SphereGeometry(HR * 0.05, 10, 8), mat(C.white, { emissive: 0xFFFFFF, emissiveIntensity: 0.4 }), -HR * 0.07, HR * 0.07, HR * 0.03));
        });
        // excited: 노란 별 눈 + 올린 눈썹(SVG 와 같은 반짝 눈)
        const star = mat(C.pencil, { emissive: C.pencil, emissiveIntensity: 0.35, roughness: 0.3 }), line = mat(0x22223B, { roughness: 0.4 });
        [-1, 1].forEach((s) => {
          const x = s * 0.36 * HR, y = hc + 0.02 * HR, z = HR * 0.94;
          [0, Math.PI / 2].forEach((r) => { const a = mesh(new T.OctahedronGeometry(HR * 0.14), star, x, y, z); a.scale.set(0.35, 1.25, 0.3); a.rotation.z = r; parts.eyes.excited.add(a); });
          const b = mesh(new T.CylinderGeometry(HR * 0.04, HR * 0.04, HR * 0.28, 8), line, x, y + HR * 0.4, z - HR * 0.02); b.rotation.z = Math.PI / 2 + s * 0.2; parts.eyes.excited.add(b);
        });
      },
      handExtras({ T, S, mat, mesh, hands }) {
        const f = new T.Group(); f.position.set(0, -0.06 * S, 0.06 * S); hands.L.add(f);
        f.add(mesh(new T.SphereGeometry(0.1 * S, 24, 16), mat(C.flask, { roughness: 0.1, transparent: true, opacity: 0.55 }), 0, -0.08 * S, 0));
        const pot = mesh(new T.SphereGeometry(0.085 * S, 24, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mat(C.potion, { emissive: C.potion, emissiveIntensity: 0.35, roughness: 0.3 }), 0, -0.08 * S, 0); f.add(pot);
        f.add(mesh(new T.CylinderGeometry(0.03 * S, 0.035 * S, 0.1 * S, 12), mat(C.flask, { roughness: 0.1, transparent: true, opacity: 0.6 }), 0, 0.04 * S, 0));
        f.add(mesh(new T.CylinderGeometry(0.035 * S, 0.035 * S, 0.03 * S, 12), mat(0x8C5A3C), 0, 0.1 * S, 0)); // 코르크
        ref.flask = f;
      },
      joints() { return { flask: ref.flask }; },
    });
    api.setFlask = (on = true) => { if (ref.flask) ref.flask.visible = on; };
    return api;
  }
  root.Marla3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
