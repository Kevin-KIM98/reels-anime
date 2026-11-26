// EP.20 공통(3D): 무대·캐릭터·화면 글자 도우미. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg"), flashEl = () => document.getElementById("flash");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    // 화면 글자: [{x,y,text,size,color,op}] (화면 좌표 px)
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    flash(o) { flashEl().style.opacity = Math.max(0, Math.min(0.2, o)).toFixed(3); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    // 걷기·숨쉬기 같은 반복 동작 가중치
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
  };
})();
