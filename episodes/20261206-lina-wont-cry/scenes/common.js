// EP.25 공통(3D): Adam·Mochi·Lina·화면 글자·해 질 녘 하늘. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    lina() { return Lina3D.build(); },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    // 엉덩방아(바닥에 앉은 자세): 다리 앞으로, 몸 낮게, 뒤로 기댐
    sit(A, o = {}) { A.setPose(Object.assign({ legL: -1.45, legR: -1.45, bob: -0.3, lean: -0.25, armL: 0.5, armLout: 0.4, armR: 0.5, armRout: 0.4, wand: false }, o)); },
    duskSky(S, c = 0x5A4A78) { S.scene.background = new THREE.Color(c); S.scene.fog.color = new THREE.Color(c); },
  };
})();
