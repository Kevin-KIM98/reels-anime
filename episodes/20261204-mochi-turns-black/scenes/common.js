// EP.24 공통(3D): 캐릭터·검게 변하는 Mochi·손에 든 Mochi·눈·화면 글자. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  const BODY = 0x7FD6C2, DARK = 0x2C2A45;
  return {
    adam(onHat = true) { const A = Adam3D.build(), M = Mochi3D.build(); if (onHat) M.sitOn(A); return { A, M }; },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    // Mochi 몸 색을 승인된 두 색(민트 ↔ 검정, Mochi3D.setDark) 사이에서 k(0~1)만큼 섞는다. 모듈은 그대로, 장면에서 재질 색만 보간.
    mochiDark(M, k) { if (!M._body) { M.setDark(false); M.group.traverse((o) => { if (!M._body && o.material && o.material.color && o.material.color.getHex() === BODY) M._body = o.material; }); }
      const b = M._body; if (!b) { M.setDark(k > 0.5); return; } const c = new THREE.Color(BODY).lerp(new THREE.Color(DARK), k); b.color.copy(c); b.emissive.copy(new THREE.Color(BODY).lerp(new THREE.Color(0xFF4D6D), k)); b.emissiveIntensity = 0.08 - 0.03 * k; },
    // 두 손 사이에 Mochi 를 든다(손 중점 + 위로 dy)
    holdMochi(A, M, dy = 0.06, dz = 0.04) { A.group.updateMatrixWorld(true);
      const r = A.joints.armR.localToWorld(new THREE.Vector3(0, -0.44, 0.06)), l = A.joints.armL.localToWorld(new THREE.Vector3(0, -0.44, 0.06)), c = r.add(l).multiplyScalar(0.5), fw = new THREE.Vector3(Math.sin(A.group.rotation.y), 0, Math.cos(A.group.rotation.y));
      M.group.position.copy(c).addScaledVector(fw, dz); M.group.position.y += dy; M.group.rotation.y = A.group.rotation.y; },
    snowSky(S, c = 0xC9D3E6) { S.scene.background = new THREE.Color(c); S.scene.fog.color = new THREE.Color(c); },
  };
})();
