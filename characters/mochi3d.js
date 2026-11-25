// Mochi 3D — Adam 모자에 사는 슬라임 펫. three.js 코드 조립판. 2026-11-25 영주 승인(시트 characters/sheets3d/adam3d-sheet.png).
// 규약: 앞 = +z, 바닥 y=0, 폭 약 0.34(Adam 모자 위 크기). SVG(characters/mochi.js)와 같은 민트색, dark 면 검게(마왕 마나 탐지).
// 순수 모듈: 시계·난수 없음. Mochi3D.build() → { group, setSquash(k), setExpression(name), setDark(on), sitOn(adamApi) }
(function (root) {
  const C = { body: 0x7FD6C2, bodyLight: 0xB5EFE2, line: 0x22223B, cheek: 0xF4A7A0, white: 0xFFFFFF, dark: 0x2C2A45, darkEye: 0xFF4D6D };
  function build() {
    const T = root.THREE;
    const body = new T.MeshStandardMaterial({ color: C.body, roughness: 0.25, metalness: 0, transparent: true, opacity: 0.95, emissive: C.body, emissiveIntensity: 0.08 });
    const line = new T.MeshStandardMaterial({ color: C.line, roughness: 0.3 });
    const white = new T.MeshStandardMaterial({ color: C.white, emissive: 0xFFFFFF, emissiveIntensity: 0.3 });
    const cheek = new T.MeshStandardMaterial({ color: C.cheek, roughness: 0.9 });
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = false; return o; };
    const group = new T.Group(), squash = new T.Group(); group.add(squash);
    // 물방울 몸(회전체): 바닥 넓고 납작, 위로 뾰족하게 살짝 꼬리
    const prof = [[0, 0], [0.15, 0.005], [0.17, 0.04], [0.16, 0.1], [0.12, 0.17], [0.07, 0.22], [0.025, 0.27], [0.0, 0.29]].map(([r, y]) => new T.Vector2(r, y));
    squash.add(mesh(new T.LatheGeometry(prof, 32), body));
    const shine = mesh(new T.SphereGeometry(0.035, 12, 8), white, -0.07, 0.15, 0.1); shine.scale.set(0.6, 1, 0.4); shine.material = shine.material.clone(); shine.material.transparent = true; shine.material.opacity = 0.7; squash.add(shine);
    const eyes = {};
    ["neutral", "happy", "surprised", "sleepy"].forEach((k) => { eyes[k] = new T.Group(); squash.add(eyes[k]); });
    [-1, 1].forEach((s) => {
      const d = mesh(new T.SphereGeometry(0.022, 12, 8), line, s * 0.055, 0.1, 0.145); d.scale.set(1, 1.3, 0.5); eyes.neutral.add(d);
      const h = mesh(new T.TorusGeometry(0.02, 0.007, 6, 12, Math.PI), line, s * 0.055, 0.095, 0.15); eyes.happy.add(h);
      const sp = mesh(new T.SphereGeometry(0.03, 12, 8), line, s * 0.055, 0.105, 0.14); sp.scale.set(1, 1.2, 0.5); eyes.surprised.add(sp);
      const sl = mesh(new T.CylinderGeometry(0.006, 0.006, 0.04, 6), line, s * 0.055, 0.095, 0.15); sl.rotation.z = Math.PI / 2; eyes.sleepy.add(sl);
      const ck = mesh(new T.SphereGeometry(0.022, 10, 8), cheek, s * 0.1, 0.07, 0.125); ck.scale.set(1.2, 0.6, 0.3); squash.add(ck);
    });
    const m = mesh(new T.TorusGeometry(0.016, 0.006, 6, 12, Math.PI), line, 0, 0.07, 0.15); m.rotation.z = Math.PI; squash.add(m);
    const api = {
      group,
      setSquash(k = 0) { squash.scale.set(1 + 0.25 * k, 1 - 0.3 * k, 1 + 0.25 * k); }, // k>0 납작, k<0 길쭉
      setExpression(name = "neutral") { Object.keys(eyes).forEach((k) => (eyes[k].visible = k === (eyes[name] ? name : "neutral"))); },
      setDark(on) { body.color.setHex(on ? C.dark : C.body); body.emissive.setHex(on ? C.darkEye : C.body); body.emissiveIntensity = on ? 0.05 : 0.08; },
      sitOn(adam) { adam.joints.hatSeat.add(group); group.position.set(0, 0, 0); },
    };
    api.setExpression("neutral");
    return api;
  }
  root.Mochi3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
