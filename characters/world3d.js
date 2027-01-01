// world3d.js — 3D(three.js) 공통 무대·배경·소품 모음. 2026-11-25 영주 요청("배경·소품도 3D 에 맞게, 예약 제작 전에 자동으로").
// SVG 의 world.js 에 해당한다. 모든 연재 3D 장면은 여기서 장소·소품을 불러 써서 같은 장소가 편마다 같아 보이게 한다.
// 새 장소·소품이 필요하면 장면 안에 임시로 만들지 말고 이 파일에 함수로 추가한다(CLAUDE.md 4번, 예약 작업 지시문).
// 규약: 바닥 y=0, 캐릭터는 원점 근처, 장소는 뒤(-z)와 양옆으로 펼쳐진다. 카메라는 보통 +z 쪽. 단위 1 ≈ Adam 키(2.1)의 절반.
// 순수 모듈: 시계·Math.random 없음(난수는 W3.rng(시드)). 텍스처는 canvas 로 그린다(외부 파일 금지).
// 쓰는 법:
//   const S = W3.stage({ bg: 0x1A1430, fogNear: 14, fogFar: 40, bloom: [0.4, 0.45, 0.9] });   // renderer·scene·camera·composer·기본 조명
//   const P = W3.place.room(S.scene, { night: true, days: "3,632 DAYS" });                     // 장소: { group, update(t, o), spots, cam }
//   window.seek = (t) => { P.update(t, { daysK: ... }); S.cam([x,y,z],[tx,ty,tz]); S.render(); };
(function (root) {
  const W3 = {};
  // ---------- 공통 수학 ----------
  W3.rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  W3.fall = (o, tau, g, floorY) => { const tl = (o.vy + Math.sqrt(o.vy * o.vy + 2 * g * Math.max(o.y - floorY, 0))) / g, tt = Math.min(tau, tl); return [o.x + o.vx * tt, Math.max(floorY, o.y + o.vy * tt - 0.5 * g * tt * tt), o.z + o.vz * tt, tt, tl]; };
  W3.cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  W3.ss = (a, b, t) => { const k = W3.cl((t - a) / (b - a)); return k * k * (3 - 2 * k); };
  W3.lerp = (a, b, k) => a + (b - a) * k;
  W3.key = (tab, t) => { if (t <= tab[0][0]) return tab[0].slice(1); let i = 0; while (i < tab.length - 2 && t > tab[i + 1][0]) i++; const A = tab[i], B = tab[i + 1], k = W3.ss(A[0], B[0], t); return A.slice(1).map((v, j) => W3.lerp(v, B[j + 1], k)); };

  // ---------- 재질·텍스처 ----------
  const T = () => root.THREE;
  const mat = (c, o = {}) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o));
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new (T().Mesh)(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
  W3.mat = mat; W3.mesh = mesh;
  const TEX = {};
  W3.tex = (key, w, h, draw, rep) => { // 같은 key 는 한 번만 그린다(캐시)
    if (!TEX[key]) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new (T().CanvasTexture)(c); t.wrapS = t.wrapT = T().RepeatWrapping; TEX[key] = t; }
    const t = TEX[key].clone(); t.needsUpdate = true; if (rep) t.repeat.set(rep[0], rep[1]); return t;
  };
  const wood = (base, dark, seed) => (g, w, h) => { const r = W3.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = dark; for (let i = 0; i < 26; i++) { g.globalAlpha = 0.18 + r() * 0.2; g.lineWidth = 1 + r() * 3; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 18, w * 0.7, y + (r() - 0.5) * 18, w, y + (r() - 0.5) * 10); g.stroke(); } g.globalAlpha = 1; };
  const planks = (base, dark, seed) => (g, w, h) => { wood(base, dark, seed)(g, w, h); g.strokeStyle = dark; g.globalAlpha = 0.7; g.lineWidth = 4; for (let y = 0; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.globalAlpha = 1; };
  const stone = (base, line, seed, rows = 4) => (g, w, h) => { const r = W3.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${(r() * 0.06).toFixed(3)})`; g.fillRect(r() * w, r() * h, 3, 3); } g.strokeStyle = line; g.lineWidth = 4; const bh = h / rows; for (let j = 0; j < rows; j++) { g.beginPath(); g.moveTo(0, j * bh); g.lineTo(w, j * bh); g.stroke(); const off = j % 2 ? w / 4 : 0; for (let x = off; x < w; x += w / 2) { g.beginPath(); g.moveTo(x, j * bh); g.lineTo(x, (j + 1) * bh); g.stroke(); } } };
  const tiles = (a, b, line) => (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 6; g.strokeRect(0, 0, w, h); };
  W3.texWood = (base = "#C9A27E", dark = "#8C6A50", seed = 3, rep = [2, 2]) => W3.tex(`wood${base}${seed}`, 256, 256, wood(base, dark, seed), rep);
  W3.texPlanks = (base = "#B08D6A", dark = "#7A5A40", seed = 5, rep = [4, 4]) => W3.tex(`pl${base}${seed}`, 256, 256, planks(base, dark, seed), rep);
  W3.texStone = (base = "#C9C2D6", line = "#8A84A0", seed = 7, rep = [4, 4]) => W3.tex(`st${base}${seed}`, 256, 256, stone(base, line, seed), rep);
  W3.texTiles = (a = "#252E54", b = "#1E2646", line = "#151B36", rep = [48, 48]) => W3.tex(`ti${a}`, 256, 256, tiles(a, b, line), rep);
  W3.texCircle = (color = "#8FD0FF") => W3.tex(`mc${color}`, 512, 512, (g) => { g.strokeStyle = color; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 230, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(256, 256, 190, 0, 7); g.stroke(); g.beginPath(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 6; g[i ? "lineTo" : "moveTo"](256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); } g.closePath(); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = color; g.beginPath(); g.arc(256 + Math.cos(a) * 210, 256 + Math.sin(a) * 210, 7, 0, 7); g.fill(); } });

  // ---------- 무대(렌더러·조명·블룸) ----------
  // o: bg, fogNear, fogFar, fov, bloom [세기, 반경, 문턱], amb, hemi, sun, sunPos, sunColor, shadowRange, lift(px, 피사체를 화면 위로)
  W3.stage = (o = {}) => {
    const THREE = T(), W = 1080, H = 1920;
    const renderer = new THREE.WebGLRenderer({ canvas: o.canvas || document.getElementById("c"), antialias: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), bg = o.bg === undefined ? 0x0B1026 : o.bg; scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(bg, o.fogNear || 16, o.fogFar || 42);
    const camera = new THREE.PerspectiveCamera(o.fov || 45, W / H, 0.1, 150);
    if (o.lift) camera.setViewOffset(W, H, 0, o.lift, W, H); // lift(px): 화면을 아래로 밀어 피사체를 위로 올림(자막 띠 y 1180~1380 피하기)
    const rt = new THREE.WebGLMultisampleRenderTarget(W, H, { format: THREE.RGBAFormat }); rt.samples = 4;
    const composer = new THREE.EffectComposer(renderer, rt); composer.setSize(W, H); composer.addPass(new THREE.RenderPass(scene, camera));
    const b = o.bloom || [0.4, 0.45, 0.9], bloom = new THREE.UnrealBloomPass(new THREE.Vector2(W, H), b[0], b[1], b[2]); composer.addPass(bloom);
    const amb = new THREE.AmbientLight(0xffffff, o.amb === undefined ? 0.38 : o.amb), hemi = new THREE.HemisphereLight(o.sky || 0xCFD8FF, o.ground || 0x2A2440, o.hemi === undefined ? 0.28 : o.hemi);
    const sun = new THREE.DirectionalLight(o.sunColor || 0xffffff, o.sun === undefined ? 0.55 : o.sun); const sp = o.sunPos || [4, 9, 6]; sun.position.set(sp[0], sp[1], sp[2]);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; const r = o.shadowRange || 13, sc = sun.shadow.camera; sc.left = sc.bottom = -r; sc.right = sc.top = r;
    scene.add(amb, hemi, sun, sun.target);
    return {
      renderer, scene, camera, composer, bloom, amb, hemi, sun,
      cam(pos, target) { camera.position.set(pos[0], pos[1], pos[2]); camera.lookAt(target[0], target[1], target[2]); },
      // 키프레임 카메라: [t, 목표x, 목표z, 목표높이, 방위각, 올려본 각, 거리] (견본 장면과 같은 표)
      camKey(tab, t, shake = 0, seed = 900) { const c = W3.key(tab, t), R = W3.rng(seed + Math.floor(t * 30)); camera.position.set(c[0] + Math.sin(c[3]) * Math.cos(c[4]) * c[5] + (R() - 0.5) * shake, c[2] + Math.sin(c[4]) * c[5] + (R() - 0.5) * shake, c[1] + Math.cos(c[3]) * Math.cos(c[4]) * c[5]); camera.lookAt(c[0], c[2], c[1]); },
      render() { composer.render(); },
    };
  };

  // ---------- 소품 ----------
  const P = (W3.prop = {});
  P.book = (o = {}) => { const g = new (T().Group)(), c = o.color || 0x7B5CD6, w = o.w || 0.32, h = o.h || 0.42, d = o.d || 0.08;
    g.add(mesh(new (T().BoxGeometry)(w, d, h), mat(c), 0, d / 2, 0)); g.add(mesh(new (T().BoxGeometry)(w * 0.94, d * 0.8, h * 0.96), mat(0xFFF3DC), 0.012, d / 2, 0));
    if (o.gold) g.add(mesh(new (T().BoxGeometry)(w * 0.5, 0.005, h * 0.12), mat(0xFFD166, { roughness: 0.4, metalness: 0.3 }), -0.02, d + 0.002, -h * 0.25)); return g; };
  P.openBook = (o = {}) => { const g = new (T().Group)(), w = o.w || 0.6, h = o.h || 0.42, page = o.page || W3.tex(`pg${o.seed || 1}`, 256, 256, (gg, ww, hh) => { gg.fillStyle = "#F3E3BC"; gg.fillRect(0, 0, ww, hh); gg.strokeStyle = "#8C6A50"; gg.lineWidth = 4; for (let i = 0; i < 9; i++) { gg.beginPath(); gg.moveTo(20, 30 + i * 24); gg.lineTo(ww - 20 - (i % 3) * 30, 30 + i * 24); gg.stroke(); } });
    [-1, 1].forEach((s) => { const pg = mesh(new (T().PlaneGeometry)(w / 2, h), new (T().MeshStandardMaterial)({ map: (s < 0 ? o.pageL : o.pageR) || page, roughness: 0.9, side: T().DoubleSide, emissive: o.glow ? 0xFFE9A8 : 0x000000, emissiveIntensity: o.glow || 0 }), s * w / 4, 0.03, 0); pg.rotation.x = -Math.PI / 2; pg.rotation.y = -s * 0.12; g.add(pg); });
    g.add(mesh(new (T().BoxGeometry)(w * 1.04, 0.025, h * 1.04), mat(o.cover || 0x6B3F2A), 0, 0.012, 0)); return g; };
  P.candle = (o = {}) => { const g = new (T().Group)(), s = o.s || 1;
    g.add(mesh(new (T().CylinderGeometry)(0.12 * s, 0.14 * s, 0.04 * s, 24), mat(0xE0B04A, { roughness: 0.4, metalness: 0.3 }), 0, 0.02 * s, 0));
    const body = mesh(new (T().CylinderGeometry)(0.05 * s, 0.055 * s, 0.32 * s, 20), mat(0xF7EEDC), 0, 0.2 * s, 0); g.add(body);
    const flame = mesh(new (T().SphereGeometry)(0.035 * s, 12, 10), new (T().MeshBasicMaterial)({ color: 0xFFC46A }), 0, 0.42 * s, 0); flame.scale.y = 1.8; flame.castShadow = false; g.add(flame);
    const light = o.light ? new (T().PointLight)(0xFFB45A, o.light, 4 * s, 2) : null; if (light) { light.position.set(0, 0.5 * s, 0); g.add(light); }
    return { group: g, flame, light, update(t, k = 1) { flame.visible = k > 0.01; flame.scale.set(k, 1.8 * k * (1 + 0.08 * Math.sin(t * 13 + s)), k); if (light) light.intensity = o.light * k * (1 + 0.06 * Math.sin(t * 11)); } }; };
  P.lantern = (o = {}) => { const g = new (T().Group)(), s = o.s || 1;
    if (o.hang !== false) g.add(mesh(new (T().CylinderGeometry)(0.01, 0.01, (o.cord || 0.6) * s, 6), mat(0x2A2440), 0, (0.3 + (o.cord || 0.6) / 2) * s, 0));
    g.add(mesh(new (T().ConeGeometry)(0.16 * s, 0.12 * s, 6), mat(0x3A2A20), 0, 0.26 * s, 0));
    const glass = mesh(new (T().CylinderGeometry)(0.12 * s, 0.12 * s, 0.3 * s, 6), new (T().MeshStandardMaterial)({ color: 0xFFD98A, emissive: 0xFFB45A, emissiveIntensity: 0.9, roughness: 0.3 }), 0, 0.06 * s, 0); glass.castShadow = false; g.add(glass);
    g.add(mesh(new (T().CylinderGeometry)(0.14 * s, 0.14 * s, 0.04 * s, 6), mat(0x3A2A20), 0, -0.1 * s, 0));
    const light = new (T().PointLight)(0xFFB45A, o.light === undefined ? 1.2 : o.light, 6 * s, 2); light.position.y = 0.06 * s; g.add(light); return { group: g, light }; };
  P.magicCircle = (o = {}) => { const m = new (T().Mesh)(new (T().PlaneGeometry)(o.r || 1.5, o.r || 1.5), new (T().MeshBasicMaterial)({ map: W3.texCircle(o.color || "#8FD0FF"), transparent: true, depthWrite: false, blending: T().AdditiveBlending, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return { mesh: m, update(t, k) { m.material.opacity = k * 0.9; m.rotation.z = t * (o.spin || 1.5); } }; };
  P.desk = (o = {}) => { const g = new (T().Group)(), w = o.w || 1.6, d = o.d || 0.7, h = o.h || 0.75, wm = new (T().MeshStandardMaterial)({ map: W3.texWood("#C9A27E", "#8C6A50", 11, [2, 1]), roughness: 0.8 });
    g.add(mesh(new (T().BoxGeometry)(w, 0.07, d), wm, 0, h, 0)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(mesh(new (T().BoxGeometry)(0.07, h, 0.07), mat(0xA9805C), a * (w / 2 - 0.08), h / 2, b * (d / 2 - 0.08)))); return g; };
  P.chair = (o = {}) => { const g = new (T().Group)(), m = mat(o.color || 0xA9805C); g.add(mesh(new (T().BoxGeometry)(0.45, 0.05, 0.45), m, 0, 0.45, 0)); g.add(mesh(new (T().BoxGeometry)(0.45, 0.5, 0.05), m, 0, 0.72, -0.2)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(mesh(new (T().BoxGeometry)(0.05, 0.45, 0.05), m, a * 0.19, 0.225, b * 0.19))); return g; };
  P.bookshelf = (o = {}) => { const g = new (T().Group)(), w = o.w || 1.8, h = o.h || 3.2, d = 0.45, r = W3.rng(o.seed || 21), wm = new (T().MeshStandardMaterial)({ map: W3.texWood("#7A5434", "#4E3420", 13, [1, 2]), roughness: 0.8 });
    g.add(mesh(new (T().BoxGeometry)(w, h, 0.05), wm, 0, h / 2, -d / 2)); [-1, 1].forEach((s) => g.add(mesh(new (T().BoxGeometry)(0.07, h, d), wm, s * w / 2, h / 2, 0)));
    const rows = o.rows || 5, cols = [0x7B5CD6, 0xC9583A, 0x3E8A65, 0x6B7FA6, 0xE0A93A, 0x8C5A3C, 0x5E45B5];
    for (let j = 0; j <= rows; j++) { const y = j * h / rows; g.add(mesh(new (T().BoxGeometry)(w, 0.05, d), wm, 0, y + 0.025, 0)); if (j === rows) break; let x = -w / 2 + 0.08; while (x < w / 2 - 0.12) { const bw = 0.06 + r() * 0.07, bh = h / rows * (0.62 + r() * 0.28); const b = mesh(new (T().BoxGeometry)(bw, bh, d * 0.8), mat(cols[Math.floor(r() * cols.length)], { roughness: 0.7 }), x + bw / 2, y + 0.05 + bh / 2, 0.02); if (r() < 0.12) b.rotation.z = 0.18; g.add(b); x += bw + 0.008; } }
    return g; };
  P.tree = (o = {}) => { const g = new (T().Group)(), s = o.s || 1; g.add(mesh(new (T().CylinderGeometry)(0.14 * s, 0.22 * s, 1.6 * s, 12), mat(0x6E5236), 0, 0.8 * s, 0));
    const leaf = mat(o.color || 0x5E9A4A, { roughness: 0.9 }); [[0, 2.1, 0, 0.95], [-0.45, 1.8, 0.1, 0.7], [0.48, 1.85, -0.05, 0.72], [0.05, 2.65, 0, 0.6]].forEach(([x, y, z, r]) => g.add(mesh(new (T().SphereGeometry)(r * s, 20, 14), leaf, x * s, y * s, z * s))); return g; };
  P.house = (o = {}) => { const g = new (T().Group)(), w = o.w || 2.4, h = o.h || 1.8;
    g.add(mesh(new (T().BoxGeometry)(w, h, w * 0.8), mat(o.wall || 0xE3C9A8), 0, h / 2, 0));
    const roof = mesh(new (T().ConeGeometry)(w * 0.82, h * 0.75, 4), mat(o.roof || 0xA0522D), 0, h + h * 0.37, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.85; g.add(roof);
    g.add(mesh(new (T().BoxGeometry)(0.5, 0.9, 0.05), mat(0x5A3D2B), 0, 0.45, w * 0.4 + 0.01));
    const win = mesh(new (T().BoxGeometry)(0.42, 0.38, 0.04), new (T().MeshStandardMaterial)({ color: 0xFFE9A8, emissive: 0xFFC46A, emissiveIntensity: o.lit || 0 }), w * 0.28, h * 0.62, w * 0.4 + 0.02); win.castShadow = false; g.add(win); return g; };
  P.banner = (o = {}) => { const g = new (T().Group)(), c = o.color || 0x6A4AA8; const cl = mesh(new (T().PlaneGeometry)(0.6, 1.2), mat(c, { side: T().DoubleSide }), 0, 0, 0); g.add(cl);
    const st = mesh(new (T().CircleGeometry)(0.13, 5), mat(0xFFD166, { side: T().DoubleSide, emissive: 0xFFD166, emissiveIntensity: 0.15 }), 0, 0.12, 0.01); st.rotation.z = Math.PI / 2; g.add(st); return g; };

  // 벽 날짜(지침 8, 1화 양식): 갈색 "<N> DAYS" 글자 + 오른쪽 눈금 4묶음. canvas 평면을 벽에 붙인다. update(k 글자 진행 0~1, tally 0~1)
  P.wallDays = (o = {}) => { const THREE = T(), c = document.createElement("canvas"); c.width = 1024; c.height = 512; const tex = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w || 3.2, (o.w || 3.2) / 2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, depthWrite: false })); m.receiveShadow = true;
    let last = "";
    return { mesh: m, update(k = 1, tally = 1) { const full = o.text || "3,651 DAYS", n = Math.round(full.length * W3.cl(k)), key = n + ":" + Math.round(tally * 16) + (document.fonts && document.fonts.check("800 150px Pretendard") ? "f" : "n"); if (key === last) return; /* 글꼴이 늦게 로드되면 다시 그린다 */ last = key; const g = c.getContext("2d"); g.clearRect(0, 0, 1024, 512);
      g.font = "800 150px Pretendard, sans-serif"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 12; g.strokeStyle = "#E3C9A8"; g.fillStyle = "#5A3D2B"; const s = full.slice(0, n); g.strokeText(s, 512, 190); g.fillText(s, 512, 190);
      g.strokeStyle = "#5A3D2B"; g.lineWidth = 12; g.lineCap = "round"; for (let gi = 0; gi < 4; gi++) { const on = W3.cl(tally * 4 - gi); if (on <= 0) continue; g.globalAlpha = on; const gx = 360 + gi * 100; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(gx + i * 18, 300); g.lineTo(gx + i * 18, 400); } g.moveTo(gx - 10, 388); g.lineTo(gx + 66, 312); g.stroke(); } g.globalAlpha = 1; tex.needsUpdate = true; } }; };

  // ---------- 장소 ----------
  // 모든 장소는 { group, update(t, o), spots: {이름: [x, z]}, cam: {이름: [pos, target]} } 를 돌려준다. scene 에 이미 넣어 준다.
  const PL = (W3.place = {});
  const floorPlane = (texture, size = 40, color) => { const f = new (T().Mesh)(new (T().PlaneGeometry)(size, size), new (T().MeshStandardMaterial)({ map: texture, color: color || 0xffffff, roughness: 0.9 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f; };
  const wall = (w, h, texture, x, y, z, ry = 0, color) => { const m = new (T().Mesh)(new (T().PlaneGeometry)(w, h), new (T().MeshStandardMaterial)({ map: texture, color: color || 0xffffff, roughness: 0.9 })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; return m; };

  // Adam 의 방(작은 오두막 방, 나무 벽·널빤지 바닥·보라 깔개·랜턴·책장·침대). o.night(밤), o.days("3,632 DAYS" 벽 날짜, 뒤 벽), o.window
  PL.room = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g);
    g.add(floorPlane(W3.texPlanks("#B08D6A", "#7A5A40", 5, [6, 6]), 14));
    const wt = W3.texPlanks("#C9A27E", "#8C6A50", 9, [3, 2]); g.add(wall(10, 6, wt, 0, 3, -3.2), wall(8, 6, wt, -4.2, 3, 0.8, Math.PI / 2), wall(8, 6, wt, 4.2, 3, 0.8, -Math.PI / 2));
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), mat(0x6A4AA8)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, 0.6); rug.scale.set(1.3, 0.75, 1); rug.receiveShadow = true; g.add(rug);
    const rim = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.25, 48), mat(0xFFD166)); rim.rotation.x = -Math.PI / 2; rim.position.set(0, 0.015, 0.6); rim.scale.set(1.3, 0.75, 1); g.add(rim);
    const shelf = P.bookshelf({ w: 1.4, h: 2.2, rows: 3, seed: 31 }); shelf.position.set(-3.3, 0, -2.8); g.add(shelf);
    const bed = new THREE.Group(); bed.add(mesh(new THREE.BoxGeometry(1.4, 0.45, 2.4), mat(0x8C6A50), 0, 0.22, 0), mesh(new THREE.BoxGeometry(1.3, 0.18, 2.2), mat(0xF3EAD8), 0, 0.53, 0.05), mesh(new THREE.BoxGeometry(1.32, 0.12, 1.4), mat(0x6B7FA6), 0, 0.64, 0.45), mesh(new THREE.BoxGeometry(0.7, 0.16, 0.4), mat(0xFFF8E7), 0, 0.7, -0.8)); bed.position.set(3.2, 0, -1.6); g.add(bed);
    const lan = P.lantern({ light: o.night ? 1.6 : 0.6, cord: 0.8 }); lan.group.position.set(2.6, 3.1, -1.6); g.add(lan.group);
    let days = null; if (o.days) { days = P.wallDays({ text: o.days, w: 3.6 }); days.mesh.position.set(0.4, 2.7, -3.18); g.add(days.mesh); }
    if (o.window) { const win = mesh(new THREE.BoxGeometry(1.4, 1.2, 0.05), new THREE.MeshStandardMaterial({ color: o.night ? 0x1E2A5A : 0xBFE3FF, emissive: o.night ? 0x1E2A5A : 0x8FD3FF, emissiveIntensity: 0.4 }), -2.8, 2.6, -3.15); g.add(win); }
    return { group: g, days, lantern: lan, spots: { center: [0, 0.6], wall: [-0.6, -2.2], bed: [3.2, -0.2] }, cam: { wide: [[0, 2.2, 7.5], [0, 1.6, -1]], wallClose: [[0.2, 2.0, 3.2], [0, 1.9, -3]] },
      update(t, u = {}) { if (days) days.update(u.daysK === undefined ? 1 : u.daysK, u.tally === undefined ? 1 : u.tally); } }; };

  // 왕립 마법학교 정문·안뜰(라벤더 돌 + 보라 지붕 탑 2개 + 금별 깃발 + 아치 나무 문 + 돌바닥). o.hour 0 아침 ~ 1 노을
  PL.academy = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g); const h = o.hour || 0;
    g.add(floorPlane(W3.texStone("#B8AFC2", "#8A84A0", 17, [10, 10]), 50));
    const st = new THREE.MeshStandardMaterial({ map: W3.texStone("#C9C2D6", "#8A84A0", 7, [3, 3]), roughness: 0.9 });
    g.add(mesh(new THREE.BoxGeometry(7, 6, 1), st, 0, 3, -8)); // 성벽
    const door = mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 32, 1, false, 0, Math.PI), mat(0x3A2A20), 0, 2.4, -7.45); door.rotation.set(Math.PI / 2, 0, Math.PI / 2); door.scale.set(1, 1, 1); g.add(door);
    g.add(mesh(new THREE.BoxGeometry(2.8, 2.4, 0.2), mat(0x3A2A20), 0, 1.2, -7.45));
    [-1, 1].forEach((s) => { g.add(mesh(new THREE.CylinderGeometry(0.95, 1.05, 8, 24), st, s * 3.6, 4, -7.4)); const roof = mesh(new THREE.ConeGeometry(1.3, 2.4, 24), mat(0x6A4AA8), s * 3.6, 9.2, -7.4); g.add(roof);
      g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), mat(0x22223B), s * 3.6, 11, -7.4)); const fl = mesh(new THREE.ConeGeometry(0.25, 0.6, 3), mat(0xFFD166, { emissive: 0xFFD166, emissiveIntensity: 0.2 }), s * 3.6 + 0.3, 11.3, -7.4); fl.rotation.z = -Math.PI / 2; g.add(fl);
      const bn = P.banner(); bn.position.set(s * 2.1, 4.2, -7.45); g.add(bn); });
    const sky = new THREE.Color().setHSL(0.6 - 0.55 * h, 0.5, 0.75 - 0.15 * h); scene.background = sky; scene.fog.color = sky;
    return { group: g, spots: { gate: [0, -4], left: [-2.5, 0], right: [2.5, 0] }, cam: { wide: [[0, 3.2, 13], [0, 3.6, -5]], mid: [[0, 2.2, 8], [0, 2.0, -3]], low: [[0, 1.0, 6], [0, 3.2, -6]] }, update() {} }; };

  // 교실·시험장(회벽 + 칠판 + 창문 빛 + 책상 줄 + 나무 바닥). o.board = ["줄1","줄2"] 칠판 글씨(분필), update(t,{boardK})
  PL.classroom = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g);
    g.add(floorPlane(W3.texPlanks("#B08D6A", "#8C6A50", 6, [8, 8]), 30));
    const wallTex = W3.tex("plaster", 256, 256, (gg, w, hh) => { const r = W3.rng(41); gg.fillStyle = "#E3DDCE"; gg.fillRect(0, 0, w, hh); for (let i = 0; i < 400; i++) { gg.fillStyle = `rgba(120,100,80,${(r() * 0.05).toFixed(3)})`; gg.fillRect(r() * w, r() * hh, 2, 2); } }, [4, 2]);
    g.add(wall(16, 7, wallTex, 0, 3.5, -4), wall(10, 7, wallTex, -6, 3.5, 1, Math.PI / 2));
    const bc = document.createElement("canvas"); bc.width = 1024; bc.height = 512; const btex = new THREE.CanvasTexture(bc);
    g.add(mesh(new THREE.BoxGeometry(4.6, 2.5, 0.12), mat(0x8C6A50), 0.6, 3.0, -3.94)); const board = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.2), new THREE.MeshStandardMaterial({ map: btex, roughness: 0.95 })); board.position.set(0.6, 3.0, -3.87); g.add(board);
    const win = mesh(new THREE.BoxGeometry(0.06, 2.0, 1.8), new THREE.MeshStandardMaterial({ color: 0xBFE3FF, emissive: 0x8FD3FF, emissiveIntensity: 0.5 }), -5.95, 3.0, -1.2); g.add(win);
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6), new THREE.MeshBasicMaterial({ color: 0xFFF3C4, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); shaft.position.set(-4.2, 2.2, -1.0); shaft.rotation.set(0, Math.PI / 2, -0.7); g.add(shaft);
    [[-2.8, -1.8], [2.8, -1.8], [-2.8, -0.2], [2.8, -0.2]].forEach(([x, z]) => { const d = P.desk({ w: 1.6, d: 0.6, h: 0.72 }); d.position.set(x, 0, z); g.add(d); });
    let last = ""; const drawBoard = (k) => { const lines = o.board || [], tot = lines.join("").length, n = Math.round(tot * W3.cl(k)), key = n + (document.fonts && document.fonts.check("700 84px Pretendard") ? "f" : "n"); if (key === last) return; last = key;
      const c = bc.getContext("2d"); c.fillStyle = "#2F4F3F"; c.fillRect(0, 0, 1024, 512); c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(0, 0, 1024, 512); c.fillStyle = "#F4F1E8"; c.font = "700 84px Pretendard, sans-serif"; let used = 0;
      lines.forEach((ln, i) => { const take = W3.cl(n - used, 0, ln.length); used += ln.length; if (take > 0) c.fillText(ln.slice(0, take), 60, 130 + i * 120); }); btex.needsUpdate = true; };
    drawBoard(1);
    return { group: g, spots: { front: [0.6, -2.6], row: [0, 0.6] }, cam: { wide: [[0, 2.4, 8], [0.3, 2.2, -2]] }, update(t, u = {}) { drawBoard(u.boardK === undefined ? 1 : u.boardK); } }; };

  // 도서관(높은 책장 벽 + 등불 + 긴 책상 + 고서 독서대 + 떠도는 먼지). o.dusk(따뜻하게 어둡게)
  PL.library = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g);
    g.add(floorPlane(W3.texPlanks("#8C6A50", "#5A3D2B", 8, [8, 8]), 40));
    for (let i = -3; i <= 3; i++) { const b = P.bookshelf({ w: 1.9, h: 4.4, rows: 6, seed: 50 + i }); b.position.set(i * 1.95, 0, -5); g.add(b); }
    [-1, 1].forEach((s) => { for (let j = 0; j < 3; j++) { const b = P.bookshelf({ w: 1.9, h: 4.4, rows: 6, seed: 70 + j + s * 5 }); b.position.set(s * 6.3, 0, -3 + j * 2.1); b.rotation.y = -s * Math.PI / 2; g.add(b); } });
    const table = P.desk({ w: 3.2, d: 1.1, h: 0.8 }); table.position.set(0, 0, -1.2); g.add(table);
    const stand = new THREE.Group(); stand.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.1, 12), mat(0x5A3D2B), 0, 0.55, 0)); const top = mesh(new THREE.BoxGeometry(0.8, 0.05, 0.6), mat(0x5A3D2B), 0, 1.12, 0); top.rotation.x = 0.35; stand.add(top);
    const tome = P.openBook({ w: 0.74, h: 0.52, seed: 3, cover: 0x4A2F20, pageL: o.pageL, pageR: o.pageR, glow: o.tomeGlow }); tome.position.set(0, 1.17, 0.02); tome.rotation.x = 0.35; stand.add(tome); stand.position.set(1.9, 0, 0.2); g.add(stand);
    const l1 = P.lantern({ light: o.dusk ? 1.8 : 1.1, cord: 1.4 }); l1.group.position.set(-1.2, 3.6, -1.2); g.add(l1.group);
    const l2 = P.lantern({ light: o.dusk ? 1.4 : 0.8, cord: 1.4 }); l2.group.position.set(2.2, 3.6, 0.4); g.add(l2.group);
    const R = W3.rng(77), N = 60, pos = new Float32Array(N * 3), seeds = []; for (let i = 0; i < N; i++) seeds.push([R() * 10 - 5, R() * 4 + 0.3, R() * 6 - 4, R() * 6]);
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xFFE9A8, size: 0.04, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); g.add(dust);
    return { group: g, tome, stand, spots: { table: [0, 0.2], stand: [1.9, 1.2] }, cam: { wide: [[0, 2.6, 8], [0, 2.0, -2]], tome: [[1.9, 2.1, 1.6], [1.9, 1.15, 0.2]] },
      update(t) { seeds.forEach((s, i) => { pos[i * 3] = s[0] + Math.sin(t * 0.3 + s[3]) * 0.3; pos[i * 3 + 1] = s[1] + Math.sin(t * 0.2 + s[3] * 2) * 0.2; pos[i * 3 + 2] = s[2]; }); dg.attributes.position.needsUpdate = true; } }; };

  // 마을 길(흙길 + 집 3채 + 나무 + 먼 언덕). o.hour 0 낮 ~ 1 노을 ~ 2 밤(창문 불)
  PL.village = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g); const h = o.hour || 0;
    g.add(floorPlane(W3.tex("grass", 256, 256, (gg, w, hh) => { const r = W3.rng(61); gg.fillStyle = "#7FAF5A"; gg.fillRect(0, 0, w, hh); for (let i = 0; i < 500; i++) { gg.fillStyle = r() < 0.5 ? "#6E9E4E" : "#8FBF66"; gg.fillRect(r() * w, r() * hh, 3, 6); } }, [20, 20]), 80));
    const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 60), mat(0xC9A97E)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -10); path.receiveShadow = true; g.add(path);
    [[-3.4, -6, 0.5, 0xE3C9A8, 0xA0522D], [3.6, -9, -0.5, 0xEDE0C8, 0x8C5A3C], [-3.8, -14, 0.4, 0xD9C2A0, 0x6A4AA8]].forEach(([x, z, ry, wc, rc]) => { const ho = P.house({ wall: wc, roof: rc, lit: h > 1.4 ? 0.9 : 0 }); ho.position.set(x, 0, z); ho.rotation.y = ry; g.add(ho); });
    [[-2.6, -2.5], [2.8, -4], [-5, -10], [5, -14]].forEach(([x, z], i) => { const tr = P.tree({ s: 0.9 + (i % 2) * 0.2 }); tr.position.set(x, 0, z); g.add(tr); });
    [[0, -40, 18], [-20, -38, 14], [22, -36, 16]].forEach(([x, z, r]) => { const hl = mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x6E9E5E), x, -2, z); hl.castShadow = false; g.add(hl); });
    const sky = h < 1 ? new THREE.Color(0x9FD4F0).lerp(new THREE.Color(0xFFB067), h) : new THREE.Color(0xFFB067).lerp(new THREE.Color(0x2A2450), h - 1); scene.background = sky; scene.fog.color = sky;
    return { group: g, spots: { road: [0, 0], gate: [-2.2, -4] }, cam: { wide: [[0, 3.0, 10], [0, 2.2, -5]], mid: [[0, 2.0, 6], [0, 1.6, -2]] }, update() {} }; };

  // 숲길(나무 둘레 + 흙길 + 덤불 + 안개). o.night(밤, 반딧불)
  PL.forest = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g);
    g.add(floorPlane(W3.tex("moss", 256, 256, (gg, w, hh) => { const r = W3.rng(81); gg.fillStyle = "#4E7A3E"; gg.fillRect(0, 0, w, hh); for (let i = 0; i < 500; i++) { gg.fillStyle = r() < 0.5 ? "#3E6A32" : "#5E8A4A"; gg.fillRect(r() * w, r() * hh, 4, 4); } }, [16, 16]), 80));
    const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 60), mat(0x8C6A4A)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -12); path.receiveShadow = true; g.add(path);
    const R = W3.rng(91); for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1, tr = P.tree({ s: 1 + R() * 0.6, color: R() < 0.5 ? 0x3E6A32 : 0x4E7A3E }); tr.position.set(side * (2.2 + R() * 4), 0, -i * 1.6 + 2); g.add(tr); }
    const bushes = []; for (let i = 0; i < 6; i++) { const b = mesh(new THREE.SphereGeometry(0.5 + R() * 0.3, 16, 12), mat(0x3E6A32), (i % 2 ? 1 : -1) * (1.6 + R()), 0.35, -i * 2.2); g.add(b); bushes.push(b); }
    if (o.night) { scene.background = new THREE.Color(0x101A2A); scene.fog.color = new THREE.Color(0x101A2A); }
    return { group: g, bushes, spots: { path: [0, 0], bush: [1.8, -2.2] }, cam: { wide: [[0, 2.0, 7], [0, 1.6, -4]] }, update() {} }; };


  // ===== S1 EP.20 'The Spell That Doesn't Exist Yet' (2026-11-26) 추가 =====
  // 고서 쪽 텍스처: kind "text"(글줄) · "circle"(갈색 잉크 마법진 + 룬) · "sign"(글줄 + 큰 서명 + 날짜). o.sign, o.date
  W3.texPage = (kind = "text", o = {}) => W3.tex(`page-${kind}-${o.sign || ""}-${o.date || ""}`, 512, 704, (g, w, h) => {
    const r = W3.rng(kind.length * 97 + 5); g.fillStyle = "#EAD6A6"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,80,40,${(r() * 0.06).toFixed(3)})`; g.fillRect(r() * w, r() * h, 3, 3); }
    const grd = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.8); grd.addColorStop(0, "rgba(0,0,0,0)"); grd.addColorStop(1, "rgba(90,58,30,0.35)"); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#6A4A2A"; g.lineCap = "round";
    const lines = (y0, n) => { g.lineWidth = 6; for (let i = 0; i < n; i++) { const y = y0 + i * 40; g.beginPath(); g.moveTo(50, y); for (let x = 50; x < w - 60 - (i % 3) * 40; x += 30) g.lineTo(x + 30, y + Math.sin(x * 0.2 + i) * 3); g.stroke(); } };
    if (kind === "text") lines(70, 14);
    if (kind === "circle") { const cx = w / 2, cy = h * 0.5, R = 190; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R * 0.82, 0, 7); g.stroke();
      g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8); } g.closePath(); g.stroke();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.save(); g.translate(cx + Math.cos(a) * R * 0.91, cy + Math.sin(a) * R * 0.91); g.rotate(a + Math.PI / 2); g.lineWidth = 4; g.beginPath(); g.moveTo(-10, -8); g.lineTo(0, 8); g.lineTo(10, -8); g.stroke(); g.restore(); }
      lines(40, 1); lines(h - 70, 1); }
    if (kind === "sign") { lines(70, 7); g.fillStyle = "#4A2F1A"; g.font = "italic 800 150px Georgia, serif"; g.textAlign = "right"; g.fillText(o.sign || "— A.", w - 60, h - 190); g.font = "700 46px Georgia, serif"; g.fillText(o.date || "", w - 60, h - 100); }
  });
  // 넘어가는 한 장: 책등(x=0)을 축으로 0(오른쪽에 펼침) → 1(왼쪽으로 넘어감). update(k)
  W3.prop.flipPage = (o = {}) => { const THREE = T(), pivot = new THREE.Group(), w = o.w || 0.37, h = o.h || 0.52;
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: o.front || W3.texPage("text"), roughness: 0.9, side: THREE.FrontSide })); front.position.x = w / 2; front.rotation.x = -Math.PI / 2;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: o.back || W3.texPage("text"), roughness: 0.9, side: THREE.FrontSide })); back.position.x = w / 2; back.rotation.x = Math.PI / 2; back.rotation.z = Math.PI;
    pivot.add(front, back); pivot.position.y = 0.035;
    return { group: pivot, update(k) { const kk = W3.ss(0, 1, k); pivot.rotation.z = Math.PI * kk; pivot.position.y = 0.035 + Math.sin(Math.PI * kk) * 0.02; } }; };
  // 기억 속 공간(전생 회상): 짙은 보라 허공 + 바닥의 빛나는 마법진 + 세로로 선 큰 마법진 + 떠도는 빛 입자. update(t, {k})
  W3.place.memory = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g); const col = o.color || "#B9A9F5";
    scene.background = new THREE.Color(0x140E2A); scene.fog.color = new THREE.Color(0x140E2A);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x1E163A, roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const ground = W3.prop.magicCircle({ r: 5, color: col, spin: 0.2 }); g.add(ground.mesh);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: W3.texCircle(col), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); wall.position.set(0, 3.4, -3.5); g.add(wall);
    const R = W3.rng(123), N = 90, pos = new Float32Array(N * 3), seeds = []; for (let i = 0; i < N; i++) seeds.push([R() * 12 - 6, R() * 6, R() * 8 - 6, R() * 6]);
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: new THREE.Color(col), size: 0.07, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })));
    const light = new THREE.PointLight(new THREE.Color(col), 1.4, 12, 2); light.position.set(0, 2.5, -1); g.add(light);
    return { group: g, wall, ground, light, spots: { center: [0, 0] }, cam: { wide: [[0, 2.2, 7], [0, 2.4, -2]] },
      update(t, u = {}) { const k = u.k === undefined ? 1 : u.k; ground.update(t, 0.6 * k); wall.material.opacity = 0.85 * k; wall.rotation.z = -t * 0.3; light.intensity = 1.4 * k;
        seeds.forEach((s2, i) => { pos[i * 3] = s2[0] + Math.sin(t * 0.4 + s2[3]) * 0.4; pos[i * 3 + 1] = (s2[1] + t * 0.35) % 6; pos[i * 3 + 2] = s2[2]; }); pg.attributes.position.needsUpdate = true; } }; };
  root.W3 = W3;
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.21 'Grandpa's Recommendation' (2026-11-27) 추가: Oren 의 오두막 · 추천서 · 마법사 배지 · 깃펜 · 벤치 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, mat = W3.mat, mesh = W3.mesh, P = W3.prop, PL = W3.place;
  // 추천서 텍스처: o.lines(채워진 잉크 줄 수 0~7), o.last(마지막 줄 문구 보이기), o.glow(마지막 줄 금빛 밑칠 0~1, 4단계 캐시)
  W3.texLetter = (o = {}) => { const n = o.lines === undefined ? 7 : o.lines, gl = Math.round((o.glow || 0) * 4);
    return W3.tex(`letter-${n}-${o.last ? 1 : 0}-${gl}`, 512, 704, (g, w, h) => {
      const r = W3.rng(211); g.fillStyle = "#F4E8CC"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(120,80,40,${(r() * 0.05).toFixed(3)})`; g.fillRect(r() * w, r() * h, 3, 3); }
      g.strokeStyle = "#B8945A"; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44); g.lineWidth = 2; g.strokeRect(34, 34, w - 68, h - 68);
      g.fillStyle = "#6A4AA8"; g.font = "800 40px Georgia, serif"; g.textAlign = "center"; g.fillText("RECOMMENDATION", w / 2, 96);
      g.strokeStyle = "#D9C49A"; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const y = 150 + i * 44; g.beginPath(); g.moveTo(60, y); g.lineTo(w - 60, y); g.stroke(); }
      g.strokeStyle = "#3A2A4A"; g.lineCap = "round"; g.lineWidth = 5;
      for (let i = 0; i < Math.min(7, n); i++) { const y = 144 + i * 44, end = w - 70 - ((i * 37) % 90); g.beginPath(); g.moveTo(64, y); for (let x = 64; x < end; x += 22) g.lineTo(x + 22, y + Math.sin(x * 0.25 + i * 2) * 4 - ((x / 22) % 3 === 0 ? 5 : 0)); g.stroke(); }
      if (o.last) { if (gl) { const grd = g.createLinearGradient(0, 470, 0, 600); grd.addColorStop(0, "rgba(255,209,102,0)"); grd.addColorStop(0.5, `rgba(255,209,102,${(0.18 * gl).toFixed(2)})`); grd.addColorStop(1, "rgba(255,209,102,0)"); g.fillStyle = grd; g.fillRect(40, 462, w - 80, 150); }
        g.fillStyle = "#2E1E3A"; g.font = "italic 700 50px Georgia, serif"; g.textAlign = "center"; g.fillText("This child reminds me", w / 2, 520); g.fillText("of my disciple.", w / 2, 580); }
      if (n >= 7) { g.fillStyle = "#3A2A4A"; g.font = "italic 700 44px Georgia, serif"; g.textAlign = "right"; g.fillText("— Oren", w - 70, 660); }
    }); };
  // 추천서 한 장(얇은 판): 앞면 텍스처를 set(o) 로 바꾼다. 크기 w×h, 세워 들거나 눕혀 쓴다(로컬 +z 가 앞면).
  P.letter = (o = {}) => { const THREE = T(), w = o.w || 0.36, h = o.h || 0.5, m = new THREE.MeshStandardMaterial({ map: W3.texLetter(o), roughness: 0.9, side: THREE.FrontSide });
    const g = new THREE.Group(), front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(0xE8D8B4, { side: THREE.BackSide }));
    front.castShadow = true; g.add(front, back); let key = "";
    return { group: g, set(oo) { const k = JSON.stringify(oo); if (k === key) return; key = k; m.map = W3.texLetter(oo); m.needsUpdate = true; } }; };
  // 낡은 은빛 마법사 배지: 은 원판 + 금별 + 짙은 보라 리본 두 갈래. s 배율, shine(0~1 반짝임)
  P.badge = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1;
    const silver = mat(0xD9DEE8, { roughness: 0.4, metalness: 0.15, emissive: 0x30343C, emissiveIntensity: 0.4 }), gold = mat(0xFFD166, { roughness: 0.35, metalness: 0.5, emissive: 0xFFD166, emissiveIntensity: 0.1 });
    const disc = mesh(new THREE.CylinderGeometry(0.11 * s, 0.11 * s, 0.022 * s, 40), silver); disc.rotation.x = Math.PI / 2; g.add(disc);
    const rim = mesh(new THREE.TorusGeometry(0.11 * s, 0.012 * s, 10, 40), mat(0xAAB0BE, { roughness: 0.4, metalness: 0.15 })); g.add(rim);
    const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? 0.032 : 0.075) * s; star[i ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr); }
    const st = mesh(new THREE.ExtrudeGeometry(star, { depth: 0.01 * s, bevelEnabled: false }), gold, 0, 0, 0.011 * s); g.add(st);
    [-1, 1].forEach((k) => { const rb = mesh(new THREE.BoxGeometry(0.05 * s, 0.14 * s, 0.006 * s), mat(0x4A3A7A), k * 0.04 * s, -0.15 * s, -0.004 * s); rb.rotation.z = k * 0.25; g.add(rb); });
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.02 * s, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0 })); glint.position.set(0.05 * s, 0.05 * s, 0.03 * s); g.add(glint);
    return { group: g, update(t, shine = 0) { glint.material.opacity = W3.cl(shine); glint.scale.setScalar(0.5 + 1.5 * shine); } }; };
  // 깃펜: 흰 깃(납작한 잎 모양) + 금색 펜촉. 펜촉 끝이 원점, 깃은 +y 쪽
  P.quill = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1;
    g.add(mesh(new THREE.ConeGeometry(0.008 * s, 0.05 * s, 10), mat(0xE0B04A, { metalness: 0.5, roughness: 0.4 }), 0, 0.025 * s, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.004 * s, 0.006 * s, 0.32 * s, 8), mat(0xEDE6D6), 0, 0.2 * s, 0));
    const f = mesh(new THREE.SphereGeometry(0.05 * s, 16, 12), mat(0xFFFDF6, { roughness: 0.9 }), 0, 0.25 * s, 0); f.scale.set(0.45, 2.4, 0.12); g.add(f);
    return g; };
  // 나무 벤치(2인용): 등받이 + 다리. 앉는 면 높이 0.45
  P.bench = (o = {}) => { const THREE = T(), g = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ map: W3.texWood("#A9805C", "#6E4A30", 17, [2, 1]), roughness: 0.85 }), w = o.w || 1.8;
    g.add(mesh(new THREE.BoxGeometry(w, 0.07, 0.5), wm, 0, 0.45, 0), mesh(new THREE.BoxGeometry(w, 0.32, 0.05), wm, 0, 0.78, -0.24));
    [-1, 1].forEach((k) => { g.add(mesh(new THREE.BoxGeometry(0.07, 0.45, 0.07), mat(0x6E4A30), k * (w / 2 - 0.1), 0.22, 0.18), mesh(new THREE.BoxGeometry(0.07, 0.95, 0.07), mat(0x6E4A30), k * (w / 2 - 0.1), 0.47, -0.22)); });
    return g; };
  // Oren 의 오두막(따뜻한 돌벽 + 짙은 널빤지 바닥 + 벽난로 불빛 + 둥근 창 + 나무 탁자·촛불 + 선반 병들 + 회청 깔개). o.night(창이 어둡고 불빛 위주)
  PL.cottage = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: W3.texPlanks("#8C6A50", "#5A3D2B", 23, [6, 6]), roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const sm = new THREE.MeshStandardMaterial({ map: W3.texStone("#D9C2A0", "#A08060", 29, [3, 2]), roughness: 0.95 });
    const wallM = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sm); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); };
    wallM(10, 6, 0, 3, -3.2, 0); wallM(8, 6, -4.2, 3, 0.8, Math.PI / 2); wallM(8, 6, 4.2, 3, 0.8, -Math.PI / 2);
    // 천장 들보
    [-1.5, 0.5, 2.5].forEach((z) => g.add(mesh(new THREE.BoxGeometry(8.4, 0.22, 0.22), mat(0x5A3D2B), 0, 4.6, z)));
    // 벽난로(왼쪽 뒤)
    const hx = -2.6, hz = -2.85; g.add(mesh(new THREE.BoxGeometry(1.8, 1.5, 0.6), new THREE.MeshStandardMaterial({ map: W3.texStone("#8A7A6A", "#5A4A3A", 31, [2, 2]), roughness: 0.95 }), hx, 0.75, hz));
    g.add(mesh(new THREE.BoxGeometry(2.0, 0.14, 0.75), mat(0x6E4A30), hx, 1.55, hz + 0.05), mesh(new THREE.BoxGeometry(1.1, 3.2, 0.5), new THREE.MeshStandardMaterial({ map: W3.texStone("#8A7A6A", "#5A4A3A", 31, [1, 3]), roughness: 0.95 }), hx, 3.2, hz - 0.05));
    const mouth = mesh(new THREE.BoxGeometry(1.0, 0.75, 0.05), mat(0x1E1410), hx, 0.5, hz + 0.31); g.add(mouth);
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 16), new THREE.MeshBasicMaterial({ color: 0xFFB45A })); fire.position.set(hx, 0.38, hz + 0.4); g.add(fire);
    const fire2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 12), new THREE.MeshBasicMaterial({ color: 0xFFE29A })); fire2.position.set(hx + 0.12, 0.33, hz + 0.45); g.add(fire2);
    const fl2 = new THREE.PointLight(0xFF9A4A, 1.3, 7, 2); fl2.position.set(hx, 0.7, hz + 0.9); g.add(fl2);
    // 둥근 창(오른쪽 뒤)
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.MeshStandardMaterial({ color: o.night ? 0x1E2A5A : 0xFFE2B0, emissive: o.night ? 0x1E2A5A : 0xFFC98A, emissiveIntensity: o.night ? 0.3 : 0.55 })); win.position.set(2.2, 2.6, -3.17); g.add(win);
    const wf = mesh(new THREE.TorusGeometry(0.64, 0.06, 10, 40), mat(0x6E4A30), 2.2, 2.6, -3.15); g.add(wf); g.add(mesh(new THREE.BoxGeometry(1.24, 0.05, 0.05), mat(0x6E4A30), 2.2, 2.6, -3.14), mesh(new THREE.BoxGeometry(0.05, 1.24, 0.05), mat(0x6E4A30), 2.2, 2.6, -3.14));
    // 선반 + 병
    g.add(mesh(new THREE.BoxGeometry(1.6, 0.06, 0.3), mat(0x6E4A30), 0.2, 2.3, -3.05)); [[-0.35, 0x6B7FA6], [0, 0x3E8A65], [0.3, 0xC9583A], [0.6, 0xE0A93A]].forEach(([x, c], i) => g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22 + (i % 2) * 0.08, 16), mat(c, { roughness: 0.4 }), 0.2 + x, 2.45 + (i % 2) * 0.04, -3.02)));
    // 깔개 + 탁자 + 의자 + 촛불
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), mat(0x6B7FA6)); rug.rotation.x = -Math.PI / 2; rug.scale.set(1.3, 0.8, 1); rug.position.set(0.4, 0.01, 0.2); rug.receiveShadow = true; g.add(rug);
    const desk = P.desk({ w: 1.5, d: 0.8, h: 0.78 }); desk.position.set(0.4, 0, -0.6); g.add(desk);
    const chair = P.chair({}); chair.position.set(0.4, 0, 0.15); chair.rotation.y = Math.PI; g.add(chair);
    const candle = P.candle({ s: 0.8, light: 0.9 }); candle.group.position.set(-0.1, 0.815, -0.75); g.add(candle.group);
    const ink = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 16), mat(0x22223B, { roughness: 0.3 }), 0.85, 0.855, -0.75); g.add(ink);
    scene.background = new THREE.Color(0x2A1C14); scene.fog.color = new THREE.Color(0x2A1C14);
    return { group: g, desk, chair, candle, deskTop: [0.4, 0.815, -0.6], spots: { desk: [0.4, 0.15], hearth: [-2.6, -1.8] }, cam: { wide: [[0.6, 2.4, 6.5], [0, 1.4, -1.5]], desk: [[1.6, 1.8, 1.6], [0.35, 0.9, -0.55]] },
      update(t) { candle.update(t, 1); const f = 1 + 0.08 * Math.sin(t * 9) + 0.05 * Math.sin(t * 23); fire.scale.set(1, f, 1); fire2.scale.set(1, 2 - f, 1); fl2.intensity = 1.3 * f; } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.22 'Red Eyes in the Forest' (2026-11-30) 추가: 아기 토끼(붉은 눈) · 발자국 자국 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, mat = W3.mat, mesh = W3.mesh, P = W3.prop;
  // 길 잃은 아기 토끼(숲 동물 소품, 표정 없음): 하얀 털 몸·머리·긴 귀 둘(안쪽 분홍)·솜꼬리·붉은 눈(빛남)·분홍 코. 앞 = +z, 바닥 y=0, 키 약 0.5·s
  // update(t, {ear 0~1 귀 쫑긋, glow 0~1 눈 빛, hop 0~1 뛰어오름 높이, twitch 코 씰룩})
  P.bunny = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1, body = new THREE.Group(); g.add(body);
    const fur = mat(0xFAF7F2, { roughness: 0.95 }), pink = mat(0xF4A7B4, { roughness: 0.9 });
    const b = mesh(new THREE.SphereGeometry(0.17 * s, 32, 24), fur, 0, 0.16 * s, -0.02 * s); b.scale.set(1, 0.9, 1.15); body.add(b);
    const head = new THREE.Group(); head.position.set(0, 0.3 * s, 0.12 * s); body.add(head);
    const h = mesh(new THREE.SphereGeometry(0.12 * s, 32, 24), fur); h.scale.set(1, 0.95, 1); head.add(h);
    [-1, 1].forEach((k) => { const ck = mesh(new THREE.SphereGeometry(0.05 * s, 16, 12), fur, k * 0.07 * s, -0.04 * s, 0.05 * s); head.add(ck); });
    const ears = [-1, 1].map((k) => { const e = new THREE.Group(); e.position.set(k * 0.05 * s, 0.08 * s, -0.02 * s); head.add(e);
      const outer = mesh(new THREE.SphereGeometry(0.045 * s, 16, 12), fur, 0, 0.13 * s, 0); outer.scale.set(0.8, 3.2, 0.45); e.add(outer);
      const inner = mesh(new THREE.SphereGeometry(0.03 * s, 12, 10), pink, 0, 0.13 * s, 0.014 * s); inner.scale.set(0.7, 3.0, 0.3); e.add(inner); return e; });
    const eyeM = new THREE.MeshStandardMaterial({ color: 0xC81E32, emissive: 0xE0283C, emissiveIntensity: 0.4, roughness: 0.3 });
    [-1, 1].forEach((k) => { const ey = mesh(new THREE.SphereGeometry(0.026 * s, 16, 12), eyeM, k * 0.065 * s, 0.025 * s, 0.095 * s); ey.castShadow = false; head.add(ey);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.008 * s, 8, 6), new THREE.MeshBasicMaterial({ color: 0xFFFFFF })); hl.position.set(k * 0.065 * s - 0.008 * s, 0.035 * s, 0.118 * s); head.add(hl); });
    const nose = mesh(new THREE.SphereGeometry(0.015 * s, 12, 10), pink, 0, -0.02 * s, 0.118 * s); head.add(nose);
    const tail = mesh(new THREE.SphereGeometry(0.06 * s, 16, 12), fur, 0, 0.14 * s, -0.2 * s); body.add(tail);
    [-1, 1].forEach((k) => { const f = mesh(new THREE.SphereGeometry(0.05 * s, 16, 12), fur, k * 0.08 * s, 0.03 * s, 0.1 * s); f.scale.set(0.8, 0.5, 1.4); body.add(f); });
    return { group: g, head, ears, update(t, u = {}) { const ear = u.ear === undefined ? 1 : u.ear; ears.forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * (0.5 - 0.35 * ear); e.rotation.x = -0.6 * (1 - ear); });
      eyeM.emissiveIntensity = 0.15 + 0.6 * (u.glow || 0); body.position.y = (u.hop || 0) * 0.35 * s; nose.position.y = -0.02 * s + 0.004 * s * Math.sin(t * 25) * (u.twitch === undefined ? 1 : u.twitch); } }; };
  // 발자국 자국(바닥에 찍힌 흙 자국): kind "human"(큰 신발, 좌우 번갈아) | "bunny"(작은 앞발2·뒷발2 묶음). n 개, 간격 step, 방향 +z → -z 로 이어짐. update(k 0~1 앞에서부터 드러남)
  W3.texPrint = (kind) => W3.tex(`print-${kind}`, 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(40,28,20,0.85)";
    if (kind === "human") { g.beginPath(); g.ellipse(128, 92, 52, 70, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 196, 40, 46, 0, 0, 7); g.fill(); g.fillStyle = "rgba(40,28,20,0.4)"; g.fillRect(92, 140, 72, 20); }
    else { [[100, 60, 16, 22], [156, 60, 16, 22], [96, 170, 22, 44], [160, 170, 22, 44]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }); } });
  P.footprints = (o = {}) => { const THREE = T(), g = new THREE.Group(), kind = o.kind || "human", n = o.n || 8, step = o.step || (kind === "human" ? 0.75 : 0.35), size = o.size || (kind === "human" ? 0.42 : 0.2);
    const tex = W3.texPrint(kind), list = [];
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.62, size), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 1, opacity: 0 }));
      m.rotation.x = -Math.PI / 2; m.position.set(kind === "human" ? (i % 2 ? 0.16 : -0.16) : 0, 0.012 + i * 0.0005, -i * step); m.receiveShadow = true; g.add(m); list.push(m); }
    return { group: g, list, update(k = 1) { list.forEach((m, i) => { m.material.opacity = 0.9 * W3.cl(k * n - i); }); } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.23 'The Calendar Is Wrong' (2026-12-02) 추가: 미래 일기장 쪽 · 함박눈 · 눈 덮개 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, P = W3.prop;
  // 미래 일기장 쪽 텍스처(openBook 의 pageL/pageR 로 쓴다): 맨 위 'FUTURE', 줄마다 'DAY n — 사건'. o.mark(금빛 밑줄 칠 줄 번호), o.strike(붉은 줄 긋기 0~1, mark 줄에), 4단계 캐시
  W3.texJournal = (o = {}) => { const rows = o.rows || [["DAY 30", "EXAM"], ["DAY 41", "STORM"], ["DAY 57", "FESTIVAL"], ["DAY 90", "FIRST SNOW"], ["DAY 99", "FLOOD"]];
    const mk = o.mark === undefined ? -1 : o.mark, st = Math.round((o.strike || 0) * 4);
    return W3.tex(`journal-${rows.map((r) => r.join(":")).join("|")}-${mk}-${st}`, 512, 704, (g, w, h) => {
      const r = W3.rng(233); g.fillStyle = "#F3E3BC"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(120,80,40,${(r() * 0.05).toFixed(3)})`; g.fillRect(r() * w, r() * h, 3, 3); }
      g.fillStyle = "#6A4AA8"; g.font = "800 58px Georgia, serif"; g.textAlign = "center"; g.fillText("FUTURE", w / 2, 92);
      g.strokeStyle = "#B8945A"; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 116); g.lineTo(w - 60, 116); g.stroke();
      rows.forEach(([d, e], i) => { const y = 200 + i * 104;
        if (i === mk) { const grd = g.createLinearGradient(0, y - 50, 0, y + 30); grd.addColorStop(0, "rgba(255,209,102,0)"); grd.addColorStop(0.6, "rgba(255,209,102,0.7)"); grd.addColorStop(1, "rgba(255,209,102,0)"); g.fillStyle = grd; g.fillRect(36, y - 52, w - 72, 84); }
        g.textAlign = "left"; g.fillStyle = "#3A2A4A"; g.font = "800 44px Georgia, serif"; g.fillText(d, 50, y); g.font = "italic 700 38px Georgia, serif"; g.textAlign = "right"; g.fillText(e, w - 46, y);
        if (i === mk && st) { g.strokeStyle = "#C0303A"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(44, y - 14); g.lineTo(44 + (w - 88) * st / 4, y - 18); g.stroke(); } });
    }); };
  // 함박눈: 상자(w×h×d, 가운데 o.at) 안에서 내리는 눈송이(Points). 닫힌 식: 높이 = h - (속도·t + 씨앗) mod h, 좌우 흔들림 sin. update(t, k) k = 불투명도
  P.snow = (o = {}) => { const THREE = T(), n = o.n || 900, w = o.w || 14, h = o.h || 7, d = o.d || 14, at = o.at || [0, 0, 0], R = W3.rng(o.seed || 241), sd = [];
    for (let i = 0; i < n; i++) sd.push([R() * w - w / 2, R() * h, R() * d - d / 2, 0.6 + R() * 0.6, R() * 6.28]);
    const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dot = W3.tex("snowdot", 64, 64, (g, ww) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.clearRect(0, 0, ww, ww); g.fillStyle = gr; g.fillRect(0, 0, ww, ww); });
    const m = new THREE.PointsMaterial({ map: dot, color: o.color || 0xFFFFFF, size: o.size || 0.09, transparent: true, depthWrite: false, opacity: 0 }), pts = new THREE.Points(geo, m); pts.position.set(at[0], at[1], at[2]); pts.frustumCulled = false;
    const sp = o.speed || 0.7;
    return { points: pts, update(t, k = 1) { m.opacity = k; sd.forEach((s, i) => { const y = h - ((s[1] + t * sp * s[3]) % h); pos[i * 3] = s[0] + Math.sin(t * 0.9 + s[4]) * 0.25; pos[i * 3 + 1] = y; pos[i * 3 + 2] = s[2] + Math.cos(t * 0.7 + s[4]) * 0.15; }); geo.attributes.position.needsUpdate = true; } }; };
  // 눈 덮개: 땅 위에 깔리는 흰 판(가장자리 얼룩). r(반지름), update(k) k = 덮인 정도(불투명도). 발자국은 이 위(y 0.03)에 둔다.
  P.snowCover = (o = {}) => { const THREE = T(), r = o.r || 30, tex = W3.tex("snowcover", 256, 256, (g, w, h) => { const R = W3.rng(251); g.fillStyle = "#F4F7FF"; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = R() < 0.5 ? "rgba(200,212,240,0.35)" : "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(R() * w, R() * h, 2 + R() * 6, 0, 7); g.fill(); } }, [r / 2, r / 2]);
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, transparent: true, opacity: 0, depthWrite: false }), pl = new THREE.Mesh(new THREE.CircleGeometry(r, 64), m); pl.rotation.x = -Math.PI / 2; pl.position.y = 0.02; pl.receiveShadow = true; pl.renderOrder = -1;
    return { mesh: pl, update(k = 1) { m.opacity = k; } }; };
  // 창밖 풍경판: 방의 창(W3.place.room window) 앞에 덧대는 흐린 하늘 판 + 먼 지붕 실루엣. 눈송이가 잘 보이게. w×h, o.color(하늘), o.roof(실루엣)
  P.windowView = (o = {}) => { const THREE = T(), w = o.w || 1.36, h = o.h || 1.16, sky = o.color || "#8E9CBC", roof = o.roof || "#5E6A88";
    const tex = W3.tex(`winview${sky}${roof}`, 256, 220, (g, ww, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, sky); gr.addColorStop(1, "#C9D3E6"); g.fillStyle = gr; g.fillRect(0, 0, ww, hh);
      g.fillStyle = roof; [[20, 150, 70], [110, 165, 60], [180, 140, 80]].forEach(([x, y, s]) => { g.beginPath(); g.moveTo(x, hh); g.lineTo(x, y); g.lineTo(x + s / 2, y - s * 0.45); g.lineTo(x + s, y); g.lineTo(x + s, hh); g.fill(); });
      g.fillStyle = "#EEF2FA"; g.fillRect(0, hh - 22, ww, 22); g.strokeStyle = "#6E4A30"; g.lineWidth = 8; g.strokeRect(4, 4, ww - 8, hh - 8); g.beginPath(); g.moveTo(ww / 2, 0); g.lineTo(ww / 2, hh); g.moveTo(0, hh / 2); g.lineTo(ww, hh / 2); g.stroke(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); return { mesh: m }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.24 'Mochi Turns Black' (2026-12-04) 추가: 나무 대야 · 검은 마나 연기 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, P = W3.prop, mat = W3.mat, mesh = W3.mesh;
  // 나무 대야(물 + 거품 몇 개): 지름 o.r(기본 0.42), update(t, {splash}) 물결
  P.basin = (o = {}) => { const THREE = T(), g = new THREE.Group(), r = o.r || 0.42, wm = new THREE.MeshStandardMaterial({ map: W3.texWood("#B08D6A", "#7A5A40", 23, [3, 1]), roughness: 0.85 });
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, r * 0.6, 32, 1, true), wm); tub.position.y = r * 0.3; tub.castShadow = true; tub.material.side = THREE.DoubleSide; g.add(tub);
    g.add(mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.03, 32), wm, 0, 0.015, 0));
    [0.12, 0.48].forEach((h) => { const band = mesh(new THREE.TorusGeometry(r * (0.92 + 0.08 * h), 0.012, 8, 40), mat(0x6E6A78, { metalness: 0.4, roughness: 0.5 }), 0, r * 0.6 * h + 0.02, 0); band.rotation.x = Math.PI / 2; g.add(band); });
    const water = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 32), new THREE.MeshStandardMaterial({ color: 0x8FC8E8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.y = r * 0.48; g.add(water);
    const R = W3.rng(o.seed || 29), bubbles = []; for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = R() * r * 0.8, b = mesh(new THREE.SphereGeometry(0.02 + R() * 0.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.2, transparent: true, opacity: 0.9 }), Math.cos(a) * d, r * 0.5, Math.sin(a) * d); g.add(b); bubbles.push([b, R() * 6.28]); }
    return { group: g, water, update(t, u = {}) { const s = u.splash || 0; water.position.y = r * 0.48 + 0.01 * Math.sin(t * 9) * s; bubbles.forEach(([b, ph]) => { b.position.y = r * 0.5 + 0.015 * Math.sin(t * 4 + ph) + 0.05 * s * Math.abs(Math.sin(t * 7 + ph)); }); } }; };
  // 검은 마나 연기: 바닥 가운데에서 가는 보라·검은 연기 가닥이 피어올라 흔들림(Points). o.at, o.r(퍼짐), o.h(높이), update(t, k) k = 진하기
  P.darkWisps = (o = {}) => { const THREE = T(), n = o.n || 260, r = o.r || 0.6, h = o.h || 1.6, R = W3.rng(o.seed || 37), sd = [];
    for (let i = 0; i < n; i++) sd.push([R() * 6.28, Math.sqrt(R()) * r, R(), 0.5 + R() * 0.7, R() * 6.28]);
    const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dot = W3.tex("wispdot", 64, 64, (g, w) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(120,60,170,1)"); gr.addColorStop(0.5, "rgba(50,20,80,0.7)"); gr.addColorStop(1, "rgba(20,10,40,0)"); g.clearRect(0, 0, w, w); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    const m = new THREE.PointsMaterial({ map: dot, size: o.size || 0.16, transparent: true, depthWrite: false, opacity: 0 }), pts = new THREE.Points(geo, m), at = o.at || [0, 0, 0]; pts.position.set(at[0], at[1], at[2]); pts.frustumCulled = false;
    return { points: pts, update(t, k = 1) { m.opacity = 0.85 * k; sd.forEach((s, i) => { const f = (s[2] + t * 0.25 * s[3]) % 1, sw = Math.sin(t * 1.6 + s[4] + f * 4) * 0.12 * (0.3 + f); pos[i * 3] = Math.cos(s[0]) * s[1] * (1 - 0.5 * f) + sw; pos[i * 3 + 1] = f * h; pos[i * 3 + 2] = Math.sin(s[0]) * s[1] * (1 - 0.5 * f) + sw * 0.5; }); geo.attributes.position.needsUpdate = true; } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.25 "Lina Won't Cry" (2026-12-06) 추가: 그림자 덩어리 · 검기(금빛 초승달 궤적) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, P = W3.prop;
  // 그림자 덩어리: 얼굴 없는 검보라 연기 덩어리(구 여러 개 + 촉수 4개 + 보라 테두리 빛). o.s 크기.
  // update(t, {k 진하기, split 0~1 좌우로 갈라지며 사라짐, reach 0~1 촉수 한 개가 앞으로 뻗음})
  P.shadowMass = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1, R = W3.rng(o.seed || 251);
    const m = new THREE.MeshStandardMaterial({ color: 0x1A1028, roughness: 1, emissive: 0x3A1E5A, emissiveIntensity: 0.35, transparent: true, opacity: 1 });
    const halves = [new THREE.Group(), new THREE.Group()]; halves.forEach((h) => g.add(h));
    const blobs = []; for (let i = 0; i < 14; i++) { const side = i % 2, r = (0.28 + R() * 0.25) * s, b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m);
      const x = (side ? 1 : -1) * R() * 0.45 * s, y = (0.35 + R() * 1.1) * s, z = (R() - 0.5) * 0.5 * s; b.position.set(x, y, z); halves[side].add(b); blobs.push([b, x, y, z, R() * 6.28]); }
    const tents = []; for (let i = 0; i < 4; i++) { const tg = new THREE.Group(), segs = []; for (let j = 0; j < 6; j++) { const sp = new THREE.Mesh(new THREE.SphereGeometry((0.13 - j * 0.017) * s, 12, 10), m); tg.add(sp); segs.push(sp); }
      tg.position.set((i - 1.5) * 0.3 * s, 0.5 * s, 0.2 * s); halves[i < 2 ? 0 : 1].add(tg); tents.push([tg, segs, (i - 1.5) * 0.6, R() * 6.28]); }
    const glow = new THREE.PointLight(0x8A4AD0, 0.8, 4 * s, 2); glow.position.set(0, 0.9 * s, 0.6 * s); g.add(glow);
    return { group: g, update(t, u = {}) { const k = u.k === undefined ? 1 : u.k, sp = u.split || 0, reach = u.reach || 0;
      m.opacity = k * (1 - sp); glow.intensity = 0.8 * k * (1 - sp);
      blobs.forEach(([b, x, y, z, ph]) => { const w = 1 + 0.08 * Math.sin(t * 3 + ph); b.scale.setScalar(w * (1 - 0.4 * sp)); b.position.set(x + 0.04 * Math.sin(t * 2 + ph), y + 0.05 * Math.sin(t * 1.7 + ph), z); });
      halves[0].position.set(-0.9 * sp * s, -0.2 * sp * s, 0); halves[0].rotation.z = 0.4 * sp; halves[1].position.set(0.9 * sp * s, -0.2 * sp * s, 0); halves[1].rotation.z = -0.4 * sp;
      tents.forEach(([tg, segs, a, ph], i) => { const ext = (i === 1 ? reach : 0); segs.forEach((sg, j) => { const f = j / 5; sg.position.set(Math.sin(a) * f * 0.6 * s + 0.08 * s * Math.sin(t * 3 + ph + j), -f * 0.35 * s + 0.1 * s * Math.sin(t * 2.4 + ph + j), f * (0.4 + 1.6 * ext) * s); }); });
      g.visible = k * (1 - sp) > 0.02; } }; };
  // 검기: 금빛 초승달 리본(가산 혼합). o.r 반지름, o.color. update(k) 0→1 휘둘러지며 그려지고 1 뒤 fade 로 사라짐
  P.slashArc = (o = {}) => { const THREE = T(), r = o.r || 1.4, th = o.th || 0.16, segs = 48;
    const geo = new THREE.BufferGeometry(), pos = new Float32Array((segs + 1) * 2 * 3), idx = [];
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new THREE.MeshBasicMaterial({ color: o.color || 0xFFD166, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, opacity: 0 });
    const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false;
    return { mesh, update(k = 0, fade = 0) { const span = Math.PI * 1.1 * W3.cl(k), a0 = Math.PI * 0.95;
      for (let i = 0; i <= segs; i++) { const f = i / segs, a = a0 - span * f, w = th * Math.sin(Math.PI * f) * (0.4 + 0.6 * f);
        pos[i * 6] = Math.cos(a) * (r + w); pos[i * 6 + 1] = Math.sin(a) * (r + w); pos[i * 6 + 2] = 0; pos[i * 6 + 3] = Math.cos(a) * (r - w); pos[i * 6 + 4] = Math.sin(a) * (r - w); pos[i * 6 + 5] = 0; }
      geo.attributes.position.needsUpdate = true; m.opacity = k > 0 ? 0.95 * (1 - W3.cl(fade)) : 0; } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.26 'Oren's Last Lesson' (2026-12-08) 추가: 금빛 방패 마법(세로로 선 마법진 + 반투명 돔 + 맞을 때 번지는 고리) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 방패: 앞 = +z 쪽을 막는 세로 마법진(가산 혼합, 금빛). update(t, {k 0~1 펼쳐짐, hit 0~1 부딪힘 물결})
  W3.prop.barrier = (o = {}) => { const THREE = T(), g = new THREE.Group(), r = o.r || 1.1, col = o.color || "#FFD166";
    const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial(Object.assign({ map: W3.texCircle(col), opacity: 0 }, add))); g.add(disc);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(col), opacity: 0 }, add)));
    dome.rotation.x = Math.PI / 2; dome.scale.z = 0.35; g.add(dome);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial(Object.assign({ color: 0xFFF3C4, opacity: 0 }, add))); ring.position.z = 0.02; g.add(ring);
    const light = new THREE.PointLight(new THREE.Color(col), 0, 4, 2); light.position.z = 0.4; g.add(light);
    return { group: g, update(t, u = {}) { const k = W3.cl(u.k === undefined ? 1 : u.k), h = W3.cl(u.hit || 0), s = 0.2 + 0.8 * W3.ss(0, 1, k);
      g.scale.setScalar(s); g.visible = k > 0.01;
      disc.material.opacity = 0.85 * k * (1 + 0.4 * h); disc.rotation.z = t * 1.2;
      dome.material.opacity = (0.1 + 0.25 * h) * k;
      ring.scale.setScalar(r * (0.3 + 1.4 * h)); ring.material.opacity = h > 0 ? 0.9 * (1 - h) * k : 0;
      light.intensity = (0.9 + 1.6 * h * (1 - h) * 4) * k; } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.27 'Cedric's Secret' (2026-12-10) 추가: 달빛꽃(푸르게 빛나는 약초 꽃) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 달빛꽃 무리: 가는 줄기 + 다섯 꽃잎(옅은 하늘색 발광) + 노란 꽃술 + 떠오르는 빛 알갱이. o.n 송이 수, o.ring 반지름(있으면 동그랗게 둘러 핌, 없으면 한 다발), o.s 크기, o.seed
  // update(t, {glow 0~1 빛 세기, k 0~1 보임})
  W3.prop.moonflower = (o = {}) => { const THREE = T(), g = new THREE.Group(), n = o.n || 7, s = o.s || 1, R = W3.rng(o.seed || 271);
    const stemM = new THREE.MeshStandardMaterial({ color: 0x4E8A5A, roughness: 0.8 }), leafM = new THREE.MeshStandardMaterial({ color: 0x5E9A62, roughness: 0.8, side: THREE.DoubleSide });
    const petalM = new THREE.MeshStandardMaterial({ color: 0xCFE9FF, emissive: 0x8FD0FF, emissiveIntensity: 0.6, roughness: 0.5 }), coreM = new THREE.MeshStandardMaterial({ color: 0xFFE9A0, emissive: 0xFFD166, emissiveIntensity: 0.5 });
    const heads = [];
    for (let i = 0; i < n; i++) { const f = new THREE.Group(), h = (0.22 + R() * 0.14) * s;
      if (o.ring) { const a = i / n * Math.PI * 2; f.position.set(Math.cos(a) * o.ring, 0, Math.sin(a) * o.ring); } else f.position.set((R() - 0.5) * 0.18 * s, 0, (R() - 0.5) * 0.12 * s);
      f.rotation.z = (R() - 0.5) * 0.5; f.rotation.x = (R() - 0.5) * 0.3;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * s, 0.01 * s, h, 6), stemM); st.position.y = h / 2; f.add(st);
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 10, 6), leafM); lf.scale.set(1.6, 0.15, 0.7); lf.position.set(0.03 * s, h * 0.35, 0); lf.rotation.z = -0.5; f.add(lf);
      const hd = new THREE.Group(); hd.position.y = h; hd.rotation.x = -0.5; f.add(hd);
      for (let p = 0; p < 5; p++) { const pt = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 10, 6), petalM); const a = p / 5 * Math.PI * 2; pt.scale.set(1.3, 0.25, 0.75); pt.position.set(Math.cos(a) * 0.032 * s, 0, Math.sin(a) * 0.032 * s); pt.rotation.y = -a; hd.add(pt); }
      hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.014 * s, 10, 8), coreM)); heads.push([hd, R() * 6.28]); g.add(f); }
    const N = 40, pos = new Float32Array(N * 3), sd = []; for (let i = 0; i < N; i++) sd.push([(R() - 0.5) * (o.ring ? o.ring * 2.2 : 0.4 * s), (R() - 0.5) * (o.ring ? o.ring * 2.2 : 0.3 * s), R(), 0.3 + R() * 0.5]);
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xBFE6FF, size: 0.03 * Math.max(1, s), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); g.add(new THREE.Points(pg, pm));
    const light = new THREE.PointLight(0x8FD0FF, 0, 3 * Math.max(1, s), 2); light.position.y = 0.3 * s; g.add(light);
    return { group: g, update(t, u = {}) { const k = u.k === undefined ? 1 : u.k, gl = (u.glow === undefined ? 1 : u.glow) * k;
      petalM.emissiveIntensity = 0.15 + 0.75 * gl; coreM.emissiveIntensity = 0.2 + 0.5 * gl; light.intensity = 1.2 * gl; pm.opacity = 0.8 * gl; g.visible = k > 0.01;
      heads.forEach(([hd, ph]) => { hd.rotation.z = 0.08 * Math.sin(t * 1.3 + ph); });
      sd.forEach((d, i) => { const f = (d[2] + t * 0.18 * d[3]) % 1; pos[i * 3] = d[0] + 0.03 * Math.sin(t + i); pos[i * 3 + 1] = 0.1 * s + f * 0.7 * s; pos[i * 3 + 2] = d[1]; }); pg.attributes.position.needsUpdate = true; } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.28 'Four Against a Shadow' (2026-12-11) 추가: 빛줄기 마법 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 빛줄기: 그룹 원점에서 +y 방향으로 뻗는 원기둥(가운데 흰빛 + 바깥 금빛 번짐, 가산 혼합) + 끝의 빛 구슬. 장면에서 group 을 돌려 방향을 맞춘다.
  // o.len 길이, o.r 반지름, o.color. update(t, {k 0~1 뻗어 나감, fade 0~1 사라짐})
  W3.prop.lightBeam = (o = {}) => { const THREE = T(), g = new THREE.Group(), L = o.len || 3, r = o.r || 0.12, col = new THREE.Color(o.color || 0xFFD166);
    const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 1, 16, 1, true), new THREE.MeshBasicMaterial(Object.assign({ color: 0xFFFFF0, opacity: 0 }, add)));
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.3, 1, 20, 1, true), new THREE.MeshBasicMaterial(Object.assign({ color: col, opacity: 0, side: THREE.DoubleSide }, add)));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(r * 1.8, 20, 14), new THREE.MeshBasicMaterial(Object.assign({ color: col, opacity: 0 }, add)));
    g.add(core, glow, tip); const light = new THREE.PointLight(col, 0, 5, 2); g.add(light);
    return { group: g, update(t, u = {}) { const k = W3.cl(u.k || 0), f = W3.cl(u.fade || 0), len = Math.max(0.001, L * W3.ss(0, 1, k)), a = (k > 0 ? 1 : 0) * (1 - f);
      [core, glow].forEach((m) => { m.scale.set(1 + 0.08 * Math.sin(t * 40), len, 1 + 0.08 * Math.sin(t * 40)); m.position.y = len / 2; });
      core.material.opacity = 0.95 * a; glow.material.opacity = 0.45 * a; tip.position.y = len; tip.material.opacity = 0.8 * a; tip.scale.setScalar(1 + 0.15 * Math.sin(t * 30));
      light.position.y = len; light.intensity = 2.2 * a; g.visible = a > 0.01; } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.29 'He Remembers Too' (2026-12-14) 추가: 꿈속 마왕의 영역 · 마왕 실루엣(시즌 문서: 마왕은 실루엣만 — 뿔 둘·붉은 눈, 시트 불필요) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 마왕의 영역(꿈): 검붉은 허공 + 금 간 흑요석 바닥(붉은 금빛) + 먼 뾰족 바위 실루엣 + 떠오르는 붉은 불티. o.k 붉은 기운 세기
  // update(t, {k 0~1 붉은 기운(바닥 금·불티·빛)})
  W3.place.voidRealm = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g);
    scene.background = new THREE.Color(0x24091A); scene.fog.color = new THREE.Color(0x24091A);
    const crack = W3.tex("voidfloor", 512, 512, (c, w, h) => { const r = W3.rng(301); c.fillStyle = "#1A1018"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${(r() * 0.25).toFixed(2)})`; c.fillRect(r() * w, r() * h, 6, 6); }
      c.strokeStyle = "#B8323A"; c.lineCap = "round"; for (let i = 0; i < 14; i++) { let x = r() * w, y = r() * h; c.lineWidth = 2 + r() * 3; c.globalAlpha = 0.5 + r() * 0.4; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; }, [8, 8]);
    const fm = new THREE.MeshStandardMaterial({ map: crack, roughness: 0.95, emissive: 0xFF3A3A, emissiveMap: crack, emissiveIntensity: 0.25 });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), fm); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const rockM = new THREE.MeshStandardMaterial({ color: 0x140A12, roughness: 1 }), R = W3.rng(311);
    for (let i = 0; i < 9; i++) { const h = 4 + R() * 7, sp = new THREE.Mesh(new THREE.ConeGeometry(0.8 + R() * 1.2, h, 7), rockM); sp.position.set(-16 + i * 4 + R() * 2, h / 2 - 0.3, -14 - R() * 6); sp.rotation.z = (R() - 0.5) * 0.25; g.add(sp); }
    const N = 70, pos = new Float32Array(N * 3), sd = []; for (let i = 0; i < N; i++) sd.push([R() * 14 - 7, R() * 10 - 9, R(), 0.4 + R() * 0.6]);
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: 0xFF6A4A, size: 0.06, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }); g.add(new THREE.Points(pg, pm));
    const light = new THREE.PointLight(0xFF4A4A, 1.2, 16, 2); light.position.set(0, 3, -4); g.add(light);
    return { group: g, light, spots: { center: [0, 0], king: [0, -5] }, cam: { wide: [[0, 1.8, 7], [0, 2.6, -4]], low: [[0.6, 0.6, 3.5], [0, 3.2, -5]] },
      update(t, u = {}) { const k = u.k === undefined ? 1 : u.k; fm.emissiveIntensity = 0.1 + 0.35 * k; pm.opacity = 0.8 * k; light.intensity = 1.4 * k;
        sd.forEach((s, i) => { const f = (s[2] + t * 0.12 * s[3]) % 1; pos[i * 3] = s[0] + 0.3 * Math.sin(t * 0.7 + i); pos[i * 3 + 1] = f * 6; pos[i * 3 + 2] = s[1]; }); pg.attributes.position.needsUpdate = true; } }; };

  // 마왕 실루엣: 검은 망토 몸 + 어깨 + 머리 + 뒤로 휜 뿔 둘 + 붉은 눈(발광) + 오른팔(들어 올림). 얼굴·옷 무늬 없음(실루엣). 키 약 5.2·s.
  // update(t, {k 0~1 나타남(아래에서 솟음+진해짐), eyes 0~1 눈빛, arm 0~1 오른팔 들기, laugh 0~1 어깨 들썩})
  W3.prop.demonKing = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1, body = new THREE.Group(); g.add(body); g.scale.setScalar(s);
    const m = new THREE.MeshStandardMaterial({ color: 0x0A060C, roughness: 1, emissive: 0x2A0A1A, emissiveIntensity: 0.25 });
    const add = (geo, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; body.add(me); return me; };
    add(new THREE.ConeGeometry(1.5, 3.6, 28, 1, true), 0, 1.8, 0);                      // 망토
    const sh = add(new THREE.SphereGeometry(0.95, 24, 16), 0, 3.4, 0); sh.scale.set(1.35, 0.55, 0.8);   // 어깨
    const head = new THREE.Group(); head.position.set(0, 4.15, 0.05); body.add(head);
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 18), m); hm.scale.set(0.9, 1.05, 0.9); hm.castShadow = true; head.add(hm);
    [-1, 1].forEach((sd) => { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector3(sd * (0.3 + 0.35 * u + 0.15 * u * u), 0.25 + 0.75 * u, -0.1 - 0.45 * u * u)); }
      const horn = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.09, 10, false), m); const tipG = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 10), m);
      const e = pts[8]; tipG.position.copy(e); tipG.lookAt(e.clone().add(e.clone().sub(pts[7]))); tipG.rotateX(Math.PI / 2); horn.castShadow = true; head.add(horn, tipG);
      // 밑동을 굵게
      const base = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.35, 12), m); base.position.set(sd * 0.32, 0.33, -0.08); base.rotation.z = -sd * 0.4; head.add(base); });
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xFF3B3B, transparent: true, opacity: 0 }), eyes = [];
    [-1, 1].forEach((sd) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), eyeM); e.scale.set(1.6, 0.7, 0.5); e.position.set(sd * 0.18, 0.05, 0.43); e.rotation.z = sd * 0.25; head.add(e); eyes.push(e); });
    const eyeL = new THREE.PointLight(0xFF3B3B, 0, 4, 2); eyeL.position.set(0, 0.05, 0.8); head.add(eyeL);
    const arm = new THREE.Group(); arm.position.set(0.95, 3.35, 0.1); body.add(arm);
    const am = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.7, 16), m); am.position.y = -0.85; am.castShadow = true; arm.add(am);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), m); hand.position.y = -1.75; arm.add(hand);
    const palm = new THREE.Object3D(); palm.position.y = -1.95; arm.add(palm);
    return { group: g, head, palm, update(t, u = {}) { const k = W3.cl(u.k === undefined ? 1 : u.k), ey = W3.cl(u.eyes === undefined ? 1 : u.eyes), ar = W3.cl(u.arm || 0), la = W3.cl(u.laugh || 0);
      body.position.y = -1.2 * (1 - W3.ss(0, 1, k)) + 0.05 * Math.sin(t * 1.1) + la * 0.06 * Math.abs(Math.sin(t * 14));
      m.opacity = 1; g.visible = k > 0.01; eyeM.opacity = ey; eyeL.intensity = 2.5 * ey; eyes.forEach((e) => e.scale.set(1.6, 0.7 * (0.3 + 0.7 * ey), 0.5));
      arm.rotation.set(0, 0, 0.25 + ar * 2.3); head.rotation.x = -0.12 * la * Math.abs(Math.sin(t * 14)); } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S1 EP.30 '3,621 Days Left' (2026-12-16) 추가: 마왕의 검은 돌벽(눈금을 새기는 벽) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 검은 돌벽 판: 금 간 흑요석 질감(canvas) 상자. o.w 폭, o.h 높이. 앞면 가운데 기준점 face(벽 날짜·눈금 붙이는 자리, 판 앞 0.01).
  W3.prop.darkSlab = (o = {}) => { const THREE = T(), g = new THREE.Group(), w = o.w || 4, h = o.h || 3.2;
    const tex = W3.tex("darkslab", 512, 512, (c, cw, ch) => { const r = W3.rng(331); c.fillStyle = "#2A1E28"; c.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "90,60,80"},${(r() * 0.18).toFixed(2)})`; c.fillRect(r() * cw, r() * ch, 5, 5); }
      c.strokeStyle = "#140A12"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { let x = r() * cw, y = r() * ch; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; c.lineTo(x, y); } c.stroke(); } });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, color: 0xCFC0CC }));
    m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    const face = new THREE.Object3D(); face.position.set(0, h / 2, 0.21); g.add(face);
    return { group: g, face, update() {} }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S2 EP.1 'A Mark I Didn't Make' (2026-12-18) 추가: 벽의 낯선 눈금 하나 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 낯선 눈금: 벽 날짜(wallDays)의 눈금과 같은 갈색 긁힌 자국 한 줄(조금 비스듬). o.h 길이, o.tilt 기울기. update(k 0~1 보임, glow 0~1 붉은 기운)
  // Adam 방(W3.place.room days)의 눈금 바로 오른쪽 자리: position (1.34, 2.38, -3.16)
  W3.prop.scratchMark = (o = {}) => { const THREE = T(), h = o.h || 0.36, w = o.w || 0.05;
    const tex = W3.tex("scratchmark", 64, 256, (g, cw, ch) => { const r = W3.rng(341); g.clearRect(0, 0, cw, ch); g.strokeStyle = "#5A3D2B"; g.lineCap = "round"; g.lineWidth = 22; g.beginPath(); g.moveTo(32, 14); for (let i = 1; i <= 8; i++) g.lineTo(32 + (r() - 0.5) * 8, 14 + i * 28.5); g.stroke(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.2, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9, emissive: 0xFF3B3B, emissiveIntensity: 0, opacity: 1 }));
    m.rotation.z = o.tilt === undefined ? -0.12 : o.tilt;
    return { mesh: m, update(k = 1, glow = 0) { m.material.opacity = W3.cl(k); m.material.emissiveIntensity = 0.6 * W3.cl(glow); m.visible = k > 0.01; } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== 재의 합창단 Ash Choir (2026-12-18 추가, 시트 characters/sheets3d/choir3d-sheet.png, 2026-12-18 영주 승인) =====
// 시즌 2 문서: 회색 로브 + 무표정 흰 가면 실루엣. 얼굴·손 없음, 가면엔 가는 눈 틈 둘만(입 없음). 어른 키 약 2.5·s.
// W3.prop.ashMember({s, tone 0~1 로브 밝기}) → { group, update(t, {k 0~1 나타남(아래에서 솟음+진해짐), sway 0~1 노래하듯 흔들림, look -1~1 고개 돌림, glow 0~1 눈 틈 붉은빛}) }
// W3.prop.ashChoir({n 단원 수(기본 5), r 반원 반지름, s}) → { group, members, update(t, u) } — 반원으로 서서 가운데를 본다. 단원마다 흔들림 위상만 다름(난수 없음)
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  W3.prop.ashMember = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1, body = new THREE.Group(); g.add(body); g.scale.setScalar(s);
    const tone = o.tone === undefined ? 0.5 : o.tone, c = new THREE.Color(0x5E5C66).lerp(new THREE.Color(0x8E8B94), tone);
    const robe = new THREE.MeshStandardMaterial({ color: c, roughness: 1, transparent: true, side: THREE.DoubleSide });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1A1820, roughness: 1, transparent: true });
    const maskM = new THREE.MeshStandardMaterial({ color: 0xF2EFE8, roughness: 0.35, emissive: 0xF2EFE8, emissiveIntensity: 0.04, transparent: true });
    const slitM = new THREE.MeshBasicMaterial({ color: 0x14121A, transparent: true });
    const add = (par, geo, mm, x, y, z) => { const me = new THREE.Mesh(geo, mm); me.position.set(x, y, z); me.castShadow = true; par.add(me); return me; };
    add(body, new THREE.ConeGeometry(0.62, 2.0, 28, 1, true), robe, 0, 1.0, 0);                 // 로브(바닥까지)
    const sh = add(body, new THREE.SphereGeometry(0.42, 24, 16), robe, 0, 1.78, 0); sh.scale.set(1.2, 0.6, 0.9); // 어깨
    [-1, 1].forEach((sd) => { const sl = add(body, new THREE.CylinderGeometry(0.11, 0.19, 0.8, 14, 1, true), robe, sd * 0.33, 1.36, 0.24); sl.rotation.set(-0.6, 0, -sd * 0.38); });
    add(body, new THREE.SphereGeometry(0.13, 14, 10), robe, 0, 1.08, 0.45); // 소매가 모이는 곳(손은 소매 속) // 앞으로 모은 소매(손은 안 보임)
    const head = new THREE.Group(); head.position.set(0, 2.12, 0.02); body.add(head);
    const hood = add(head, new THREE.SphereGeometry(0.34, 28, 20, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, Math.PI * 0.82), robe, 0, 0.04, -0.03); hood.scale.set(1, 1.18, 1.05); // 앞이 열린 후드
    const tip = add(head, new THREE.ConeGeometry(0.16, 0.3, 16), robe, 0, 0.42, -0.14); tip.rotation.x = -0.55; // 뾰족한 후드 끝
    add(head, new THREE.SphereGeometry(0.25, 20, 14), dark, 0, 0.0, -0.03);                       // 후드 안 그림자
    const mask = add(head, new THREE.SphereGeometry(0.23, 28, 20, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.12, Math.PI * 0.74), maskM, 0, -0.01, 0.14); mask.scale.set(0.95, 1.18, 0.85); // 무표정 흰 가면
    const slits = [];
    [-1, 1].forEach((sd) => { const e = add(head, new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8), slitM, sd * 0.085, 0.04, 0.335); e.rotation.z = Math.PI / 2 + sd * 0.12; slits.push(e); });
    const glowM = new THREE.MeshBasicMaterial({ color: 0xFF3B3B, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const glows = slits.map((e) => { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), glowM); gl.position.copy(e.position); gl.position.z += 0.01; gl.scale.set(2, 0.7, 0.5); head.add(gl); return gl; });
    const mats = [robe, dark, maskM, slitM];
    return { group: g, head, update(t, u = {}) { const k = W3.cl(u.k === undefined ? 1 : u.k), sw = W3.cl(u.sway || 0), ph = u.phase || 0;
      g.visible = k > 0.01; mats.forEach((mm) => (mm.opacity = W3.ss(0, 0.6, k))); body.position.y = -0.9 * (1 - W3.ss(0, 1, k));
      body.rotation.z = sw * 0.05 * Math.sin(t * 2.2 + ph); head.rotation.set(sw * 0.06 * Math.sin(t * 2.2 + ph + 0.6), (u.look || 0) * 0.6, 0);
      glowM.opacity = 0.9 * W3.cl(u.glow || 0); } }; };
  W3.prop.ashChoir = (o = {}) => { const THREE = T(), g = new THREE.Group(), n = o.n || 5, r = o.r || 2.2, members = [];
    for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : -0.9 + 1.8 * i / (n - 1), m = W3.prop.ashMember({ s: o.s || 1, tone: 0.25 + 0.5 * ((i * 3) % n) / Math.max(1, n - 1) });
      m.group.position.set(Math.sin(a) * r, 0, -Math.cos(a) * r + r); m.group.rotation.y = -a; g.add(m.group); members.push(m); }
    return { group: g, members, update(t, u = {}) { members.forEach((m, i) => m.update(t, Object.assign({}, u, { phase: i * 1.3, k: u.k === undefined ? 1 : W3.cl(u.k * 1.6 - i * 0.12) }))); } }; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S2 EP.2 'Suspect List' (2026-12-20) 추가: 용의자 목록 종이 · 빵 가판대 · 신문 읽는 이웃(뒷모습·손만) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  const paper = (key, w, h, draw) => W3.tex(key, w, h, (g, W, H) => { const r = W3.rng(97); g.fillStyle = "#F4E8CC"; g.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,80,40,${(r() * 0.05).toFixed(3)})`; g.fillRect(r() * W, r() * H, 3, 3); } draw(g, W, H); });
  // 용의자 목록(얇은 종이 판, 로컬 +z 앞면): 제목 SUSPECT LIST + 1~3번 이름, cross(0~3) 앞에서부터 빨간 줄로 지움, q(true) 맨 아래 큰 "?"
  W3.prop.suspectList = (o = {}) => { const THREE = T(), w = o.w || 0.4, h = o.h || 0.55;
    const names = o.names || ["1. THE BAKER", "2. LINA", "3. GRANNY NEXT DOOR"];
    const tex = (n, q) => paper(`suspects-${n}-${q ? 1 : 0}`, 512, 704, (g, W, H) => {
      g.strokeStyle = "#B8945A"; g.lineWidth = 6; g.strokeRect(22, 22, W - 44, H - 44);
      g.fillStyle = "#6A4AA8"; g.font = "800 50px Georgia, serif"; g.textAlign = "center"; g.fillText("SUSPECT LIST", W / 2, 104);
      g.textAlign = "left"; g.font = "700 40px Georgia, serif";
      names.forEach((s, i) => { const y = 210 + i * 110; g.fillStyle = "#3A2A4A"; g.fillText(s, 60, y);
        if (i < n) { g.strokeStyle = "#C8423B"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(50, y - 14); g.lineTo(60 + g.measureText(s).width + 10, y - 10); g.stroke(); } });
      if (q) { g.fillStyle = "#C8423B"; g.font = "800 150px Georgia, serif"; g.textAlign = "center"; g.fillText("?", W / 2, H - 70); }
    });
    const m = new THREE.MeshStandardMaterial({ map: tex(0, false), roughness: 0.9 }); const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.castShadow = true;
    let last = "";
    return { mesh, set(n = 0, q = false) { const k = n + ":" + q; if (k === last) return; last = k; m.map = tex(n, q); m.needsUpdate = true; } };
  };
  // 빵 가판대(마을 길가): 나무 탁자 + 줄무늬 차양 + 빈 바구니 + 간판(canvas) — sign "SOLD OUT", sub "3 LOAVES A DAY". 앞 = +z
  W3.prop.breadStall = (o = {}) => { const THREE = T(), g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ map: W3.texWood("#B07A4A", "#7A5A40", 23, [2, 1]), roughness: 0.85 });
    const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
    add(new THREE.BoxGeometry(2.0, 0.1, 0.9), wood, 0, 0.9, 0); [[-0.9, -0.38], [0.9, -0.38], [-0.9, 0.38], [0.9, 0.38]].forEach(([x, z]) => add(new THREE.BoxGeometry(0.08, 0.9, 0.08), wood, x, 0.45, z));
    [[-0.95, -0.4], [0.95, -0.4]].forEach(([x, z]) => add(new THREE.BoxGeometry(0.07, 2.2, 0.07), wood, x, 1.1, z));
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const cg = cv.getContext("2d"); for (let i = 0; i < 8; i++) { cg.fillStyle = i % 2 ? "#FFF3DC" : "#E8706A"; cg.fillRect(i * 64, 0, 64, 128); }
    const aw = add(new THREE.PlaneGeometry(2.2, 0.8), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide, roughness: 0.9 }), 0, 2.05, 0.05); aw.rotation.x = -1.05;
    const bm = new THREE.MeshStandardMaterial({ color: 0xC9A06A, roughness: 0.95, side: THREE.DoubleSide });
    [-0.5, 0.1, 0.65].forEach((x) => add(new THREE.CylinderGeometry(0.24, 0.18, 0.16, 20, 1, true), bm, x, 1.03, 0.05));
    const st = W3.tex(`stall-${o.sign || "SOLD OUT"}`, 512, 256, (c, W, H) => { c.fillStyle = "#5A3D2B"; c.fillRect(0, 0, W, H); c.strokeStyle = "#E3C9A8"; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20);
      c.fillStyle = "#FFD166"; c.font = "800 92px Georgia, serif"; c.textAlign = "center"; c.fillText(o.sign || "SOLD OUT", W / 2, 118); c.fillStyle = "#FFF3DC"; c.font = "700 46px Georgia, serif"; c.fillText(o.sub || "3 LOAVES A DAY", W / 2, 200); });
    const sign = add(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: st, roughness: 0.8 }), 0, 0.55, 0.47); sign.castShadow = false;
    return { group: g, spots: { front: [0, 1.4] }, update() {} };
  };
  // 신문 읽는 이웃(뒷모습·손만, 얼굴 없음): 의자에 앉아 큰 신문을 펴 든 모습. 회색 쪽머리 + 숄 등 + 치마 + 두 손. 신문 앞면(+z) "VILLAGE NEWS", 뒷면(-z, 읽는 사람 쪽) "HOROSCOPE"(별자리 별 그림).
  // 사람은 -z 쪽(카메라가 +z 에서 보면 신문 앞면만, -z 에서 보면 뒷모습 + 운세 면). update(t, {rustle 0~1 신문 바스락, page 0 앞면만/1 운세 면을 앞으로 돌려 보여줌})
  W3.prop.newspaperReader = (o = {}) => { const THREE = T(), g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const add = (par, geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; par.add(me); return me; };
    const shawl = new THREE.MeshStandardMaterial({ color: o.shawl || 0x8A6A8E, roughness: 0.95 }), skirt = new THREE.MeshStandardMaterial({ color: o.skirt || 0x5A4A6A, roughness: 0.9 }), hair = new THREE.MeshStandardMaterial({ color: 0xCFC9C2, roughness: 0.8 }), skin = new THREE.MeshStandardMaterial({ color: 0xF1D2BE, roughness: 0.9 });
    const ch = W3.prop.chair({ color: 0x8C6A50 }); body.add(ch); // 등받이는 -z(사람 뒤)
    add(body, new THREE.CylinderGeometry(0.2, 0.32, 0.5, 20), skirt, 0, 0.55, 0.05);
    add(body, new THREE.CylinderGeometry(0.14, 0.26, 0.45, 20), shawl, 0, 0.98, 0.0);
    const head = add(body, new THREE.SphereGeometry(0.17, 20, 16), hair, 0, 1.33, -0.02);
    add(body, new THREE.SphereGeometry(0.09, 16, 12), hair, 0, 1.5, -0.06); // 쪽머리
    [-1, 1].forEach((s) => { const a = add(body, new THREE.CylinderGeometry(0.05, 0.06, 0.4, 10), shawl, s * 0.2, 1.08, 0.18); a.rotation.set(-1.1, 0, s * 0.35); });
    const paperG = new THREE.Group(); paperG.position.set(0, 1.3, 0.42); body.add(paperG);
    const pf = W3.tex("news-front", 512, 384, (c, W, H) => { c.fillStyle = "#EFE9DC"; c.fillRect(0, 0, W, H); c.fillStyle = "#2B2735"; c.font = "800 54px Georgia, serif"; c.textAlign = "center"; c.fillText("VILLAGE NEWS", W / 2, 70); c.fillRect(30, 90, W - 60, 6);
      c.fillStyle = "#8C8478"; for (let i = 0; i < 9; i++) { c.fillRect(30 + (i % 2) * 240, 120 + Math.floor(i / 2) * 50, 210, 14); c.fillRect(30 + (i % 2) * 240, 140 + Math.floor(i / 2) * 50, 160, 10); } });
    const pb = W3.tex("news-horo", 512, 384, (c, W, H) => { c.fillStyle = "#EFE9DC"; c.fillRect(0, 0, W, H); c.fillStyle = "#6A4AA8"; c.font = "800 58px Georgia, serif"; c.textAlign = "center"; c.fillText("HOROSCOPE", W / 2, 72);
      const star = (x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); };
      for (let i = 0; i < 6; i++) { const x = 90 + (i % 3) * 165, y = 150 + Math.floor(i / 3) * 130; c.fillStyle = "#E0B354"; star(x, y, 30); c.fillStyle = "#8C8478"; c.fillRect(x - 60, y + 42, 120, 10); c.fillRect(x - 45, y + 60, 90, 8); } });
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.68), new THREE.MeshStandardMaterial({ map: pf, roughness: 0.95 })); fr.castShadow = true; paperG.add(fr);
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.68), new THREE.MeshStandardMaterial({ map: pb, roughness: 0.95 })); bk.rotation.y = Math.PI; bk.position.z = -0.005; paperG.add(bk);
    [-1, 1].forEach((s) => add(paperG, new THREE.SphereGeometry(0.055, 12, 10), skin, s * 0.43, -0.05, 0.03));
    return { group: g, head, paper: paperG, update(t, u = {}) { const r = u.rustle || 0; paperG.rotation.set(0.04 * r * Math.sin(t * 9), Math.PI * W3.ss(0, 1, u.page || 0), 0.03 * r * Math.sin(t * 7)); } };
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S2 EP.3 'The Letter Without a Name' (2026-12-22) 추가: 손글씨 쪽지(같은 손 = 같은 글자 모양) · 시계탑(종 갈라짐) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, mat = W3.mat, mesh = W3.mesh;
  // 손글씨 한 글자: 글자마다 같은 시드(문자 코드)로 기울기·높이를 정해, 같은 사람이 쓴 종이는 같은 글자가 똑같이 생긴다. 'A' 는 크게 삐뚤어짐.
  const handChar = (g, ch, x, y, size, seed) => { const r = W3.rng(ch.charCodeAt(0) * 131 + seed), rot = ch === "A" ? -0.34 : (r() - 0.5) * 0.18, dy = (r() - 0.5) * size * 0.12;
    g.save(); g.translate(x, y + dy); g.rotate(rot); g.fillText(ch, 0, 0); if (ch === "A") { g.lineWidth = size * 0.06; g.beginPath(); g.moveTo(-size * 0.28, -size * 0.18); g.lineTo(size * 0.42, -size * 0.32); g.stroke(); } g.restore();
    return g.measureText(ch).width * (ch === " " ? 1 : 0.98); };
  // 손글씨 쪽지(얇은 종이 판, 로컬 +z 앞면). o.lines(대문자 줄들), o.hand(시드: 같은 손이면 같은 값), o.title(맨 위 작은 글씨, 선택), o.mark {line, idx}: 빨간 동그라미 칠 글자(set(k)), o.w·h·ink
  W3.prop.handNote = (o = {}) => { const THREE = T(), w = o.w || 0.4, h = o.h || 0.55, lines = o.lines || ["NO NAME"], hand = o.hand || 7, ink = o.ink || "#2E2440", key = "hand-" + lines.join("|") + "-" + hand;
    let markXY = null;
    const tex = (k) => W3.tex(key + "-" + Math.round(k * 8), 512, 704, (g, W, H) => { const r = W3.rng(97); g.fillStyle = "#F4E8CC"; g.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,80,40,${(r() * 0.05).toFixed(3)})`; g.fillRect(r() * W, r() * H, 3, 3); }
      g.strokeStyle = "#D9C49A"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = 150 + i * 66; g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); }
      if (o.title) { g.fillStyle = "#8A7A9A"; g.font = "700 30px Georgia, serif"; g.textAlign = "left"; g.fillText(o.title, 48, 84); }
      const size = o.size || 44; g.fillStyle = ink; g.strokeStyle = ink; g.font = `italic 700 ${size}px Georgia, serif`; g.textAlign = "left"; g.textBaseline = "alphabetic";
      lines.forEach((ln, li) => { let x = 52; const y = 140 + li * 66; for (let i = 0; i < ln.length; i++) { const cx = x; x += handChar(g, ln[i], x, y, size, hand); if (o.mark && o.mark.line === li && o.mark.idx === i) markXY = [cx + size * 0.32, y - size * 0.34]; } });
      if (k > 0 && markXY) { g.strokeStyle = "#D2382F"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.ellipse(markXY[0], markXY[1], 52, 46, -0.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2.1 * k); g.stroke(); }
    });
    const m = new THREE.MeshStandardMaterial({ map: tex(0), roughness: 0.95, color: o.tint || 0xC9C0AE }); const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); plane.castShadow = true; plane.receiveShadow = true; // tint: 종이가 블룸에 하얗게 날지 않게
    let last = 0;
    return { mesh: plane, set(k = 0) { const q = Math.round(W3.cl(k) * 8) / 8; if (q === last) return; last = q; m.map = tex(q); m.needsUpdate = true; } };
  };
  // 시계탑(돌 탑 + 시계판 + 꼭대기 아치 속 종 + 뾰족 지붕). 발 y=0, 앞 = +z, 높이 약 6.2. update(t, {crack 0~1 종 갈라짐, swing 0~1 종 흔들림, noon 0~1 시곗바늘 12시로})
  W3.prop.clockTower = (o = {}) => { const THREE = T(), g = new THREE.Group(), stone = mat(o.stone || 0x8C8496, { roughness: 0.95 }), dark = mat(0x4A4458), roof = mat(o.roof || 0x5A3A6A);
    const stoneTex = W3.tex("towerStone", 256, 256, (gg, w, h) => { const r = W3.rng(77); gg.fillStyle = "#8C8496"; gg.fillRect(0, 0, w, h); gg.strokeStyle = "#6E6878"; gg.lineWidth = 3; for (let y = 0; y < h; y += 32) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(w, y); gg.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < w; x += 64) { gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x, y + 32); gg.stroke(); } } for (let i = 0; i < 300; i++) { gg.fillStyle = `rgba(40,30,60,${(r() * 0.12).toFixed(2)})`; gg.fillRect(r() * w, r() * h, 4, 4); } }, [2, 6]);
    const body = mesh(new THREE.BoxGeometry(1.6, 4.4, 1.6), mat(0xFFFFFF, { map: stoneTex, roughness: 0.95 }), 0, 2.2, 0); g.add(body);
    g.add(mesh(new THREE.BoxGeometry(1.8, 0.16, 1.8), dark, 0, 4.45, 0));
    // 시계판
    const face = W3.tex("clockFace", 256, 256, (gg, w, h) => { gg.fillStyle = "#F2E6C8"; gg.beginPath(); gg.arc(w / 2, h / 2, w / 2 - 6, 0, Math.PI * 2); gg.fill(); gg.strokeStyle = "#3A2A4A"; gg.lineWidth = 10; gg.stroke(); gg.fillStyle = "#3A2A4A"; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; gg.save(); gg.translate(w / 2 + Math.sin(a) * 100, h / 2 - Math.cos(a) * 100); gg.rotate(a); gg.fillRect(-4, -12, 8, 24); gg.restore(); } });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.8, emissive: 0x332a1a, emissiveIntensity: 0.4 })); dial.position.set(0, 3.5, 0.81); g.add(dial);
    const handM = mat(0x2A1E36), hour = mesh(new THREE.BoxGeometry(0.06, 0.34, 0.02), handM, 0, 0, 0), minute = mesh(new THREE.BoxGeometry(0.04, 0.5, 0.02), handM, 0, 0, 0);
    const hP = new THREE.Group(), mP = new THREE.Group(); hP.position.set(0, 3.5, 0.83); mP.position.set(0, 3.5, 0.845); hour.position.y = 0.15; minute.position.y = 0.23; hP.add(hour); mP.add(minute); g.add(hP, mP);
    // 종루(네 기둥 + 아치 지붕) + 종
    [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].forEach(([x, z]) => g.add(mesh(new THREE.BoxGeometry(0.22, 1.3, 0.22), stone, x, 5.15, z)));
    g.add(mesh(new THREE.BoxGeometry(1.8, 0.18, 1.8), dark, 0, 5.85, 0));
    const cone = mesh(new THREE.ConeGeometry(1.35, 1.6, 4), roof, 0, 6.75, 0); cone.rotation.y = Math.PI / 4; g.add(cone);
    const pts = [[0.02, 0.62], [0.16, 0.6], [0.26, 0.5], [0.3, 0.3], [0.34, 0.1], [0.44, -0.02], [0.46, -0.06], [0.0, -0.06]].map(([x, y]) => new THREE.Vector2(x, y));
    const bellM = mat(0xC9A24A, { metalness: 0.6, roughness: 0.35, emissive: 0x3A2A08, emissiveIntensity: 0.3 });
    const bellP = new THREE.Group(); bellP.position.set(0, 5.68, 0); g.add(bellP);
    const bell = mesh(new THREE.LatheGeometry(pts, 32), bellM, 0, -0.66, 0); bellM.side = THREE.DoubleSide; bellP.add(bell);
    // 갈라진 금(종 앞면 지그재그)
    const crack = new THREE.Group(); bellP.add(crack); const cm = new THREE.MeshBasicMaterial({ color: 0x1A1020 }); let prev = [0.02, -0.1];
    [[-0.05, -0.22], [0.04, -0.32], [-0.03, -0.44], [0.06, -0.56], [0.0, -0.68]].forEach(([x, y], i) => { const dx = x - prev[0], dy = y - prev[1], L = Math.hypot(dx, dy); const s = new THREE.Mesh(new THREE.BoxGeometry(0.028, L, 0.01), cm); s.position.set((x + prev[0]) / 2, (y + prev[1]) / 2, 0.36 - (i * 0.012) + (y < -0.5 ? 0.08 : 0)); s.rotation.z = Math.atan2(-dx, dy); s.userData.i = i; crack.add(s); prev = [x, y]; });
    const shards = []; const R = W3.rng(19); for (let i = 0; i < 8; i++) { const s = mesh(new THREE.TetrahedronGeometry(0.05 + R() * 0.04), bellM, 0, 0, 0); s.userData.v = [R() * 2 - 1, R() * 1.2, 0.6 + R()]; s.visible = false; g.add(s); shards.push(s); }
    return { group: g, bell: bellP, dial,
      update(t, u = {}) { const c = u.crack || 0, sw = u.swing || 0, n = u.noon === undefined ? 1 : u.noon;
        bellP.rotation.z = sw * 0.32 * Math.sin(t * 5.5); hP.rotation.z = -(1 - n) * 1.2; mP.rotation.z = -(1 - n) * 5.5;
        crack.children.forEach((s) => { s.visible = c > s.userData.i / 5; });
        shards.forEach((s) => { const tau = (u.shardT || 0); s.visible = c >= 1 && tau > 0 && tau < 1.4; const p = W3.fall({ x: 0, y: 5.1, z: 0.4, vx: s.userData.v[0] * 0.8, vy: s.userData.v[1], vz: s.userData.v[2] * 0.6 }, tau, 9.8, 0); s.position.set(p[0], p[1], p[2]); s.rotation.set(tau * 6, tau * 4, 0); }); } };
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S2 EP.4 'Roommates' (2026-12-24) 추가: 마법학교 기숙사 방(침대 둘·가운데 아치 창·옆문·벽 날짜) · 바닥 분필 선 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, mat = W3.mat, mesh = W3.mesh, P = W3.prop;
  const plane = (w, h, m, x, y, z, ry = 0) => { const o = new (T().Mesh)(new (T().PlaneGeometry)(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; return o; };
  // 기숙사 방(학교 라벤더 돌벽 + 나무 바닥, 왼쪽 침대 보라 이불 = Adam, 오른쪽 침대 초록 이불 = Cedric, 가운데 아치 창 + 창턱, 침대마다 작은 책상, 왼쪽 벽 나무 문).
  // o.night(밤: 창 남색·랜턴 켬), o.days("3,617 DAYS" 왼쪽 침대 위 벽 날짜, 1화 양식 W3.prop.wallDays). update(t, {door 0~1 문 열림, daysK, tally})
  W3.place.dorm = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g);
    const fl = plane(16, 16, new THREE.MeshStandardMaterial({ map: W3.texPlanks("#B08D6A", "#7A5A40", 23, [7, 7]), roughness: 0.9 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const st = new THREE.MeshStandardMaterial({ map: W3.texStone("#C9C2D6", "#9A94B0", 29, [4, 2]), roughness: 0.95 });
    g.add(plane(10, 6, st, 0, 3, -3.2), plane(8, 6, st, -4.2, 3, 0.8, Math.PI / 2), plane(8, 6, st, 4.2, 3, 0.8, -Math.PI / 2));
    g.add(mesh(new THREE.BoxGeometry(10, 0.18, 0.1), mat(0x8A7AA8), 0, 0.09, -3.15));
    // 가운데 아치 창(밤 남색 / 낮 하늘) + 창살 + 창턱
    const winM = new THREE.MeshStandardMaterial({ color: o.night ? 0x1E2A5A : 0x9CCBEA, emissive: o.night ? 0x24306A : 0x6FA8D8, emissiveIntensity: o.night ? 0.5 : 0.12 });
    const shape = new THREE.Shape(); shape.moveTo(-0.7, 0); shape.lineTo(0.7, 0); shape.lineTo(0.7, 1.2); shape.absarc(0, 1.2, 0.7, 0, Math.PI, false); shape.lineTo(-0.7, 0);
    const win = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), winM); win.position.set(0, 1.6, -3.17); g.add(win);
    const fr = mat(0x5A3D2B); g.add(mesh(new THREE.BoxGeometry(0.06, 1.9, 0.04), fr, 0, 2.5, -3.15), mesh(new THREE.BoxGeometry(1.4, 0.06, 0.04), fr, 0, 2.3, -3.15), mesh(new THREE.BoxGeometry(1.7, 0.1, 0.3), fr, 0, 1.55, -3.05));
    if (o.night) { const moon = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ color: 0xFFF3C4 })); moon.position.set(0.32, 2.75, -3.16); g.add(moon); }
    // 침대 둘(머리 = 뒤 벽 쪽)
    const bed = (x, blanket) => { const b = new THREE.Group(); b.add(mesh(new THREE.BoxGeometry(1.3, 0.42, 2.3), mat(0x8C6A50), 0, 0.21, 0), mesh(new THREE.BoxGeometry(1.2, 0.16, 2.1), mat(0xF3EAD8), 0, 0.5, 0.05), mesh(new THREE.BoxGeometry(1.24, 0.12, 1.3), mat(blanket), 0, 0.6, 0.45), mesh(new THREE.BoxGeometry(0.7, 0.14, 0.4), mat(0xFFFFFF), 0, 0.64, -0.8), mesh(new THREE.BoxGeometry(1.3, 0.9, 0.12), mat(0x7A5A40), 0, 0.45, -1.15)); b.position.set(x, 0, -1.9); g.add(b); return b; };
    bed(-2.4, 0x6A4AA8); bed(2.4, 0x3E8A65);
    // 책상(침대 발치 옆) + 촛불
    [[-3.5, 0.6], [3.5, 0.6]].forEach(([x, z]) => { const d = P.desk({ w: 0.9, d: 0.6, h: 0.75 }); d.position.set(x, 0, z); d.rotation.y = Math.PI / 2; g.add(d); });
    const lan = P.lantern({ light: o.night ? 1.4 : 0.5, cord: 0.8 }); lan.group.position.set(0, 3.4, -1.2); g.add(lan.group);
    // 왼쪽 벽 문(경첩 = 뒤쪽 모서리)
    const hinge = new THREE.Group(); hinge.position.set(-4.15, 0, 1.6); g.add(hinge);
    const door = mesh(new THREE.BoxGeometry(0.08, 2.3, 1.1), new THREE.MeshStandardMaterial({ map: W3.texPlanks("#8C5A3C", "#6E4630", 31, [1, 2]), roughness: 0.85 }), 0, 1.15, 0.55); hinge.add(door);
    hinge.add(mesh(new THREE.SphereGeometry(0.05, 12, 8), mat(0xFFD166, { metalness: 0.5, roughness: 0.4 }), 0.08, 1.1, 0.98));
    g.add(mesh(new THREE.BoxGeometry(0.06, 2.45, 0.1), fr, -4.17, 1.22, 1.58), mesh(new THREE.BoxGeometry(0.06, 2.45, 0.1), fr, -4.17, 1.22, 2.76), mesh(new THREE.BoxGeometry(0.06, 0.1, 1.28), fr, -4.17, 2.42, 2.17));
    let days = null; if (o.days) { days = P.wallDays({ text: o.days, w: 2.6 }); days.mesh.position.set(-2.1, 2.75, -3.18); g.add(days.mesh); }
    return { group: g, days, lantern: lan, door: hinge, spots: { bedL: [-2.4, -1.9], bedR: [2.4, -1.9], center: [0, 0.4], door: [-3.6, 2.2] }, cam: { wide: [[0, 2.4, 7.5], [0, 1.4, -1]] },
      update(t, u = {}) { hinge.rotation.y = -1.4 * (u.door || 0); if (days) days.update(u.daysK === undefined ? 1 : u.daysK, u.tally === undefined ? 1 : u.tally); } };
  };
  // 이불 한 장(얇고 폭신한 판 + 접힌 끝단). color, w(폭), d(길이). 앞 = +z, 바닥에 놓으면 y=0 이 아래면
  W3.prop.blanket = (o = {}) => { const THREE = T(), g = new THREE.Group(), w = o.w || 0.9, d = o.d || 0.7, m = mat(o.color || 0x6A4AA8, { roughness: 1 });
    const b = mesh(new THREE.BoxGeometry(w, 0.06, d), m, 0, 0.03, 0); g.add(b);
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, w, 12), mat(o.trim || 0xF3EAD8, { roughness: 1 }), 0, 0.05, d / 2)); g.children[1].rotation.z = Math.PI / 2;
    return g; };
  // 바닥 분필 선(방 가운데를 앞뒤로 가르는 흰 선, 살짝 삐뚤). len 길이, update(k 0~1 뒤에서 앞으로 그어짐). 바닥 y 0.012
  W3.prop.chalkLine = (o = {}) => { const THREE = T(), len = o.len || 5, g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xF4F1E8, transparent: true, opacity: 0.9 }), segs = [], R = W3.rng(o.seed || 5), n = 10;
    for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.06, len / n + 0.02), m); s.rotation.x = -Math.PI / 2; s.rotation.z = (R() - 0.5) * 0.08; s.position.set((R() - 0.5) * 0.05, 0.012, -len / 2 + (i + 0.5) * len / n); g.add(s); segs.push(s); }
    return { group: g, update(k = 1) { segs.forEach((s, i) => { s.visible = k * n > i; }); } };
  };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S2 EP.5 'The Quiet Transfer Student' (2026-12-26) 추가: 학교 식당 · 식판 · 사탕 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE, mat = W3.mat, mesh = W3.mesh, P = W3.prop;
  const plane = (w, h, m, x, y, z, ry = 0) => { const o = new (T().Mesh)(new (T().PlaneGeometry)(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; return o; };
  // 학교 식당(라벤더 돌벽 + 높은 아치 창 셋 + 보라 깃발 + 매달린 등 + 나무 바닥). 긴 식탁 둘이 화면 깊이(z) 방향으로 놓이고 양옆에 긴 의자.
  // 식탁 1: x = -1.2, 식탁 2: x = 1.6, z -6 ~ 1.5. 식탁 윗면 y 0.8. o.hour(0 한낮 ~ 1 노을). spots.end1 = 식탁 1 앞쪽 끝 자리
  W3.place.hall = (scene, o = {}) => { const THREE = T(), g = new THREE.Group(); scene.add(g); const h = o.hour || 0;
    const fl = plane(30, 30, new THREE.MeshStandardMaterial({ map: W3.texPlanks("#9C7A58", "#6E5038", 37, [10, 10]), roughness: 0.9 }), 0, 0, -2); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const st = new THREE.MeshStandardMaterial({ map: W3.texStone("#C9C2D6", "#9A94B0", 41, [6, 3]), roughness: 0.95 });
    g.add(plane(14, 8, st, 0, 4, -8), plane(12, 8, st, -5, 4, -2, Math.PI / 2), plane(12, 8, st, 5, 4, -2, -Math.PI / 2));
    const sky = new THREE.Color(0xBFE3FF).lerp(new THREE.Color(0xFFB878), h);
    const winM = new THREE.MeshStandardMaterial({ color: sky, emissive: sky, emissiveIntensity: 0.18 });
    [-3, 0, 3].forEach((x) => { const sh = new THREE.Shape(); sh.moveTo(-0.6, 0); sh.lineTo(0.6, 0); sh.lineTo(0.6, 1.8); sh.absarc(0, 1.8, 0.6, 0, Math.PI, false); sh.lineTo(-0.6, 0);
      const w = new THREE.Mesh(new THREE.ShapeGeometry(sh, 20), winM); w.position.set(x, 2.0, -7.98); g.add(w); g.add(mesh(new THREE.BoxGeometry(0.06, 2.4, 0.04), mat(0x5A3D2B), x, 3.2, -7.96)); });
    [-4.2, 4.2].forEach((x) => { const b = P.banner({ color: 0x6A4AA8 }); b.position.set(x, 4.6, -7.9); g.add(b); });
    const wood = new THREE.MeshStandardMaterial({ map: W3.texWood("#B8875A", "#7A5432", 43, [1, 4]), roughness: 0.8 });
    [[-1.2], [1.6]].forEach(([x]) => {
      g.add(mesh(new THREE.BoxGeometry(1.1, 0.08, 7.5), wood, x, 0.8, -2.25));
      [[-0.45, -5.8], [0.45, -5.8], [-0.45, 1.3], [0.45, 1.3]].forEach(([dx, z]) => g.add(mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), mat(0x6E4A30), x + dx, 0.4, z)));
      [-1, 1].forEach((k) => { g.add(mesh(new THREE.BoxGeometry(0.36, 0.06, 7.3), wood, x + k * 0.85, 0.46, -2.25)); [-5.6, 1.1].forEach((z) => g.add(mesh(new THREE.BoxGeometry(0.06, 0.46, 0.06), mat(0x6E4A30), x + k * 0.85, 0.23, z))); });
    });
    const lamps = []; [-4.5, -1.5].forEach((z) => { const l = P.lantern({ light: 0.9, cord: 1.4 }); l.group.position.set(0.2, 5.0, z); g.add(l.group); lamps.push(l); });
    return { group: g, spots: { end1: [-1.2, 0.9], far1: [-1.2, -4.5], aisle: [0.2, 1.2], door: [0.2, 2.6] }, cam: { wide: [[0.2, 2.6, 7.5], [0.2, 1.2, -3]] }, update() {} };
  };
  // 식판(나무 쟁반 + 그릇 + 빵). 앞 = +z, 바닥 y=0(들고 있을 때는 손 높이로 옮김)
  W3.prop.tray = (o = {}) => { const THREE = T(), g = new THREE.Group();
    g.add(mesh(new THREE.BoxGeometry(0.5, 0.03, 0.34), mat(0xB8875A), 0, 0.015, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.07, 18), mat(0xF3EAD8), -0.1, 0.06, 0), mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.01, 18), mat(0xE8A04A), -0.1, 0.095, 0));
    const bread = mesh(new THREE.SphereGeometry(0.07, 14, 10), mat(0xC98B4A), 0.12, 0.06, 0.02); bread.scale.set(1.3, 0.7, 1); g.add(bread); return g; };
  // 사탕(동그란 알 + 양쪽 꼬인 포장). color(기본 코랄), s 크기. 옆으로 누운 모양(x 축 방향)
  W3.prop.candy = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1, c = o.color || 0xFF8A7A;
    g.add(mesh(new THREE.SphereGeometry(0.05 * s, 16, 12), mat(c, { roughness: 0.3, metalness: 0.1, emissive: c, emissiveIntensity: 0.15 }), 0, 0, 0));
    [-1, 1].forEach((k) => { const w = mesh(new THREE.ConeGeometry(0.035 * s, 0.06 * s, 10), mat(0xFFF3C4, { roughness: 0.5 }), k * 0.075 * s, 0, 0); w.rotation.z = k * Math.PI / 2; g.add(w); });
    return g; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S2 EP.7 "Red Eyes Under the Hood" (2026-12-30) 추가: 불덩이 · 충격파 고리 · 날아가는 후드 =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 불덩이(실습용 화염구): 발광 코어 + 바깥 불꽃 껍질 + 흩날리는 불티(닫힌 식). update(t, k=보이는 정도, wild=0~1 흔들림). light 는 그림자 없는 점광(o.light false 면 없음)
  W3.prop.fireball = (o = {}) => { const THREE = T(), g = new THREE.Group(), r = o.r || 0.22, R = W3.rng(o.seed || 707), n = o.n || 90;
    const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
    const core = new THREE.Mesh(new THREE.SphereGeometry(r * 0.6, 20, 14), new THREE.MeshBasicMaterial({ color: 0xFFF1C4 })); g.add(core);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial(Object.assign({ color: 0xFF8A3D, opacity: 0.75 }, add))); g.add(shell);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(r * 6, r * 6), new THREE.MeshBasicMaterial(Object.assign({ map: W3.tex("fireglow", 128, 128, (c, w) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 62); gr.addColorStop(0, "rgba(255,200,120,0.9)"); gr.addColorStop(0.4, "rgba(255,120,50,0.45)"); gr.addColorStop(1, "rgba(255,80,30,0)"); c.clearRect(0, 0, w, w); c.fillStyle = gr; c.fillRect(0, 0, w, w); }), opacity: 0.8 }, add))); g.add(glow);
    const sd = []; for (let i = 0; i < n; i++) sd.push([R() * 6.28, R() * 3.14, R(), 0.6 + R() * 0.8]);
    const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial(Object.assign({ color: 0xFFC060, size: r * 0.35, opacity: 0.9 }, add)), pts = new THREE.Points(geo, pm); pts.frustumCulled = false; g.add(pts);
    const light = o.light === false ? null : new THREE.PointLight(0xFF9A4A, 0, 6, 2); if (light) g.add(light);
    return { group: g, update(t, k = 1, wild = 0) { g.visible = k > 0.01; const f = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29) + wild * 0.15 * Math.sin(t * 41);
      core.scale.setScalar(k * f); shell.scale.setScalar(k * (2 - f) * (1 + 0.1 * wild)); glow.scale.setScalar(k * f); shell.material.opacity = 0.75 * k; glow.material.opacity = 0.8 * k; pm.opacity = 0.9 * k;
      if (light) light.intensity = 0.9 * k * f; glow.quaternion.copy(o.camera ? o.camera.quaternion : glow.quaternion);
      sd.forEach((s, i) => { const ph = (s[2] + t * 0.9 * s[3]) % 1, rr = r * (1 + 1.6 * ph * (1 + wild)); pos[i * 3] = rr * Math.sin(s[1]) * Math.cos(s[0] + t * wild * 3); pos[i * 3 + 1] = rr * Math.cos(s[1]) + ph * r * 1.5; pos[i * 3 + 2] = rr * Math.sin(s[1]) * Math.sin(s[0] + t * wild * 3); });
      geo.attributes.position.needsUpdate = true; } }; };
  // 충격파 고리(바닥과 나란한 납작한 고리가 퍼짐 + 바람 줄무늬). update(k: 0~1 퍼진 정도) — k 0 또는 1 이면 안 보임
  W3.prop.shockRing = (o = {}) => { const THREE = T(), g = new THREE.Group(), R = o.r || 3, col = new THREE.Color(o.color || 0xFFD9A0);
    const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), new THREE.MeshBasicMaterial(Object.assign({ color: col, opacity: 0 }, add))); ring.rotation.x = -Math.PI / 2; g.add(ring);
    const streaks = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.05), new THREE.MeshBasicMaterial(Object.assign({ color: 0xFFFFFF, opacity: 0 }, add))); s.userData.a = i * 0.628; g.add(s); streaks.push(s); }
    return { group: g, update(k) { const on = k > 0 && k < 1, e = 1 - Math.pow(1 - k, 2); ring.visible = on; ring.scale.setScalar(0.2 + R * e); ring.material.opacity = 0.8 * (1 - k);
      streaks.forEach((s, i) => { s.visible = on; const a = s.userData.a, d = 0.3 + R * 0.9 * e; s.position.set(Math.cos(a) * d, 0.4 + 0.25 * (i % 3), Math.sin(a) * d); s.rotation.set(0, -a, 0); s.material.opacity = 0.7 * (1 - k); }); } }; };
  // 날아가는 후드(Noct 후드 색의 천 껍질). (색은 noct3d 와 같음 #3B2340 + 테두리 #5A3762)
  W3.prop.flyingHood = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1;
    const cloth = new THREE.Mesh(new THREE.SphereGeometry(0.36 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), new THREE.MeshStandardMaterial({ color: 0x3B2340, roughness: 0.85, side: THREE.DoubleSide })); g.add(cloth);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31 * s, 0.035 * s, 8, 28), new THREE.MeshStandardMaterial({ color: 0x5A3762, roughness: 0.8 })); rim.rotation.x = Math.PI / 2; rim.position.y = -0.12 * s; g.add(rim);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16 * s, 0.4 * s, 12), new THREE.MeshStandardMaterial({ color: 0x3B2340, roughness: 0.85 })); tail.position.set(0, 0.05 * s, -0.34 * s); tail.rotation.x = -1.2; g.add(tail);
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    return g; };
})(typeof window !== "undefined" ? window : globalThis);

