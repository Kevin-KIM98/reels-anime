// EP.22 공통(3D): 캐릭터·편지·화면 글자 도우미. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    oren() { return Oren3D.build(); },
    // 화면 글자: [{x,y,text,size,color,op}] (화면 좌표 px)
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    // 두 손 사이에 편지를 든다: 편지 가운데 = 두 손의 중점(+앞으로 dz), 몸 방향을 따라 돌리고 tilt 만큼 눕힘. flip=true 면 앞면이 몸 쪽(읽는 중)
    hold(A, L, o = {}) {
      A.group.updateMatrixWorld(true);
      const r = A.joints.armR.localToWorld(new THREE.Vector3(0, -0.42, 0.06)), l = A.joints.armL.localToWorld(new THREE.Vector3(0, -0.42, 0.06));
      const c = r.add(l).multiplyScalar(0.5), fw = new THREE.Vector3(Math.sin(A.group.rotation.y), 0, Math.cos(A.group.rotation.y));
      L.group.position.copy(c).addScaledVector(fw, o.dz === undefined ? 0.06 : o.dz); L.group.position.y += o.dy || 0;
      L.group.rotation.set(-(o.tilt || 0) * (o.flip ? -1 : 1), A.group.rotation.y + (o.flip ? Math.PI : 0), 0, "YXZ");
    },
  };
})();
