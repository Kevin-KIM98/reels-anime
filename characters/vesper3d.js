// Vesper 3D (재의 합창단 지휘자, 북쪽 천문대지기 — 시즌 4, 정체는 Noct 의 엄마) — three.js 코드 조립판(characters/base3d.js 사용). 2026-12-18 영주 승인(시트 characters/sheets3d/vesper3d-sheet.png).
// SVG(characters/vesper.js, 2026-11-01 승인)와 같은 색: 금별을 수놓은 한밤색 긴 코트 #1F2A4D + 높은 깃·은 테두리, 안쪽 회색 #9AA1B3 띠,
// 흰 줄 섞인 검은 머리의 긴 땋은 머리(화면 오른쪽 어깨 앞으로), 끝에 금별이 달린 유리 지휘봉(오른손), 보라 눈 #6B4A7A.
// 가면(기본 켜짐): 얼굴 전체를 덮는 은색 가면 #C9CED8, 눈 구멍 둘, 화면 왼쪽 눈 위 초승달 + 이마의 별자리(금), 입 없음. setMask(false) = 맨얼굴(25화 이후).
// 피할 것(SVG 와 같음): 오페라 유령식 흰 반가면, 마녀 모자, 흔한 '어둠의 여왕' 드레스.
// 순수 모듈: 시계·난수 없음. Vesper3D.build() → Base3D.humanoid api (+ setMask(on), joints.mask·baton·batonTip)
// 표정(맨얼굴): neutral · happy(SVG smile) · surprised · sad · angry · cry · hum(눈 감고 흥얼)
(function (root) {
  const C = {
    coat: 0x1F2A4D, coatLight: 0x2E3D6B, inner: 0x9AA1B3, silver: 0xC9CED8, star: 0xF2D16B, hair: 0x2B2735, streak: 0xD8D4E0,
    boot: 0x1B1A26, skin: 0xF1D9CB, cheek: 0xE2A49A, iris: 0x6B4A7A, glass: 0xDDEBFF, hole: 0x141A33,
  };
  // 코트 위 금별 자리(각도 rad, 높이) — 고정 목록(난수 없음)
  const STARS = [[0.9, 0.45], [-1.2, 0.3], [1.7, 0.05], [-2.1, -0.2], [2.6, -0.45], [-0.8, -0.6], [1.1, -0.72], [-2.7, 0.15], [3.0, 0.38], [-1.6, -0.48], [2.2, 0.25], [-0.55, 0.05]];
  function build() {
    const ref = {};
    const api = root.Base3D.humanoid({
      size: 1.0, height: 2.6, hipY: 0.86, legX: 0.11, legR: 0.075, shoulderX: 0.29, armLen: 0.52, armR: 0.08, headR: 0.33, eyeX: 0.35, eyeY: 0.02, eyeTall: 0.85,
      colors: { skin: C.skin, cheek: C.cheek, iris: C.iris, hair: C.hair, brow: C.hair, sleeve: C.coat, cuff: C.silver, legs: C.coat, boot: C.boot },
      expressions: ["neutral", "happy", "surprised", "sad", "angry", "cry", "hum"],
      torso({ T, S, mat, mesh, body, SEG }) {
        const coat = mat(C.coat, { side: T.DoubleSide, roughness: 0.75 }), inner = mat(C.inner), silver = mat(C.silver, { roughness: 0.35, metalness: 0.45 });
        const star = mat(C.star, { emissive: C.star, emissiveIntensity: 0.4, roughness: 0.3 });
        // 안쪽 회색 띠(앞 가운데)
        body.add(mesh(new T.BoxGeometry(0.14 * S, 1.3 * S, 0.04 * S), inner, 0, -0.12 * S, 0.24 * S));
        // 긴 코트: 바닥까지 닿는 종 모양, 앞 가운데만 좁게 열림
        const prof = [[0.2, 0.64], [0.27, 0.58], [0.28, 0.3], [0.3, 0.0], [0.36, -0.4], [0.42, -0.8]];
        const R = (y) => { for (let i = 1; i < prof.length; i++) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; if (y <= y0 && y >= y1) return r0 + (r1 - r0) * (y0 - y) / (y0 - y1); } return prof[prof.length - 1][0]; };
        const GAP = 0.22;
        body.add(mesh(new T.LatheGeometry(prof.map(([r, y]) => new T.Vector2(r * S, y * S)), SEG, GAP, Math.PI * 2 - 2 * GAP), coat));
        [-1, 1].forEach((s) => { const pts = prof.map(([r, y]) => new T.Vector3(Math.sin(s * GAP) * r * S, y * S, Math.cos(s * GAP) * r * S)); body.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.016 * S, 8, false), silver)); });
        const hem = mesh(new T.TorusGeometry(0.42 * S, 0.018 * S, 8, SEG, Math.PI * 2 - 2 * GAP), silver, 0, -0.8 * S, 0); hem.rotation.set(Math.PI / 2, 0, Math.PI / 2 + GAP); body.add(hem);
        // 높은 깃(은 테두리)
        body.add(mesh(new T.CylinderGeometry(0.2 * S, 0.17 * S, 0.2 * S, SEG, 1, true), coat, 0, 0.7 * S, 0));
        const cr = mesh(new T.TorusGeometry(0.2 * S, 0.016 * S, 8, SEG), silver, 0, 0.8 * S, 0); cr.rotation.x = Math.PI / 2; body.add(cr);
        // 수놓은 금별
        STARS.forEach(([a, y]) => { const r = R(y) + 0.006; const st = mesh(new T.OctahedronGeometry(0.035 * S), star, Math.sin(a) * r * S, y * S, Math.cos(a) * r * S); st.lookAt(Math.sin(a) * 9, y * S, Math.cos(a) * 9); st.scale.set(1, 1, 0.3); body.add(st); });
        return 0.66 * S;
      },
      headExtras({ T, S, mat, mesh, head, HR, hc, parts }) {
        const hair = mat(C.hair, { roughness: 0.6 }), streak = mat(C.streak, { roughness: 0.6 }), silver = mat(C.silver, { roughness: 0.45, metalness: 0.1, emissive: C.silver, emissiveIntensity: 0.12 }), gold = mat(C.star, { emissive: C.star, emissiveIntensity: 0.45, roughness: 0.3 }), hole = mat(C.hole, { roughness: 0.9 });
        // 머리: 뒤통수 덮개 + 가운데 가르마 앞머리 + 등 뒤로 내려오는 머리
        const cap = mesh(new T.SphereGeometry(HR * 1.08, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.66), hair, 0, hc + HR * 0.03, -HR * 0.06); cap.rotation.x = -0.55; head.add(cap);
        [-1, 1].forEach((s) => { const b = mesh(new T.SphereGeometry(HR * 1.04, 32, 20, s > 0 ? -Math.PI * 0.46 : Math.PI * 0.04, Math.PI * 0.42, Math.PI * 0.06, Math.PI * 0.3), hair, 0, hc + HR * 0.03, HR * 0.02); head.add(b); });
        const back = mesh(new T.SphereGeometry(HR * 0.8, 24, 16), hair, 0, hc - HR * 0.55, -HR * 0.55); back.scale.set(1.15, 1.5, 0.6); head.add(back);
        const st1 = mesh(new T.TorusGeometry(HR * 0.62, HR * 0.035, 6, 24, Math.PI * 0.5), streak, 0, hc + HR * 0.15, HR * 0.38); st1.rotation.set(-0.3, 0, Math.PI * 0.55); head.add(st1); // 흰 줄
        // 긴 땋은 머리: 화면 오른쪽(+x) 귀 뒤에서 어깨 앞으로, 흰 줄 고리
        const braid = new T.Group(); head.add(braid);
        for (let i = 0; i < 9; i++) { const u = i / 8, x = HR * (0.85 + 0.12 * Math.sin(u * 2)), y = hc - HR * (0.35 + u * 2.9), z = HR * (0.05 + 0.55 * Math.min(1, u * 2.2));
          const k = mesh(new T.SphereGeometry(HR * (0.2 - u * 0.05), 16, 12), hair, x, y, z); k.scale.set(1, 1.15, 0.9); braid.add(k);
          if (i % 2) { const r = mesh(new T.TorusGeometry(HR * (0.19 - u * 0.05), HR * 0.025, 6, 16), streak, x, y, z); r.rotation.x = Math.PI / 2; braid.add(r); } }
        const tassel = mesh(new T.ConeGeometry(HR * 0.12, HR * 0.35, 10), hair, HR * 0.95, hc - HR * 3.45, HR * 0.6); braid.add(tassel);
        // hum: 감은 눈(아래로 휜 호) + 부드러운 눈썹
        const line = mat(0x22223B, { roughness: 0.4 });
        [-1, 1].forEach((s) => { const x = s * 0.35 * HR, y = hc + 0.02 * HR, z = HR * 0.94;
          const a = mesh(new T.TorusGeometry(HR * 0.14, HR * 0.04, 8, 20, Math.PI), line, x, y - HR * 0.02, z); a.rotation.z = Math.PI; parts.eyes.hum.add(a);
          const b = mesh(new T.CylinderGeometry(HR * 0.035, HR * 0.035, HR * 0.26, 8), mat(C.hair), x, y + HR * 0.33, z - HR * 0.02); b.rotation.z = Math.PI / 2 + s * 0.2; parts.eyes.hum.add(b); });
        // 은색 가면: 얼굴 전체(입 없음), 눈 구멍 둘, 화면 왼쪽 눈 위 초승달, 이마 별자리
        const mask = new T.Group(); head.add(mask);
        const shell = mesh(new T.SphereGeometry(HR * 1.08, 40, 28, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.08, Math.PI * 0.72), silver, 0, hc - HR * 0.02, HR * 0.08); shell.scale.set(1.06, 1.08, 0.97); mask.add(shell);
        [-1, 1].forEach((s) => { const e = mesh(new T.SphereGeometry(HR * 0.15, 16, 10), hole, s * HR * 0.33, hc + HR * 0.0, HR * 1.1); e.scale.set(1.2, 0.55, 0.2); e.rotation.z = s * 0.18; mask.add(e); });
        const moon = mesh(new T.TorusGeometry(HR * 0.14, HR * 0.045, 8, 24, Math.PI * 1.3), gold, -HR * 0.38, hc + HR * 0.3, HR * 1.08); moon.rotation.z = Math.PI * 0.35; mask.add(moon);
        const dots = [[-0.12, 0.62], [0.0, 0.72], [0.14, 0.62]].map(([x, y]) => { const d = mesh(new T.SphereGeometry(HR * 0.045, 10, 8), gold, x * HR, hc + y * HR, HR * (1.03 - 0.25 * (y - 0.6))); mask.add(d); return d; });
        for (let i = 1; i < dots.length; i++) { const a = dots[i - 1].position, b = dots[i].position; const ln = mesh(new T.CylinderGeometry(HR * 0.012, HR * 0.012, a.distanceTo(b), 6), gold, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); ln.lookAt(b); ln.rotateX(Math.PI / 2); mask.add(ln); }
        ref.mask = mask;
        // 닫은 입(mouth 0): happy 때만 미소, 나머지는 작은 일자
        const flat = mesh(new T.CylinderGeometry(HR * 0.025, HR * 0.025, HR * 0.15, 8), mat(0x6B2A3A), 0, hc - HR * 0.43, HR * 0.94); flat.rotation.z = Math.PI / 2; parts.mouths[0].add(flat);
        ref.smile = parts.mouths[0].children[0]; ref.flat = flat;
      },
      handExtras({ T, S, mat, mesh, hands }) {
        const bt = new T.Group(); bt.rotation.x = 0.35; hands.R.add(bt);
        bt.add(mesh(new T.CylinderGeometry(0.014 * S, 0.02 * S, 0.62 * S, 10), mat(C.glass, { roughness: 0.05, transparent: true, opacity: 0.75, emissive: C.glass, emissiveIntensity: 0.25 }), 0, -0.3 * S, 0));
        const tip = new T.Group(); tip.position.y = -0.64 * S; bt.add(tip);
        const sm = mat(C.star, { emissive: C.star, emissiveIntensity: 0.7, roughness: 0.25 });
        [0, Math.PI / 2].forEach((r) => { const a = mesh(new T.OctahedronGeometry(0.06 * S), sm); a.scale.set(0.45, 1.4, 0.35); a.rotation.z = r; tip.add(a); });
        ref.baton = bt; ref.tip = tip;
      },
      onExpression(n) { if (ref.smile) { ref.smile.visible = n === "happy"; ref.flat.visible = n !== "happy"; } },
      joints() { return { mask: ref.mask, baton: ref.baton, batonTip: ref.tip }; },
    });
    // 가면을 쓰면 맨얼굴 눈·입이 가면 밖으로 비치지 않게 숨긴다
    const face = api.parts;
    api.setMask = (on = true) => { if (ref.mask) ref.mask.visible = on; face.mouths.forEach((m) => (m.parent.visible = true)); ref.masked = on; Object.values(face.eyes).forEach((g) => { if (on) g.visible = false; }); face.mouths.forEach((m) => { if (on) m.visible = false; }); };
    const se = api.setExpression, sm = api.setMouth;
    api.setExpression = (n) => { se(n); if (ref.masked) Object.values(face.eyes).forEach((g) => (g.visible = false)); };
    api.setMouth = (n) => { sm(n); if (ref.masked) face.mouths.forEach((m) => (m.visible = false)); };
    api.setMask(true);
    return api;
  }
  root.Vesper3D = { build, COLORS: C };
})(typeof window !== "undefined" ? window : globalThis);
