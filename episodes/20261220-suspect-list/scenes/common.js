// S2 EP.2 공통(3D): Adam·Mochi·화면 글자·걷기·낯선 눈금·용의자 목록. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    walk(t, sp = 6) { const s = Math.sin(t * sp); return { legL: 0.45 * s, legR: -0.45 * s, armL: -0.3 * s, armR: 0.3 * s, bob: Math.abs(s) * 0.03 }; },
    // 방 벽의 낯선 눈금(벽 날짜 눈금 바로 오른쪽)
    list(scene, x, y, z, s = 1) { const L = W3.prop.suspectList({ w: 0.4 * s, h: 0.55 * s }); L.mesh.position.set(x, y, z); scene.add(L.mesh); return L; },
    mouth() { return (window.CTX && window.CTX.mouth) || 0; },
    extraMark(scene) { const X = W3.prop.scratchMark({}); X.mesh.position.set(1.34, 2.38, -3.16); scene.add(X.mesh); return X; },
  };
})();
