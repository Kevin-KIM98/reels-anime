// EP.30 공통(3D): Adam·Mochi·Lina·Cedric·Oren·화면 글자·걷기. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    lina() { return Lina3D.build(); }, cedric() { return Cedric3D.build(); }, oren() { return Oren3D.build(); },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    walk(t, sp = 6) { const s = Math.sin(t * sp); return { legL: 0.45 * s, legR: -0.45 * s, armL: -0.3 * s, armR: 0.3 * s, bob: Math.abs(s) * 0.03 }; },
    dawnSky(S, c = 0x9C8AA8) { S.scene.background = new THREE.Color(c); S.scene.fog.color = new THREE.Color(c); },
  };
})();
