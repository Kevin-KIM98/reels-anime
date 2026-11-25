// Adam 3D (7살 몸의 대마법사) — three.js 코드 조립판. 2026-11-25 영주 승인(시트 characters/sheets3d/adam3d-sheet.png).
// code-anime-reels 3D 스킬 7장 규약: 앞 = +z, 발바닥 y=0, 키 약 2.1(모자 포함). 팔 각도 0 = 내림, -π/2 = 앞으로, -π = 위로.
// SVG v2(characters/adam.js)와 같은 색: 보라 로브 + 금색 띠, 검은 더벅머리, 큰 보라 눈, 헝겊 덧댄 마법사 모자, 나무 지팡이(초록 잎).
// 블룸 문턱(0.88~0.95)에서 밝은 피부가 하얗게 번지면 장면의 블룸 문턱을 올리거나 피부 조명을 낮춘다(2026-11-25 시트에서 확인).
// 순수 모듈: 시계·난수 없음. Adam3D.build() → { group, joints, setPose(p), setExpression(name), setMouth(0|1|2) }
(function (root) {
  const C = {
    robe: 0x7B5CD6, robeDark: 0x5E45B5, gold: 0xFFD166, skin: 0xFFE0C7, cheek: 0xF4A7A0, hair: 0x26264A,
    pants: 0x3A3A5C, boot: 0x2A2A48, line: 0x22223B, wand: 0x8C5A3C, leaf: 0x7FBF6A, iris: 0x8E78E8, white: 0xFFFFFF,
    patch: 0x9A82E6, patch2: 0xE0A93A, mouth: 0x6B2A3A,
  };
  const SEG = 32;

  function build() {
    const T = root.THREE;
    const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.62, metalness: 0, flatShading: false }, o));
    const M = {
      robe: mat(C.robe, { roughness: 0.85 }), robeDark: mat(C.robeDark), gold: mat(C.gold, { roughness: 0.4, metalness: 0.2 }), skin: mat(C.skin, { roughness: 0.95 }),
      cheek: mat(C.cheek, { roughness: 0.9 }), hair: mat(C.hair, { roughness: 0.5 }), pants: mat(C.pants), boot: mat(C.boot, { roughness: 0.5 }),
      line: mat(C.line, { roughness: 0.4 }), wand: mat(C.wand, { roughness: 0.8 }), leaf: mat(C.leaf), iris: mat(C.iris, { roughness: 0.3 }),
      white: mat(C.white, { roughness: 0.3, emissive: 0xFFFFFF, emissiveIntensity: 0.25 }), patch: mat(C.patch), patch2: mat(C.patch2), mouth: mat(C.mouth),
    };
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
    const group = new T.Group();
    const body = new T.Group(); group.add(body); // 숙임·몸 흔들기용(엉덩이 높이 기준)
    body.position.y = 0.44;

    // 다리(엉덩이 피벗) — 바지 + 둥근 장화
    const legs = {};
    [["L", -0.12], ["R", 0.12]].forEach(([k, x]) => {
      const hip = new T.Group(); hip.position.set(x, 0, 0); body.add(hip);
      hip.add(mesh(new T.CylinderGeometry(0.075, 0.07, 0.3, SEG), M.pants, 0, -0.17, 0));
      const boot = mesh(new T.SphereGeometry(0.11, SEG, 16), M.boot, 0, -0.36, 0.04); boot.scale.set(1, 0.72, 1.35); hip.add(boot);
      legs[k] = hip;
    });

    // 로브(회전체) + 금색 밑단·허리띠·버클 + 덧댄 헝겊
    const prof = [[0.0, -0.18], [0.36, -0.16], [0.37, -0.12], [0.31, 0.06], [0.25, 0.26], [0.22, 0.42], [0.17, 0.52], [0.0, 0.55]].map(([r, y]) => new T.Vector2(r, y));
    body.add(mesh(new T.LatheGeometry(prof, SEG), M.robe, 0, 0, 0));
    const hem = mesh(new T.TorusGeometry(0.355, 0.03, 12, SEG), M.gold, 0, -0.14, 0); hem.rotation.x = Math.PI / 2; body.add(hem);
    const belt = mesh(new T.TorusGeometry(0.262, 0.034, 12, SEG), M.robeDark, 0, 0.18, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 1, 1); body.add(belt);
    body.add(mesh(new T.BoxGeometry(0.11, 0.09, 0.04), M.gold, 0, 0.18, 0.27));
    [-1, 1].forEach((sd) => { const vb = mesh(new T.BoxGeometry(0.025, 0.14, 0.025), M.gold, sd * 0.045, 0.47, 0.18); vb.rotation.set(-0.35, 0, sd * 0.55); body.add(vb); }); // 금색 V 깃
    const p1 = mesh(new T.BoxGeometry(0.1, 0.1, 0.02), M.patch, 0.17, -0.02, 0.27); p1.rotation.set(-0.25, 0.45, 0.2); body.add(p1);

    // 팔(어깨 피벗) — 소매 + 금색 소매단 + 벙어리장갑 손
    const arms = {};
    [["L", -0.27], ["R", 0.27]].forEach(([k, x]) => {
      const sh = new T.Group(); sh.position.set(x, 0.42, 0); body.add(sh);
      sh.add(mesh(new T.SphereGeometry(0.085, SEG, 16), M.robe, 0, 0, 0));
      sh.add(mesh(new T.CylinderGeometry(0.08, 0.115, 0.34, SEG), M.robe, 0, -0.17, 0));
      const cuff = mesh(new T.TorusGeometry(0.11, 0.024, 10, SEG), M.gold, 0, -0.34, 0); cuff.rotation.x = Math.PI / 2; sh.add(cuff);
      sh.add(mesh(new T.SphereGeometry(0.088, SEG, 16), M.skin, 0, -0.42, 0));
      arms[k] = sh;
    });
    // 지팡이(오른손) + 끝 기준점
    const wand = new T.Group(); wand.position.set(0, -0.42, 0.04); wand.rotation.x = 0.55; arms.R.add(wand); // 손에서 팔 방향으로 뻗고 살짝 앞으로
    wand.add(mesh(new T.CylinderGeometry(0.02, 0.028, 0.6, 12), M.wand, 0, -0.22, 0));
    const leaf = mesh(new T.SphereGeometry(0.05, 16, 10), M.leaf, 0.045, -0.4, 0); leaf.scale.set(1.5, 0.6, 0.5); leaf.rotation.z = 0.6; wand.add(leaf);
    const wandTip = new T.Object3D(); wandTip.position.set(0, -0.53, 0); wand.add(wandTip);

    // 머리(목 피벗) — 큰 얼굴 + 더벅머리 + 눈·볼·입
    const head = new T.Group(); head.position.set(0, 0.55, 0); body.add(head);
    const face = mesh(new T.SphereGeometry(0.36, SEG, 24), M.skin, 0, 0.33, 0); face.scale.set(1.05, 0.95, 1); head.add(face);
    const hairBack = mesh(new T.SphereGeometry(0.4, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.6), M.hair, 0, 0.37, -0.05); hairBack.rotation.x = -0.75; head.add(hairBack); // 뒤로 젖혀 얼굴 면과 겹치지 않게(줄무늬 방지)
    for (let i = 0; i < 5; i++) { // 앞머리 가닥(굵은 뾰족 다발)
      const a = -0.7 + i * 0.35, cone = mesh(new T.ConeGeometry(0.11, 0.26, 16), M.hair, Math.sin(a) * 0.29, 0.53 - Math.abs(a) * 0.04, Math.cos(a) * 0.27);
      cone.rotation.set(Math.PI - 0.75, 0, -a * 0.8 + (i % 2 ? 0.15 : -0.15)); head.add(cone);
    }
    [-1, 1].forEach((s) => { const side = mesh(new T.SphereGeometry(0.12, 16, 12), M.hair, s * 0.33, 0.3, -0.02); side.scale.set(0.6, 1.2, 1); head.add(side); });
    [-1, 1].forEach((s) => { const ck = mesh(new T.SphereGeometry(0.06, 16, 10), M.cheek, s * 0.2, 0.22, 0.3); ck.scale.set(1.2, 0.7, 0.3); head.add(ck); });

    // 눈: 표정별 세트를 만들어 두고 하나만 보이게
    const eyes = {};
    const eyeOval = (g, s, sy = 1) => {
      const e = new T.Group(); e.position.set(s * 0.13, 0.33, 0.33);
      const w = mesh(new T.SphereGeometry(0.075, 20, 14), M.line); w.scale.set(0.85 * sy, 1.15 * sy, 0.35); e.add(w);
      const ir = mesh(new T.SphereGeometry(0.055, 20, 14), M.iris, 0, -0.015, 0.016); ir.scale.set(0.8 * sy, 1.0 * sy, 0.3); e.add(ir);
      e.add(mesh(new T.SphereGeometry(0.022, 12, 8), M.white, -0.02, 0.035, 0.03)); e.add(mesh(new T.SphereGeometry(0.011, 10, 8), M.white, 0.02, -0.03, 0.03));
      g.add(e);
    };
    const eyeArc = (g, s, flip = 1) => { const a = mesh(new T.TorusGeometry(0.055, 0.016, 8, 20, Math.PI), M.line, s * 0.13, 0.31, 0.34); if (flip < 0) a.rotation.z = Math.PI; g.add(a); };
    const brow = (g, s, rot, y = 0.45) => { const b = mesh(new T.CylinderGeometry(0.016, 0.016, 0.1, 8), M.hair, s * 0.13, y, 0.34); b.rotation.z = Math.PI / 2 + s * rot; g.add(b); };
    ["neutral", "happy", "surprised", "determined", "smug"].forEach((k) => { eyes[k] = new T.Group(); head.add(eyes[k]); });
    [-1, 1].forEach((s) => {
      eyeOval(eyes.neutral, s); brow(eyes.neutral, s, -0.05);
      eyeArc(eyes.happy, s); brow(eyes.happy, s, 0.1, 0.47);
      eyeOval(eyes.surprised, s, 1.15); brow(eyes.surprised, s, 0.15, 0.5);
      eyeOval(eyes.determined, s, 0.92); brow(eyes.determined, s, -0.35, 0.44);
      if (s < 0) eyeArc(eyes.smug, s); else eyeOval(eyes.smug, s, 0.9); brow(eyes.smug, s, s < 0 ? 0.1 : -0.3, 0.46);
    });
    // 입: 0 = 다문 미소, 1 = 작게 벌림, 2 = 크게 벌림
    const mouths = [new T.Group(), new T.Group(), new T.Group()];
    const sm = mesh(new T.TorusGeometry(0.05, 0.013, 8, 20, Math.PI), M.mouth, 0, 0.17, 0.345); sm.rotation.z = Math.PI; mouths[0].add(sm);
    const m1 = mesh(new T.SphereGeometry(0.04, 16, 10), M.mouth, 0, 0.16, 0.325); m1.scale.set(1.1, 0.7, 0.25); mouths[1].add(m1);
    const m2 = mesh(new T.SphereGeometry(0.055, 16, 10), M.mouth, 0, 0.16, 0.315); m2.scale.set(1, 1.05, 0.25); mouths[2].add(m2);
    mouths.forEach((m) => head.add(m));

    // 모자: 넓은 챙 + 휘어진 원뿔(3토막) + 금색 띠 + 헝겊 2장. 꼭대기 앞쪽에 Mochi 자리(hatSeat)
    const hat = new T.Group(); hat.position.set(0, 0.6, -0.02); hat.rotation.x = -0.12; head.add(hat);
    const brim = mesh(new T.CylinderGeometry(0.56, 0.6, 0.05, 48), M.robe, 0, 0, 0); hat.add(brim);
    const brimEdge = mesh(new T.TorusGeometry(0.58, 0.02, 10, 48), M.robeDark, 0, -0.005, 0); brimEdge.rotation.x = Math.PI / 2; hat.add(brimEdge);
    let seg = new T.Group(); seg.position.y = 0.02; hat.add(seg);
    [[0.3, 0.215, 0.26, 0], [0.22, 0.12, 0.24, -0.12], [0.125, 0.005, 0.22, -0.22]].forEach(([r0, r1, h, bend], i) => {
      const g = new T.Group(); g.rotation.x = bend; seg.add(g);
      g.add(mesh(new T.CylinderGeometry(r1, r0, h, SEG), M.robe, 0, h / 2, 0));
      if (i === 0) { const band = mesh(new T.TorusGeometry(0.29, 0.03, 10, SEG), M.gold, 0, 0.05, 0); band.rotation.x = Math.PI / 2; g.add(band);
        const pt = mesh(new T.BoxGeometry(0.1, 0.09, 0.02), M.patch2, -0.12, 0.14, 0.23); pt.rotation.set(-0.3, -0.45, 0.1); g.add(pt); }
      if (i === 1) { const pt = mesh(new T.BoxGeometry(0.08, 0.08, 0.02), M.patch, 0.08, 0.1, 0.17); pt.rotation.set(-0.4, 0.4, -0.2); g.add(pt); }
      const n = new T.Group(); n.position.y = h; g.add(n); seg = n;
    });
    const hatSeat = new T.Object3D(); hatSeat.position.set(-0.24, 0.03, 0.36); hat.add(hatSeat); // 챙 앞 왼쪽(Mochi 자리)

    // 그림자: 바닥에는 드리우되 몸끼리 받는 그림자는 끈다(작은 곡면의 줄무늬 그림자 얼룩 방지)
    group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    const joints = { body, head, hat, hatSeat, wandTip, wand, armL: arms.L, armR: arms.R, legL: legs.L, legR: legs.R };

    const api = {
      group, joints, COLORS: C, HEIGHT: 2.1,
      // p: { armR, armL, legR, legL, lean, turn, headTilt, headTurn, bob, wand } (라디안)
      setPose(p = {}) {
        arms.R.rotation.set(p.armR || 0, 0, p.armRout || 0.08); arms.L.rotation.set(p.armL || 0, 0, -(p.armLout || 0.08)); // out = 몸 바깥으로 벌림(라디안)
        legs.R.rotation.x = p.legR || 0; legs.L.rotation.x = p.legL || 0;
        body.rotation.x = p.lean || 0; body.position.y = 0.44 + (p.bob || 0); group.rotation.y = p.turn || 0;
        head.rotation.set(p.headTilt || 0, p.headTurn || 0, p.headRoll || 0);
        wand.visible = p.wand !== false;
      },
      setExpression(name = "neutral") { Object.keys(eyes).forEach((k) => (eyes[k].visible = k === (eyes[name] ? name : "neutral"))); },
      setMouth(n = 0) { mouths.forEach((m, i) => (m.visible = i === Math.max(0, Math.min(2, n | 0)))); },
    };
    api.setPose({}); api.setExpression("neutral"); api.setMouth(0);
    return api;
  }
  root.Adam3D = { build, COLORS: C, HEIGHT: 2.1 };
})(typeof window !== "undefined" ? window : globalThis);
