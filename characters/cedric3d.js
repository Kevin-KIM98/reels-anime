// Cedric 3D (9살 귀족 천재, 라이벌 → 동료) — three.js 코드 조립판(characters/base3d.js 사용). 2026-11-25 영주 승인(시트 characters/sheets3d/cedric3d-sheet.png).
// SVG(characters/cedric.js)와 같은 색: 금발 곱슬, 초록 조끼 + 흰 셔츠, 초록 망토, 남색 바지, 갈색 장화, 짙은 지팡이(금빛 끝).
// 순수 모듈: 시계·난수 없음. Cedric3D.build() → Base3D.humanoid api (+ joints.wandTip, cape)
(function (root) {
  const C = { hair: 0xF2C94C, hairLight: 0xFFE38A, cape: 0x2F6B4F, vest: 0x3E8A65, shirt: 0xFFF8EA, pants: 0x22223B, boot: 0x6B4A3A, skin: 0xFFE0C7, cheek: 0xF4A7A0, iris: 0x3E8A65, wand: 0x3A2A20, gold: 0xFFD166 };
  function build() {
    const ref = {};
    return root.Base3D.humanoid({
      size: 1.0, height: 1.92, hipY: 0.5, legX: 0.11, legR: 0.075, shoulderX: 0.26, armLen: 0.34, armR: 0.072, headR: 0.36, eyeX: 0.37, eyeY: 0.02,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: 0xC9A23A, sleeve: C.shirt, cuff: C.vest, legs: C.pants, boot: C.boot },
      expressions: ["neutral", "smug", "surprised", "sad", "angry", "embarrassed"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const vest = mat(C.vest), shirt = mat(C.shirt), gold = mat(C.gold, { roughness: 0.4, metalness: 0.2 }), cape = mat(C.cape, { side: T.DoubleSide });
        body.add(mesh(new T.CylinderGeometry(0.2 * S, 0.22 * S, 0.12 * S, SEG), mat(C.pants), 0, -0.02 * S, 0));
        const prof = [[0, -0.06], [0.23, -0.05], [0.24, 0.05], [0.22, 0.3], [0.19, 0.5], [0, 0.52]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(prof, SEG), vest));
        body.add(mesh(new T.BoxGeometry(0.1 * S, 0.5 * S, 0.04 * S), shirt, 0, 0.24 * S, 0.215 * S)); // 셔츠 앞섶
        [0.12, 0.24, 0.36].forEach((y) => body.add(mesh(new T.SphereGeometry(0.022 * S, 10, 8), gold, 0.075 * S, y * S, 0.23 * S)));
        const collar = mesh(new T.TorusGeometry(0.15 * S, 0.035 * S, 10, SEG), shirt, 0, 0.5 * S, 0.02 * S); collar.rotation.x = Math.PI / 2; body.add(collar);
        const cp = mesh(new T.CylinderGeometry(0.27 * S, 0.42 * S, 0.78 * S, SEG, 1, true, Math.PI * 0.55, Math.PI * 0.9), cape, 0, 0.12 * S, -0.02 * S); body.add(cp); // 망토(뒤쪽 반원)
        ref.cape = cp;
        return 0.52 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc }) {
        const hair = mat(C.hair, { roughness: 0.55 }), lite = mat(C.hairLight, { roughness: 0.5 });
        const cap = mesh(new T.SphereGeometry(HR * 1.05, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.58), hair, 0, hc + HR * 0.05, -HR * 0.06); cap.rotation.x = -0.7; head.add(cap);
        for (let i = 0; i < 14; i++) { // 곱슬 덩어리(둘레를 따라)
          const a = -Math.PI * 0.62 + i * (Math.PI * 1.24 / 13) + Math.PI, r = HR * 1.0, y = hc + HR * (0.25 + 0.35 * Math.cos(i * 1.7) * 0.3);
          const cu = mesh(new T.SphereGeometry(HR * 0.27, 18, 12), i % 3 ? hair : lite, Math.sin(a) * r, y, Math.cos(a) * r * 0.95); head.add(cu);
        }
        for (let i = 0; i < 5; i++) { const a = -0.7 + i * 0.35, cu = mesh(new T.SphereGeometry(HR * 0.24, 18, 12), i % 2 ? lite : hair, Math.sin(a) * HR * 0.72, hc + HR * 0.78 - Math.abs(a) * HR * 0.12, Math.cos(a) * HR * 0.62); head.add(cu); } // 앞머리 곱슬
        const curl = mesh(new T.TorusGeometry(HR * 0.12, HR * 0.045, 10, 20, Math.PI * 1.5), hair, 0, hc + HR * 1.18, HR * 0.1); curl.rotation.y = Math.PI / 2; head.add(curl); // 정수리 곱슬 한 가닥
      },
      handExtras({ T, S, mat, mesh, hands }) {
        const w = new T.Group(); w.rotation.x = 0.55; hands.R.add(w);
        w.add(mesh(new T.CylinderGeometry(0.016 * S, 0.022 * S, 0.5 * S, 10), mat(C.wand, { roughness: 0.5 }), 0, -0.2 * S, 0));
        w.add(mesh(new T.SphereGeometry(0.035 * S, 12, 8), mat(C.gold, { emissive: C.gold, emissiveIntensity: 0.3 }), 0, -0.46 * S, 0));
        ref.tip = new T.Object3D(); ref.tip.position.y = -0.48 * S; w.add(ref.tip);
      },
      joints() { return { wandTip: ref.tip, cape: ref.cape }; },
      onPose(p) { ref.cape.rotation.x = Math.max(0, -(p.lean || 0)) * 0.5 + (p.capeFlow || 0); },
    });
  }
  root.Cedric3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
