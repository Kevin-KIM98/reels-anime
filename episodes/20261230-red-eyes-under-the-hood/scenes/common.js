// S2 EP.7 공통(3D): Adam·Mochi·Noct·검어지는 Mochi·손에 든 Mochi·화면 글자·번쩍·숨쉬기·걷기. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  const BODY = 0x7FD6C2, DARK = 0x2C2A45;
  return {
    adam(onHat = true) { const A = Adam3D.build(), M = Mochi3D.build(); if (onHat) M.sitOn(A); return { A, M }; },
    noct(hood = true) { const N = Noct3D.build(); N.setHood(hood); return N; },
    cedric() { return Cedric3D.build(); },
    // Mochi 몸 색을 승인된 두 색(민트 ↔ 검정, Mochi3D.setDark) 사이에서 k(0~1)만큼 섞는다(S1 EP.24 와 같은 방식, 모듈은 그대로).
    mochiDark(M, k) { if (!M._body) { M.setDark(false); M.group.traverse((o) => { if (!M._body && o.material && o.material.color && o.material.color.getHex() === BODY) M._body = o.material; }); }
      const b = M._body; if (!b) { M.setDark(k > 0.5); return; } const c = new THREE.Color(BODY).lerp(new THREE.Color(DARK), k); b.color.copy(c); b.emissive.copy(new THREE.Color(BODY).lerp(new THREE.Color(0xFF4D6D), k)); b.emissiveIntensity = 0.08 - 0.03 * k; },
    // 두 손 사이에 Mochi 를 든다(손 중점 + 위로 dy)
    holdMochi(A, M, dy = 0.06, dz = 0.04) { A.group.updateMatrixWorld(true);
      const r = A.joints.armR.localToWorld(new THREE.Vector3(0, -0.44, 0.06)), l = A.joints.armL.localToWorld(new THREE.Vector3(0, -0.44, 0.06)), c = r.add(l).multiplyScalar(0.5), fw = new THREE.Vector3(Math.sin(A.group.rotation.y), 0, Math.cos(A.group.rotation.y));
      M.group.position.copy(c).addScaledVector(fw, dz); M.group.position.y += dy; M.group.rotation.y = A.group.rotation.y; },
    // 모자 자리(hatSeat)의 월드 좌표
    hatPos(A) { A.group.updateMatrixWorld(true); return A.joints.hatSeat.localToWorld(new THREE.Vector3(0, 0, 0)); },
    shiver(M, t, k = 1) { M.group.position.x += k * 0.02 * Math.sin(t * 60); M.setSquash(k * 0.08); },
    hop(M, t, k = 1) { const s = Math.abs(Math.sin(t * 9)); M.setSquash(k * (0.3 * (1 - s) - 0.15)); M.group.position.y = k * 0.12 * s; },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    flash(k) { document.getElementById("flash").style.opacity = Math.max(0, k).toFixed(2); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    walk(t, sp = 6) { const s = Math.sin(t * sp); return { legL: 0.45 * s, legR: -0.45 * s, armL: -0.3 * s, armR: 0.3 * s, bob: Math.abs(s) * 0.03 }; },
  };
})();
