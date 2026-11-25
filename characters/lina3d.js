// Lina 3D (8살 울보, 미래의 검성) — three.js 코드 조립판(characters/base3d.js 사용). 2026-11-25 영주 승인(시트 characters/sheets3d/lina3d-sheet.png).
// SVG(characters/lina.js)와 같은 색: 주홍 머리 양갈래 + 코랄 리본, 왼뺨 반창고, 크림 튜닉 + 코랄 띠, 남색 다리, 나무 목검(오른손).
// 순수 모듈: 시계·난수 없음. Lina3D.build() → Base3D.humanoid api (+ joints.sword, swordTip)
(function (root) {
  const C = { hair: 0xE8704F, trim: 0xFF9F80, tunic: 0xFFF3DC, legs: 0x22223B, skin: 0xFFE0C7, cheek: 0xF4A7A0, iris: 0xB5532F, boot: 0x8C5A3C, wood: 0xB07A4A, woodDark: 0x8C5A3C, plaster: 0xF6E2B8 };
  function build() {
    const ref = {};
    return root.Base3D.humanoid({
      size: 0.92, height: 1.62, hipY: 0.42, legX: 0.11, legR: 0.07, shoulderX: 0.25, armLen: 0.3, armR: 0.07, headR: 0.36, eyeX: 0.38, eyeY: 0.02,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: C.hair, sleeve: C.tunic, cuff: C.trim, legs: C.legs, boot: C.boot },
      expressions: ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "cry"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const tunic = mat(C.tunic), trim = mat(C.trim);
        const prof = [[0, -0.16], [0.33, -0.14], [0.34, -0.1], [0.27, 0.12], [0.22, 0.34], [0.17, 0.48], [0, 0.5]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(prof, SEG), tunic));
        const hem = mesh(new T.TorusGeometry(0.33 * S, 0.028 * S, 10, SEG), trim, 0, -0.12 * S, 0); hem.rotation.x = Math.PI / 2; body.add(hem);
        const belt = mesh(new T.TorusGeometry(0.255 * S, 0.034 * S, 10, SEG), trim, 0, 0.17 * S, 0); belt.rotation.x = Math.PI / 2; body.add(belt);
        return 0.5 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc }) {
        const hair = mat(C.hair, { roughness: 0.6 }), rib = mat(C.trim);
        const cap = mesh(new T.SphereGeometry(HR * 1.08, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.6), hair, 0, hc + HR * 0.04, -HR * 0.08); cap.rotation.x = -0.75; head.add(cap);
        const bang = mesh(new T.SphereGeometry(HR * 1.02, 48, 24, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.08, Math.PI * 0.2), hair, 0, hc + HR * 0.05, HR * 0.02); bang.rotation.y = 0; head.add(bang); // 앞머리(이마를 덮는 띠)
        [-1, 1].forEach((s) => {
          const tail = mesh(new T.SphereGeometry(HR * 0.32, 24, 16), hair, s * HR * 1.12, hc - HR * 0.32, -HR * 0.05); tail.scale.set(0.8, 1.3, 0.8); tail.rotation.z = -s * 0.35; head.add(tail);
          const tip = mesh(new T.ConeGeometry(HR * 0.22, HR * 0.4, 16), hair, s * HR * 1.3, hc - HR * 0.78, -HR * 0.05); tip.rotation.z = Math.PI - s * 0.4; head.add(tip);
          [-1, 1].forEach((w) => { const b = mesh(new T.ConeGeometry(HR * 0.12, HR * 0.24, 12), rib, s * HR * 1.0 + w * HR * 0.12, hc - HR * 0.02, HR * 0.08); b.rotation.z = w * Math.PI / 2; head.add(b); });
          head.add(mesh(new T.SphereGeometry(HR * 0.07, 12, 8), rib, s * HR * 1.0, hc - HR * 0.02, HR * 0.12));
        });
        const pl = mesh(new T.BoxGeometry(HR * 0.42, HR * 0.17, HR * 0.06), mat(C.plaster), -HR * 0.52, hc - HR * 0.3, HR * 0.84); pl.rotation.set(0, -0.55, 0.35); head.add(pl); // 왼뺨 반창고
        [-0.06, 0.06].forEach((d) => { const l = mesh(new T.BoxGeometry(HR * 0.02, HR * 0.1, HR * 0.02), mat(0xC9A27E), -HR * 0.52 + d * HR, hc - HR * 0.3, HR * 0.88); l.rotation.set(0, -0.55, 0.35); head.add(l); });
      },
      handExtras({ T, S, mat, mesh, hands }) {
        const sw = new T.Group(); sw.rotation.x = 0.5; hands.R.add(sw);
        const wood = mat(C.wood), dark = mat(C.woodDark);
        sw.add(mesh(new T.BoxGeometry(0.05 * S, 0.62 * S, 0.025 * S), wood, 0, -0.4 * S, 0));
        sw.add(mesh(new T.BoxGeometry(0.17 * S, 0.035 * S, 0.05 * S), dark, 0, -0.08 * S, 0));
        sw.add(mesh(new T.CylinderGeometry(0.022 * S, 0.022 * S, 0.12 * S, 10), dark, 0, 0, 0));
        const tip = new T.Object3D(); tip.position.y = -0.72 * S; sw.add(tip);
        ref.sw = sw; ref.tip = tip;
      },
      joints() { return { sword: ref.sw, swordTip: ref.tip }; },
    });
  }
  root.Lina3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