// ===== S2 EP.8 "Truce Over Pudding" (2027-01-01) 추가: 반으로 갈라지는 푸딩(접시 + 캐러멜 윗면 + 숟가락) =====
(function (root) {
  const W3 = root.W3, T = () => root.THREE;
  // 푸딩: 작은 흰 접시 위 크림색 푸딩(아래가 넓은 원기둥) + 갈색 캐러멜 윗면. set(split 0~1): 가운데를 따라 두 반쪽이 좌우(x)로 벌어짐. spoon: true 면 접시 옆 은 숟가락. s 크기
  W3.prop.pudding = (o = {}) => { const THREE = T(), g = new THREE.Group(), s = o.s || 1;
    const M = (c, r = 0.55, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: e ? c : 0x000000, emissiveIntensity: e });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.1 * s, 0.015 * s, 28), M(0xF6F2EA, 0.4)); plate.position.y = 0.008 * s; plate.receiveShadow = true; g.add(plate);
    const halves = [-1, 1].map((k) => { const h = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.072 * s, 0.085 * s, 24, 1, false, k < 0 ? Math.PI : 0, Math.PI), M(0xF6D98A, 0.45, 0.05)); body.position.y = 0.058 * s; body.castShadow = true; h.add(body);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.056 * s, 0.055 * s, 0.018 * s, 24, 1, false, k < 0 ? Math.PI : 0, Math.PI), M(0x8A4A1E, 0.3, 0.05)); top.position.y = 0.108 * s; h.add(top);
      const cut = new THREE.Mesh(new THREE.PlaneGeometry(0.13 * s, 0.1 * s), M(0xF1CF78, 0.5)); cut.rotation.y = Math.PI / 2; cut.position.y = 0.06 * s; h.add(cut);
      g.add(h); return h; });
    let spoon = null;
    if (o.spoon) { spoon = new THREE.Group(); const sm = M(0xC9CED6, 0.25); sm.metalness = 0.6;
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 12, 8), sm); bowl.scale.set(1, 0.35, 1.4); spoon.add(bowl);
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.005 * s, 0.006 * s, 0.13 * s, 8), sm); hd.rotation.x = Math.PI / 2; hd.position.z = 0.085 * s; spoon.add(hd);
      spoon.position.set(0.16 * s, 0.01 * s, 0); g.add(spoon); }
    const api = { group: g, spoon, set(split = 0) { const d = 0.09 * s * split; halves[0].position.x = -d; halves[1].position.x = d; halves[0].rotation.z = 0.15 * split; halves[1].rotation.z = -0.15 * split; } };
    api.set(0); return api; };
})(typeof window !== "undefined" ? window : globalThis);
