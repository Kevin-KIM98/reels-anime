// EP.28 공통(3D): Adam·Mochi·Lina·Cedric·화면 글자. 각 장면 HTML 이 불러 쓴다. 순수(시계·Math.random 없음).
window.EP = (function () {
  const dmg = () => document.getElementById("dmg");
  return {
    adam() { const A = Adam3D.build(), M = Mochi3D.build(); M.sitOn(A); return { A, M }; },
    lina() { return Lina3D.build(); },
    cedric() { return Cedric3D.build(); },
    text(items) { dmg().innerHTML = items.filter((i) => i.op > 0.01).map((i) => `<div class="n" style="left:${i.x}px;top:${i.y}px;font-size:${i.size || 64}px;color:${i.color || "#fff"};opacity:${i.op.toFixed(2)}">${i.text}</div>`).join(""); },
    dur() { return (window.CTX && window.CTX.dur) || 4; },
    breathe(t) { return Math.sin(t * 2.2) * 0.012; },
    // 그림자 몸속 붉은 심장(약점): 작은 발광 구 + 붉은 빛
    core(scene) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color: 0xFF4A4A, transparent: true, opacity: 0 })); const l = new THREE.PointLight(0xFF4A4A, 0, 3, 2); m.add(l); scene.add(m); return { mesh: m, set(k, t) { m.material.opacity = k; l.intensity = 1.5 * k; m.scale.setScalar(1 + 0.12 * Math.sin(t * 8)); m.visible = k > 0.01; } }; },
  };
})();
