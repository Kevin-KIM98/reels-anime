// Wren 3D (9살 마을 편지 배달 아이, 세 번째 회귀자, 전생에서 Adam 의 마지막 제자 — 시즌 3) — three.js 코드 조립판(characters/base3d.js 사용). 2026-12-18 영주 승인(시트 characters/sheets3d/wren3d-sheet.png).
// SVG(characters/wren.js, 2026-11-01 승인)와 같은 색: 짧은 남색 단발 #34406E + 귀에 꽂은 노란 연필, 겨자색 목도리 #E0A526, 짙은 청록 코트 #2F5D62(단추 2줄),
// 몸보다 큰 가죽 가방 #8A5A3B(어깨끈을 몸에 가로질러 화면 오른쪽 엉덩이에), 왼뺨·손끝 잉크 얼룩 #2B3A67, 호박색 눈 #C98A2B.
// 피할 것(SVG 와 같음): 빗자루·빨간 리본·검은 원피스·검은 고양이.
// 순수 모듈: 시계·난수 없음. Wren3D.build() → Base3D.humanoid api (+ setLetter(on): 왼손에 봉투, joints.bag·letter·pencil)
// 표정: neutral · happy(SVG smile) · surprised · sad · angry · embarrassed · determined · cry
(function (root) {
  const C = {
    hair: 0x34406E, coat: 0x2F5D62, coatDark: 0x244A4E, scarf: 0xE0A526, scarfDark: 0xB8841A, bag: 0x8A5A3B, bagDark: 0x6B4329, strap: 0x5E3A22,
    buckle: 0xE3C9A8, paper: 0xFFF8EA, seal: 0xC8423B, legs: 0x2B2D3A, boot: 0x5A3D2B, skin: 0xFBE3CF, cheek: 0xF2A49A, ink: 0x2B3A67, pencil: 0xFFD166, iris: 0xC98A2B,
  };
  function build() {
    const ref = {};
    const api = root.Base3D.humanoid({
      size: 0.9, height: 1.6, hipY: 0.42, legX: 0.1, legR: 0.068, shoulderX: 0.25, armLen: 0.3, armR: 0.07, headR: 0.36, eyeX: 0.37, eyeY: 0.02,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: C.hair, sleeve: C.coat, cuff: C.coatDark, legs: C.legs, boot: C.boot },
      expressions: ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "determined", "cry"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const coat = mat(C.coat), dark = mat(C.coatDark), scarf = mat(C.scarf), sDark = mat(C.scarfDark), btn = mat(C.legs, { roughness: 0.4 });
        const prof = [[0, -0.18], [0.31, -0.16], [0.32, -0.1], [0.27, 0.12], [0.22, 0.34], [0.17, 0.48], [0, 0.5]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(prof, SEG), coat));
        const hem = mesh(new T.TorusGeometry(0.315 * S, 0.022 * S, 8, SEG), dark, 0, -0.16 * S, 0); hem.rotation.x = Math.PI / 2; body.add(hem);
        body.add(mesh(new T.BoxGeometry(0.02 * S, 0.6 * S, 0.02 * S), dark, 0, 0.14 * S, 0.27 * S)); // 앞섶
        [[0.32, 0.22], [0.14, 0.255], [-0.04, 0.3]].forEach(([y, z]) => [-1, 1].forEach((s) => body.add(mesh(new T.SphereGeometry(0.022 * S, 10, 8), btn, s * 0.07 * S, y * S, z * S)))); // 단추 2줄
        // 겨자색 목도리 + 앞으로 늘어진 꼬리
        const sc = mesh(new T.TorusGeometry(0.17 * S, 0.06 * S, 12, SEG), scarf, 0, 0.48 * S, 0.01 * S); sc.rotation.x = Math.PI / 2; body.add(sc);
        const tail = mesh(new T.BoxGeometry(0.08 * S, 0.26 * S, 0.035 * S), scarf, -0.08 * S, 0.33 * S, 0.22 * S); tail.rotation.set(-0.25, 0, -0.08); body.add(tail);
        body.add(mesh(new T.BoxGeometry(0.085 * S, 0.02 * S, 0.04 * S), sDark, -0.085 * S, 0.21 * S, 0.25 * S)); // 술 끝 줄
        // 가방 어깨끈(화면 왼쪽 어깨 → 오른쪽 엉덩이로 가로지름)
        const sg = new T.Group(); sg.position.set(0, 0.2 * S, 0); sg.rotation.z = -0.72; body.add(sg);
        const strap = mesh(new T.TorusGeometry(0.255 * S, 0.02 * S, 8, 40), mat(C.strap)); strap.rotation.x = Math.PI / 2; strap.scale.set(1.0, 1.08, 1); sg.add(strap);
        // 큰 가죽 가방(화면 오른쪽 = +x 엉덩이)
        const bag = new T.Group(); bag.position.set(0.3 * S, -0.04 * S, 0.12 * S); bag.rotation.y = 0.5; body.add(bag);
        const bm = mat(C.bag, { roughness: 0.7 }), bd = mat(C.bagDark, { roughness: 0.7 });
        bag.add(mesh(new T.BoxGeometry(0.34 * S, 0.27 * S, 0.12 * S), bm));
        const flap = mesh(new T.BoxGeometry(0.35 * S, 0.15 * S, 0.02 * S), bd, 0, 0.065 * S, 0.065 * S); bag.add(flap);
        bag.add(mesh(new T.BoxGeometry(0.06 * S, 0.05 * S, 0.02 * S), mat(C.buckle, { roughness: 0.35, metalness: 0.3 }), 0, 0.0, 0.078 * S));
        const env = mesh(new T.BoxGeometry(0.16 * S, 0.04 * S, 0.1 * S), mat(C.paper), -0.06 * S, 0.15 * S, -0.01 * S); env.rotation.z = 0.15; bag.add(env); // 가방에서 삐죽 나온 편지
        ref.bag = bag;
        return 0.5 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc, parts }) {
        const hair = mat(C.hair, { roughness: 0.6 }), ink = mat(C.ink, { roughness: 0.5 });
        // 짧은 단발: 뒤통수 덮개 + 이마 앞머리 + 귀 아래까지 오는 옆머리
        const cap = mesh(new T.SphereGeometry(HR * 1.08, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.64), hair, 0, hc + HR * 0.04, -HR * 0.06); cap.rotation.x = -0.65; head.add(cap);
        const bang = mesh(new T.SphereGeometry(HR * 1.03, 48, 24, -Math.PI * 0.44, Math.PI * 0.88, Math.PI * 0.08, Math.PI * 0.18), hair, 0, hc + HR * 0.05, HR * 0.02); head.add(bang);
        [-1, 1].forEach((s) => { const side = mesh(new T.SphereGeometry(HR * 0.38, 24, 16), hair, s * HR * 0.95, hc - HR * 0.12, -HR * 0.08); side.scale.set(0.5, 1.15, 0.9); head.add(side); });
        // 귀에 꽂은 연필(화면 오른쪽)
        const pen = new T.Group(); pen.position.set(HR * 1.02, hc + HR * 0.42, -HR * 0.02); pen.rotation.set(0.1, 0, -0.55); head.add(pen);
        pen.add(mesh(new T.CylinderGeometry(HR * 0.05, HR * 0.05, HR * 0.62, 6), mat(C.pencil), 0, 0, 0));
        const nib = mesh(new T.ConeGeometry(HR * 0.05, HR * 0.13, 6), mat(0xF3D7B0), 0, HR * 0.37, 0); pen.add(nib);
        pen.add(mesh(new T.ConeGeometry(HR * 0.018, HR * 0.05, 6), mat(0x3A3A3A), 0, HR * 0.45, 0));
        ref.pencil = pen;
        // 왼뺨(화면 왼쪽) 잉크 얼룩 점 셋
        [[-0.62, -0.42, 0.06], [-0.5, -0.5, 0.045], [-0.7, -0.52, 0.035]].forEach(([x, y, r]) => { const d = mesh(new T.SphereGeometry(HR * r, 10, 8), ink, x * HR, hc + y * HR, HR * (0.8 - 0.05 * Math.abs(x))); d.scale.z = 0.4; head.add(d); });
        // determined: 또렷한 눈 + 살짝 내린 눈썹 + 작은 미소(입 0 미소 그대로)
        const line = mat(0x22223B, { roughness: 0.4 }), iris = mat(C.iris, { roughness: 0.3 }), white = mat(0xFFFFFF, { roughness: 0.3, emissive: 0xFFFFFF, emissiveIntensity: 0.25 });
        [-1, 1].forEach((s) => { const x = s * 0.37 * HR, y = hc + 0.02 * HR, z = HR * 0.92;
          const w = mesh(new T.SphereGeometry(HR * 0.2, 20, 14), line, x, y, z); w.scale.set(0.85, 1.0, 0.35); parts.eyes.determined.add(w);
          const ir = mesh(new T.SphereGeometry(HR * 0.15, 20, 14), iris, x, y - HR * 0.04, z + HR * 0.045); ir.scale.set(0.8, 0.9, 0.3); parts.eyes.determined.add(ir);
          parts.eyes.determined.add(mesh(new T.SphereGeometry(HR * 0.06, 12, 8), white, x - HR * 0.055, y + HR * 0.07, z + HR * 0.08));
          const b = mesh(new T.CylinderGeometry(HR * 0.045, HR * 0.045, HR * 0.3, 8), mat(C.hair), x, y + HR * 0.3, z - HR * 0.02); b.rotation.z = Math.PI / 2 - s * 0.28; parts.eyes.determined.add(b); });
      },
      handExtras({ T, S, mat, mesh, hands }) {
        // 손끝 잉크 얼룩(양손) + 왼손 봉투(기본 숨김)
        const ink = mat(C.ink, { roughness: 0.5 });
        ["L", "R"].forEach((k) => { const d = mesh(new T.SphereGeometry(0.03 * S, 10, 8), ink, 0.02 * S, -0.06 * S, 0.05 * S); d.scale.set(1.2, 0.6, 0.6); hands[k].add(d); });
        const lt = new T.Group(); lt.position.set(0, -0.14 * S, 0.0); lt.rotation.x = 1.25; hands.L.add(lt); // 팔을 앞으로 뻗으면(armL≈-1.4) 봉투 앞면이 화면을 본다
        lt.add(mesh(new T.BoxGeometry(0.28 * S, 0.18 * S, 0.012 * S), mat(C.paper)));
        [-1, 1].forEach((s) => { const f = mesh(new T.BoxGeometry(0.13 * S, 0.008 * S, 0.004 * S), mat(0xE3D6BE), s * 0.05 * S, 0.02 * S, 0.008 * S); f.rotation.z = -s * 0.5; lt.add(f); });
        lt.add(mesh(new T.CylinderGeometry(0.025 * S, 0.025 * S, 0.01 * S, 14), mat(C.seal, { roughness: 0.5 }), 0, -0.01 * S, 0.012 * S).rotateX(Math.PI / 2));
        lt.visible = false; ref.letter = lt;
      },
      joints() { return { bag: ref.bag, letter: ref.letter, pencil: ref.pencil }; },
    });
    api.setLetter = (on = true) => { if (ref.letter) ref.letter.visible = on; };
    return api;
  }
  root.Wren3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
