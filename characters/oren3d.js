// Oren 3D (새벽 산책 노인, 전생의 스승) — three.js 코드 조립판(characters/base3d.js 사용). 2026-11-25 영주 승인(시트 characters/sheets3d/oren3d-sheet.png).
// SVG(characters/oren.js)와 같은 색: 대머리 + 흰 옆머리, 흰 역삼각형 턱수염·콧수염, 둥근 코, 회청색 목도리, 갈색 조끼 + 크림 셔츠, 회청 바지, 나무 지팡이(오른손).
// 순수 모듈: 시계·난수 없음. Oren3D.build() → Base3D.humanoid api (+ joints.cane, caneTip)
(function (root) {
  const C = { scarf: 0x6B7FA6, scarfDark: 0x55688F, shirt: 0xF3EAD8, vest: 0x8C6A50, pants: 0x4A5878, boot: 0x5A3D2B, skin: 0xF6D2B8, hair: 0xF5F5F2, cheek: 0xE8A598, iris: 0x5E7FB8, cane: 0x8C5A3C };
  function build() {
    const ref = {};
    return root.Base3D.humanoid({
      size: 1.0, height: 2.45, hipY: 0.82, legX: 0.12, legR: 0.085, shoulderX: 0.3, armLen: 0.5, armR: 0.08, headR: 0.34, eyeX: 0.34, eyeY: 0.06, eyeTall: 0.8,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: C.hair, sleeve: C.shirt, cuff: C.shirt, legs: C.pants, boot: C.boot },
      cuff: false,
      expressions: ["neutral", "happy", "surprised", "sad", "stern", "wink"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const vest = mat(C.vest), shirt = mat(C.shirt), scarf = mat(C.scarf), dark = mat(C.scarfDark);
        body.add(mesh(new T.CylinderGeometry(0.24 * S, 0.25 * S, 0.14 * S, SEG), mat(C.pants), 0, -0.02 * S, 0));
        const prof = [[0, -0.08], [0.27, -0.07], [0.28, 0.05], [0.27, 0.3], [0.24, 0.58], [0, 0.62]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(prof, SEG), vest));
        body.add(mesh(new T.BoxGeometry(0.13 * S, 0.6 * S, 0.05 * S), shirt, 0, 0.28 * S, 0.255 * S)); // 셔츠 앞섶
        [0.1, 0.22, 0.34].forEach((y) => body.add(mesh(new T.SphereGeometry(0.02 * S, 10, 8), mat(0x22223B), -0.1 * S, y * S, 0.27 * S)));
        const sc = mesh(new T.TorusGeometry(0.17 * S, 0.06 * S, 12, SEG), scarf, 0, 0.6 * S, 0.01 * S); sc.rotation.x = Math.PI / 2; body.add(sc);
        const tail = mesh(new T.BoxGeometry(0.1 * S, 0.42 * S, 0.04 * S), dark, 0.11 * S, 0.38 * S, 0.27 * S); tail.rotation.z = 0.08; body.add(tail); // 목도리 꼬리
        return 0.62 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc, parts }) {
        const hair = mat(C.hair, { roughness: 0.7 });
        [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) { const t = mesh(new T.ConeGeometry(HR * 0.16, HR * 0.4, 12), hair, s * HR * (0.98 + i * 0.02), hc + HR * (0.25 - i * 0.18), -HR * (0.15 + i * 0.12)); t.rotation.set(0, 0, -s * (1.0 + i * 0.25)); head.add(t); }
          const puff = mesh(new T.SphereGeometry(HR * 0.22, 16, 12), hair, s * HR * 0.95, hc + HR * 0.05, -HR * 0.2); puff.scale.set(0.7, 1.1, 1); head.add(puff); });
        const beard = mesh(new T.ConeGeometry(HR * 0.82, HR * 1.35, 32), hair, 0, hc - HR * 0.98, HR * 0.42); beard.rotation.x = Math.PI + 0.28; beard.scale.z = 0.62; head.add(beard); // 흰 역삼각형 턱수염
        [-1, 1].forEach((s) => { const m = mesh(new T.SphereGeometry(HR * 0.2, 16, 10), hair, s * HR * 0.18, hc - HR * 0.3, HR * 0.93); m.scale.set(1.4, 0.55, 0.45); m.rotation.z = s * 0.25; head.add(m); }); // 콧수염
        head.add(mesh(new T.SphereGeometry(HR * 0.13, 16, 12), mat(C.skin, { roughness: 0.9 }), 0, hc - HR * 0.12, HR * 1.0)); // 둥근 코
        parts.mouths.forEach((g) => g.children.forEach((m) => { m.position.y -= HR * 0.06; m.position.z += HR * 0.2; })); // 입은 수염 위로 보이게
      },
      handExtras({ T, S, mat, mesh, hands }) {
        const c = new T.Group(); c.rotation.x = 0.12; hands.R.add(c);
        c.add(mesh(new T.CylinderGeometry(0.028 * S, 0.032 * S, 1.05 * S, 12), mat(C.cane), 0, -0.48 * S, 0.06 * S));
        const knob = mesh(new T.TorusGeometry(0.06 * S, 0.028 * S, 10, 16, Math.PI), mat(C.cane), 0.06 * S, 0.04 * S, 0.06 * S); c.add(knob);
        ref.cane = c; ref.tip = new T.Object3D(); ref.tip.position.set(0, -1.0 * S, 0.06 * S); c.add(ref.tip);
      },
      joints() { return { cane: ref.cane, caneTip: ref.tip }; },
    });
  }
  root.Oren3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
