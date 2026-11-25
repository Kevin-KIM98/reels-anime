// 3D 캐릭터 공통 뼈대(three.js). Lina·Cedric·Oren 3D 모듈이 쓴다(Adam3D 는 자체 모듈). 2026-11-25.
// 규약(code-anime-reels 3D 스킬 7장): 앞 = +z, 발바닥 y=0. 팔 각도 0 = 내림, -π/2 = 앞으로, -π = 위로, out = 몸 바깥으로 벌림.
// 순수 모듈: 시계·난수 없음. Base3D.humanoid(spec) → { group, joints, parts, mat, mesh, setPose, setExpression, setMouth }
(function (root) {
  const SEG = 32;
  function humanoid(spec) {
    const T = root.THREE, S = spec.size || 1; // S = 전체 배율(Adam 기준 1)
    const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, metalness: 0, flatShading: false }, o));
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = false; return o; };
    const C = spec.colors;
    const M = {
      skin: mat(C.skin, { roughness: 0.95 }), cheek: mat(C.cheek || 0xF4A7A0, { roughness: 0.95 }), line: mat(0x22223B, { roughness: 0.4 }),
      iris: mat(C.iris, { roughness: 0.3 }), white: mat(0xFFFFFF, { roughness: 0.3, emissive: 0xFFFFFF, emissiveIntensity: 0.25 }),
      mouth: mat(0x6B2A3A), brow: mat(C.brow || C.hair), sleeve: mat(C.sleeve), cuff: mat(C.cuff || C.sleeve), legs: mat(C.legs), boot: mat(C.boot, { roughness: 0.55 }),
    };
    const group = new T.Group(), body = new T.Group(); group.add(body);
    const hipY = spec.hipY * S; body.position.y = hipY;
    // 다리
    const legs = {};
    [["L", -1], ["R", 1]].forEach(([k, sd]) => {
      const hip = new T.Group(); hip.position.set(sd * spec.legX * S, 0, 0); body.add(hip);
      const L = hipY - 0.1 * S;
      hip.add(mesh(new T.CylinderGeometry(spec.legR * S, spec.legR * 0.92 * S, L - 0.06 * S, SEG), M.legs, 0, -(L - 0.06 * S) / 2, 0));
      const boot = mesh(new T.SphereGeometry(0.105 * S, SEG, 16), M.boot, 0, -L + 0.0 * S, 0.035 * S); boot.scale.set(1, 0.72, 1.35); hip.add(boot);
      legs[k] = hip;
    });
    // 몸통(캐릭터별)
    const torsoTop = spec.torso({ T, S, mat, mesh, body, M, SEG });
    // 팔
    const arms = {}, hands = {};
    const AL = spec.armLen * S;
    [["L", -1], ["R", 1]].forEach(([k, sd]) => {
      const sh = new T.Group(); sh.position.set(sd * spec.shoulderX * S, torsoTop - 0.1 * S, 0); body.add(sh);
      sh.add(mesh(new T.SphereGeometry(spec.armR * 1.05 * S, SEG, 16), M.sleeve, 0, 0, 0));
      sh.add(mesh(new T.CylinderGeometry(spec.armR * S, spec.armR * 1.25 * S, AL, SEG), M.sleeve, 0, -AL / 2, 0));
      if (spec.cuff !== false) { const cf = mesh(new T.TorusGeometry(spec.armR * 1.22 * S, 0.02 * S, 10, SEG), M.cuff, 0, -AL, 0); cf.rotation.x = Math.PI / 2; sh.add(cf); }
      const hand = new T.Group(); hand.position.y = -AL - 0.07 * S; sh.add(hand);
      hand.add(mesh(new T.SphereGeometry(0.085 * S, SEG, 16), M.skin, 0, 0, 0));
      arms[k] = sh; hands[k] = hand;
    });
    // 머리
    const head = new T.Group(); head.position.set(0, torsoTop, 0); body.add(head);
    const HR = spec.headR * S, hc = HR * 0.92;
    const face = mesh(new T.SphereGeometry(HR, SEG, 24), M.skin, 0, hc, 0); face.scale.set(1.05, 0.95, 1); head.add(face);
    [-1, 1].forEach((s) => { const ck = mesh(new T.SphereGeometry(HR * 0.17, 16, 10), M.cheek, s * HR * 0.56, hc - HR * 0.3, HR * 0.83); ck.scale.set(1.2, 0.7, 0.3); head.add(ck); });
    // 눈·눈썹(표정 세트)
    const ex = spec.eyeX * HR, ey = hc + spec.eyeY * HR, ez = HR * 0.92;
    const eyes = {};
    const oval = (g, s, sy = 1) => {
      const e = new T.Group(); e.position.set(s * ex, ey, ez);
      const w = mesh(new T.SphereGeometry(HR * 0.2, 20, 14), M.line); w.scale.set(0.85 * sy, 1.1 * sy * (spec.eyeTall || 1), 0.35); e.add(w);
      const ir = mesh(new T.SphereGeometry(HR * 0.15, 20, 14), M.iris, 0, -HR * 0.04, HR * 0.045); ir.scale.set(0.8 * sy, 1.0 * sy * (spec.eyeTall || 1), 0.3); e.add(ir);
      e.add(mesh(new T.SphereGeometry(HR * 0.06, 12, 8), M.white, -HR * 0.055, HR * 0.08, HR * 0.08)); g.add(e);
    };
    const arc = (g, s, flip = 1, y = 0) => { const a = mesh(new T.TorusGeometry(HR * 0.15, HR * 0.045, 8, 20, Math.PI), M.line, s * ex, ey - HR * 0.05 + y, ez + HR * 0.02); if (flip < 0) a.rotation.z = Math.PI; g.add(a); };
    const brow = (g, s, rot, dy = 0) => { const b = mesh(new T.CylinderGeometry(HR * 0.04, HR * 0.04, HR * 0.28, 8), M.brow, s * ex, ey + HR * 0.33 + dy, ez - HR * 0.02); b.rotation.z = Math.PI / 2 + s * rot; g.add(b); };
    const tear = (g, s) => { const t = mesh(new T.SphereGeometry(HR * 0.06, 12, 8), mat(0x8FD3FF, { roughness: 0.2, emissive: 0x8FD3FF, emissiveIntensity: 0.3 }), s * ex, ey - HR * 0.3, ez + HR * 0.03); t.scale.set(0.8, 1.4, 0.5); g.add(t); };
    const EXP = spec.expressions || ["neutral", "happy", "surprised", "sad", "angry"];
    EXP.forEach((k) => { eyes[k] = new T.Group(); head.add(eyes[k]); });
    [-1, 1].forEach((s) => {
      if (eyes.neutral) { oval(eyes.neutral, s); brow(eyes.neutral, s, -0.05); }
      if (eyes.happy) { arc(eyes.happy, s); brow(eyes.happy, s, 0.1, 0.03); }
      if (eyes.surprised) { oval(eyes.surprised, s, 1.15); brow(eyes.surprised, s, 0.15, 0.08); }
      if (eyes.sad) { oval(eyes.sad, s, 0.95); brow(eyes.sad, s, 0.35, 0.02); }
      if (eyes.angry) { oval(eyes.angry, s, 0.9); brow(eyes.angry, s, -0.45, -0.02); }
      if (eyes.cry) { arc(eyes.cry, s, -1); brow(eyes.cry, s, 0.4, 0.03); tear(eyes.cry, s); }
      if (eyes.smug) { if (s < 0) arc(eyes.smug, s); else oval(eyes.smug, s, 0.85); brow(eyes.smug, s, s < 0 ? 0.1 : -0.3, 0.02); }
      if (eyes.embarrassed) { arc(eyes.embarrassed, s, 1, 0.02); brow(eyes.embarrassed, s, 0.3, 0.04); }
      if (eyes.stern) { arc(eyes.stern, s, -1, 0.03); brow(eyes.stern, s, -0.35, -0.03); }
      if (eyes.wink) { if (s < 0) arc(eyes.wink, s); else oval(eyes.wink, s); brow(eyes.wink, s, 0.05); }
    });
    const mouths = [new T.Group(), new T.Group(), new T.Group()], my = hc - HR * 0.45, mz = HR * 0.94;
    const sm = mesh(new T.TorusGeometry(HR * 0.13, HR * 0.035, 8, 20, Math.PI), M.mouth, 0, my + HR * 0.03, mz); sm.rotation.z = Math.PI; mouths[0].add(sm);
    const m1 = mesh(new T.SphereGeometry(HR * 0.1, 16, 10), M.mouth, 0, my, mz - HR * 0.03); m1.scale.set(1.1, 0.7, 0.25); mouths[1].add(m1);
    const m2 = mesh(new T.SphereGeometry(HR * 0.15, 16, 10), M.mouth, 0, my - HR * 0.01, mz - HR * 0.06); m2.scale.set(1, 1.05, 0.25); mouths[2].add(m2);
    mouths.forEach((m) => head.add(m));
    const parts = { HR, hc, face, eyes, mouths };
    spec.headExtras && spec.headExtras({ T, S, mat, mesh, head, M, HR, hc, SEG, parts });
    spec.handExtras && spec.handExtras({ T, S, mat, mesh, hands, M, SEG });
    const joints = { body, head, armL: arms.L, armR: arms.R, legL: legs.L, legR: legs.R, handL: hands.L, handR: hands.R };
    spec.joints && Object.assign(joints, spec.joints(joints));
    const api = {
      group, joints, parts, HEIGHT: spec.height * S,
      setPose(p = {}) {
        arms.R.rotation.set(p.armR || 0, 0, p.armRout === undefined ? 0.08 : p.armRout);
        arms.L.rotation.set(p.armL || 0, 0, -(p.armLout === undefined ? 0.08 : p.armLout));
        legs.R.rotation.x = p.legR || 0; legs.L.rotation.x = p.legL || 0;
        body.rotation.x = p.lean || 0; body.position.y = hipY + (p.bob || 0); group.rotation.y = p.turn || 0;
        head.rotation.set(p.headTilt || 0, p.headTurn || 0, p.headRoll || 0);
        spec.onPose && spec.onPose(p, joints);
      },
      setExpression(name = "neutral") { const n = eyes[name] ? name : "neutral"; Object.keys(eyes).forEach((k) => (eyes[k].visible = k === n)); spec.onExpression && spec.onExpression(n, joints, parts); },
      setMouth(n = 0) { mouths.forEach((m, i) => (m.visible = i === Math.max(0, Math.min(2, n | 0)))); },
      mat, mesh,
    };
    api.setPose({}); api.setExpression("neutral"); api.setMouth(0);
    return api;
  }
  root.Base3D = { humanoid };
})(typeof window !== "undefined" ? window : globalThis);
