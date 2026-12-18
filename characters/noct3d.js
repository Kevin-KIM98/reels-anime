// Noct 3D (아이 몸으로 회귀한 마왕, 후드를 깊이 쓴 조용한 전학생) — three.js 코드 조립판(characters/base3d.js 사용). 2026-12-18 영주 승인(시트 characters/sheets3d/noct3d-sheet.png).
// SVG(characters/noct.js, 2026-10-30 승인)와 같은 색: 짙은 보라 후드·망토 #3B2340 + 테두리 #5A3762, 회색 튜닉 #8A8F9C, 붉은 눈 #FF4D6D,
// 검은 머리(한쪽으로 넘긴 앞머리), 후드 위로 작은 뿔 끝, 목깃 붉은 보석. 조용한 성격 — 눈은 조금 내리깔림.
// 순수 모듈: 시계·난수 없음. Noct3D.build() → Base3D.humanoid api (+ setHood(on): false 면 후드를 벗어 뿔과 머리가 드러남, S2 7화)
// 표정: neutral · happy(SVG smile) · surprised · sad · angry · embarrassed(SVG shy) · smug
(function (root) {
  const C = {
    hood: 0x3B2340, hoodLight: 0x5A3762, tunic: 0x8A8F9C, tunicDark: 0x6E7380, pants: 0x22223B, boot: 0x2B2D3A,
    skin: 0xF3E4DC, cheek: 0xE9A9A6, hair: 0x2B2D3A, eye: 0xFF4D6D, horn: 0x1E1A26, gem: 0xFF4D6D,
  };
  function build() {
    const ref = {};
    const api = root.Base3D.humanoid({
      size: 0.92, height: 1.6, hipY: 0.42, legX: 0.1, legR: 0.068, shoulderX: 0.24, armLen: 0.3, armR: 0.07, headR: 0.36, eyeX: 0.37, eyeY: 0.0, eyeTall: 0.82,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.eye, hair: C.hair, brow: C.hair, sleeve: C.hood, cuff: C.hoodLight, legs: C.pants, boot: C.boot },
      expressions: ["neutral", "happy", "surprised", "sad", "angry", "embarrassed", "smug"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const tunic = mat(C.tunic), dark = mat(C.tunicDark), cloak = mat(C.hood, { side: T.DoubleSide, roughness: 0.85 }), rim = mat(C.hoodLight);
        // 회색 튜닉(안쪽)
        const tp = [[0, -0.14], [0.28, -0.12], [0.29, -0.08], [0.24, 0.14], [0.2, 0.34], [0.16, 0.47], [0, 0.49]].map(([r, y]) => new T.Vector2(r * S, y * S));
        body.add(mesh(new T.LatheGeometry(tp, SEG), tunic));
        const belt = mesh(new T.TorusGeometry(0.235 * S, 0.03 * S, 10, SEG), dark, 0, 0.15 * S, 0); belt.rotation.x = Math.PI / 2; body.add(belt);
        // 망토: 앞이 열린 종 모양(앞 = +z, phi 0 = +z). 안쪽도 보이게 양면
        const cp = [[0.17, 0.5], [0.22, 0.42], [0.28, 0.2], [0.34, -0.04], [0.38, -0.2]].map(([r, y]) => new T.Vector2(r * S, y * S));
        const GAP = 0.62;
        body.add(mesh(new T.LatheGeometry(cp, SEG, GAP, Math.PI * 2 - 2 * GAP), cloak));
        // 망토 앞자락 테두리(열린 양쪽 끝 세로 띠)
        [-1, 1].forEach((s) => {
          const pts = cp.map((v) => new T.Vector3(Math.sin(s * GAP) * v.x, v.y, Math.cos(s * GAP) * v.x));
          const tube = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.018 * S, 8, false), rim); body.add(tube);
        });
        const hem = mesh(new T.TorusGeometry(0.38 * S, 0.02 * S, 8, SEG, Math.PI * 2 - 2 * GAP), rim, 0, -0.2 * S, 0); hem.rotation.set(Math.PI / 2, 0, Math.PI / 2 + GAP); body.add(hem);
        // 목깃 붉은 보석
        const gem = mesh(new T.OctahedronGeometry(0.045 * S), mat(C.gem, { emissive: C.gem, emissiveIntensity: 0.35, roughness: 0.3 }), 0, 0.43 * S, 0.17 * S); gem.scale.set(1, 1.3, 0.6); body.add(gem);
        return 0.5 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc, parts }) {
        const hair = mat(C.hair, { roughness: 0.6 }), hoodM = mat(C.hood, { side: T.DoubleSide, roughness: 0.85 }), rimM = mat(C.hoodLight), hornM = mat(C.horn, { roughness: 0.45 });
        // 머리카락: 뒤통수 덮개 + 한쪽(화면 오른쪽 = +x)으로 넘긴 앞머리
        const cap = mesh(new T.SphereGeometry(HR * 1.07, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.62), hair, 0, hc + HR * 0.04, -HR * 0.06); cap.rotation.x = -0.7; head.add(cap);
        const bang = mesh(new T.SphereGeometry(HR * 1.03, 48, 24, -Math.PI * 0.45, Math.PI * 0.9, Math.PI * 0.06, Math.PI * 0.2), hair, 0, hc + HR * 0.04, HR * 0.02); head.add(bang);
        const lock = mesh(new T.SphereGeometry(HR * 1.04, 32, 16, -Math.PI * 0.06, Math.PI * 0.34, Math.PI * 0.18, Math.PI * 0.16), hair, 0, hc + HR * 0.02, HR * 0.02); head.add(lock); // 한쪽 눈썹 위로 내려온 앞머리
        // 뿔(후드 위로 끝만 보임 · 후드를 벗으면 전부)
        [-1, 1].forEach((s) => { const h = mesh(new T.ConeGeometry(HR * 0.13, HR * 0.5, 16), hornM, s * HR * 0.62, hc + HR * 1.16, -HR * 0.04); h.rotation.z = -s * 0.42; head.add(h); });
        // 후드: 앞이 열린 구 껍질(phi = π/2 가 +z) + 얼굴 둘레 테두리
        const hood = new T.Group(); head.add(hood);
        const OPEN = 1.0;
        const shell = mesh(new T.SphereGeometry(HR * 1.24, 48, 32, Math.PI / 2 + OPEN, Math.PI * 2 - 2 * OPEN, 0, Math.PI * 0.86), hoodM, 0, hc + HR * 0.04, -HR * 0.06); shell.scale.set(1, 1.06, 1); hood.add(shell);
        const front = mesh(new T.SphereGeometry(HR * 1.24, 48, 16, Math.PI / 2 - OPEN, 2 * OPEN, 0, Math.PI * 0.2), hoodM, 0, hc + HR * 0.04, -HR * 0.06); front.scale.set(1, 1.06, 1); hood.add(front); // 이마 위 차양
        const ring = mesh(new T.TorusGeometry(HR * 1.04, HR * 0.1, 12, 48, Math.PI * 1.5), rimM, 0, hc - HR * 0.04, HR * 0.6); ring.rotation.z = -Math.PI * 0.25; ring.scale.set(1, 1.1, 0.8); hood.add(ring);
        [-1, 1].forEach((s) => { const e = mesh(new T.ConeGeometry(HR * 0.2, HR * 0.42, 16), hoodM, s * HR * 0.62, hc + HR * 1.12, -HR * 0.05); e.rotation.z = -s * 0.42; hood.add(e); }); // 후드 귀(뿔이 든 자리, SVG 와 같은 실루엣)
        ref.hood = hood;
        // 조용한 눈: neutral·sad 는 윗눈꺼풀이 눈 위쪽을 덮는다(SVG 의 내리깐 눈)
        const lidM = mat(0xE2D0C6, { roughness: 1 }), lineM = mat(0x22223B, { roughness: 0.4 });
        ["neutral", "sad"].forEach((k) => parts.eyes[k] && [-1, 1].forEach((s) => {
          const x = s * 0.37 * HR, y = hc + 0.0 * HR, z = HR * 0.92;
          const lid = mesh(new T.SphereGeometry(HR * 0.22, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), lidM, x, y - HR * 0.02, z + HR * 0.1); lid.scale.set(0.95, 0.78, 0.28); parts.eyes[k].add(lid);
          const ln = mesh(new T.CylinderGeometry(HR * 0.03, HR * 0.03, HR * 0.4, 8), lineM, x, y - HR * 0.02, z + HR * 0.15); ln.rotation.z = Math.PI / 2 + s * (k === "sad" ? 0.25 : -0.08); parts.eyes[k].add(ln);
        }));
        // 닫은 입(mouth 0): 기본은 일자, happy·smug·embarrassed 때만 작은 미소
        const flat = mesh(new T.CylinderGeometry(HR * 0.025, HR * 0.025, HR * 0.16, 8), mat(0x6B2A3A), 0, hc - HR * 0.43, HR * 0.94); flat.rotation.z = Math.PI / 2; parts.mouths[0].add(flat);
        ref.smile = parts.mouths[0].children[0]; ref.flat = flat;
      },
      onExpression(n) { const sm = n === "happy" || n === "smug" || n === "embarrassed"; if (ref.smile) { ref.smile.visible = sm; ref.flat.visible = !sm; } },
      joints() { return { hood: ref.hood }; },
    });
    api.setHood = (on = true) => { if (ref.hood) ref.hood.visible = on; };
    return api;
  }
  root.Noct3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
