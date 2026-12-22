// S2 EP.3 공통(3D): Adam·Mochi·화면 글자·낯선 눈금·손글씨 쪽지(편지·공책). 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  // 같은 손(hand 시드 7): 편지와 Adam 공책의 글자 모양이 똑같다(반전)
  const LETTER = { lines: ["NEXT WINTER,", "THE CLOCK TOWER", "BELL CRACKS", "AT NOON."], hand: 7, mark: { line: 2, idx: 7 } };
  const NOTEBOOK = { title: "ADAM'S NOTES", lines: ["DAY 33", "WHO CAME?", "BAKER - NO", "LINA - NO", "GRANNY - NO"], hand: 7, mark: { line: 1, idx: 5 } };
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    flash(k) { document.getElementById("flash").style.opacity = Math.max(0, k).toFixed(2); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    extraMark(scene) { const X = W3.prop.scratchMark({}); X.mesh.position.set(1.34, 2.38, -3.16); scene.add(X.mesh); return X; },
    letter(scene, s = 1) { const N = W3.prop.handNote(Object.assign({ w: 0.4 * s, h: 0.55 * s }, LETTER)); scene.add(N.mesh); return N; },
    notebook(scene, s = 1) { const N = W3.prop.handNote(Object.assign({ w: 0.4 * s, h: 0.55 * s }, NOTEBOOK)); scene.add(N.mesh); return N; },
  };
})();
