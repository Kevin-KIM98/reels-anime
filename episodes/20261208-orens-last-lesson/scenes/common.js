// EP.26 공통(3D): Adam·Mochi·Oren·화면 글자·새벽 하늘. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    oren() { return Oren3D.build(); },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    // 새벽 하늘(분홍빛 회보라) — 배경색과 안개를 같이
    dawnSky(S, c = 0x9C8AA8) { S.scene.background = new THREE.Color(c); S.scene.fog.color = new THREE.Color(c); },
    // 팔 벌려 막아서기(Oren): 두 팔 옆으로 들어 올림
    shield(O, o = {}) { O.setPose(Object.assign({ armR: -0.25, armL: -0.25, armRout: 1.35, armLout: 1.35, lean: 0.05 }, o)); },
  };
})();
