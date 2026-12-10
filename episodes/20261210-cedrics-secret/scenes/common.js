// EP.27 공통(3D): Adam·Mochi·Cedric·왼손 랜턴·화면 글자·밤하늘. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    cedric() { return Cedric3D.build(); },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    // 밤하늘(짙은 남보라) — 배경색과 안개를 같이
    nightSky(S, c = 0x161C3A) { S.scene.background = new THREE.Color(c); S.scene.fog.color = new THREE.Color(c); },
    // 랜턴을 캐릭터 왼손에 붙인다(매 프레임 호출)
    lanternL(C, L, dy = -0.08) { C.group.updateMatrixWorld(true); const h = C.joints.handL.getWorldPosition(new THREE.Vector3()); L.group.position.set(h.x, h.y + dy - 0.2, h.z); },
  };
})();
