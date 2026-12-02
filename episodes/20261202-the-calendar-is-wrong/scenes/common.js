// EP.23 공통(3D): 캐릭터·일기장·눈·화면 글자 도우미. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    // 미래 일기장(W3.prop.openBook + 오른쪽 쪽 W3.texJournal). set({mark, strike}) 로 오른쪽 쪽을 바꾼다
    journal(o = {}) { const g = W3.prop.openBook({ w: o.w || 0.74, h: o.h || 0.52, cover: 0x4A3A6A, pageL: W3.texPage("text"), pageR: W3.texJournal(o) });
      const pages = g.children.filter((c) => c.geometry.type === "PlaneGeometry"); pages.forEach((c) => { c.rotation.y = 0; c.position.y = 0.032; }); // 펼친 쪽을 판 위에 평평하게(기울기 때문에 안쪽이 표지에 묻히지 않게)
      const right = pages.find((c) => c.position.x > 0); let key = "";
      return { group: g, set(oo) { const k = JSON.stringify(oo); if (k === key) return; key = k; right.material.map = W3.texJournal(oo); right.material.needsUpdate = true; } }; },
    // 오른손 끝 위치(월드)
    handR(A) { A.group.updateMatrixWorld(true); return A.joints.armR.localToWorld(new THREE.Vector3(0, -0.46, 0.06)); },
    handL(A) { A.group.updateMatrixWorld(true); return A.joints.armL.localToWorld(new THREE.Vector3(0, -0.46, 0.06)); },
    // 눈 오는 날 하늘: 회청색 배경·안개
    snowSky(S, c = 0xC9D3E6) { S.scene.background = new THREE.Color(c); S.scene.fog.color = new THREE.Color(c); },
  };
})();
