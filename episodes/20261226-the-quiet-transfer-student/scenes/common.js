// S2 EP.5 공통(3D): Adam·Mochi·Noct·Lina·화면 글자·번쩍·숨쉬기·앉기. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    noct() { const N = Noct3D.build(); N.setHood(true); return N; },
    lina() { return Lina3D.build(); },
    // Mochi 가 모자 위에서 덜덜(빠른 좌우 떨림 + 살짝 납작)
    shiver(M, t, k = 1) { M.group.position.x = k * 0.02 * Math.sin(t * 60); M.setSquash(k * 0.08); },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    flash(k) { document.getElementById("flash").style.opacity = Math.max(0, k).toFixed(2); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    walk(t, sp = 6) { const s = Math.sin(t * sp); return { legL: 0.45 * s, legR: -0.45 * s, armL: -0.3 * s, armR: 0.3 * s, bob: Math.abs(s) * 0.03 }; },
    // Mochi 가 모자 위에서 신나게 통통(squash + 위아래)
    hop(M, t, k = 1) { const s = Math.abs(Math.sin(t * 9)); M.setSquash(k * (0.3 * (1 - s) - 0.15)); M.group.position.y = k * 0.12 * s; },
  };
})();
