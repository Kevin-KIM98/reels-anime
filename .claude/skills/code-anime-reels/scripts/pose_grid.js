#!/usr/bin/env node
// 캐릭터 모듈 점검용 격자 PNG — 표정 전부 + 립싱크 3단계 + 동작 × 위상(기본 4단계)을 한 장으로 렌더한다.
// 시트를 만들기 전에, 또는 동작을 고친 뒤에 돌려 그림 깨짐(다리 붙음·그림자 샘·서 있기로 보이는 앉기 등)을 눈으로 잡는다.
//
// 사용법:
//   node scripts/pose_grid.js --name Lina --out lina-grid.png characters/adam.js characters/lina.js [--phases 4] [--expr neutral]
//   모듈은 적힌 순서대로 <script>로 불러온다(의존하는 모듈을 앞에: 펫은 호스트 뒤에).
// 검사:
//   - 모듈 소스에 Date.now / Math.random / performance.now 가 있으면 경고(렌더가 결정적이지 않게 된다)
//   - svg(opts) 를 두 번 불러 같은 문자열인지 확인(순수 함수 계약)
//   - 페이지 오류(알 수 없는 pose/expression 등)가 있으면 종료 코드 1
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");

function parseArgs(argv) {
  const o = { modules: [], phases: 4, expr: "neutral", keep: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--name") o.name = argv[++i];
    else if (a === "--out") o.out = argv[++i];
    else if (a === "--phases") o.phases = +argv[++i];
    else if (a === "--expr") o.expr = argv[++i];
    else if (a === "--keep") o.keep = true;
    else o.modules.push(a);
  }
  if (!o.name || !o.out || !o.modules.length) {
    console.error("usage: node pose_grid.js --name <ExportName> --out <grid.png> <module.js> [more modules...] [--phases 4] [--expr neutral] [--keep]");
    process.exit(2);
  }
  return o;
}

(async () => {
  const a = parseArgs(process.argv.slice(2));
  const mods = a.modules.map((m) => path.resolve(m));
  for (const m of mods) {
    const src = fs.readFileSync(m, "utf8");
    const bad = src.match(/Date\.now|Math\.random|performance\.now|requestAnimationFrame|setInterval|setTimeout/g);
    if (bad) console.warn(`WARN ${path.basename(m)}: 결정적이지 않은 호출 ${[...new Set(bad)].join(", ")}`);
  }
  const html = `<!doctype html><html><head><meta charset="utf-8">
<style>html,body{margin:0;background:#F4F1FB;font-family:"DejaVu Sans",sans-serif}svg{display:block}*{animation:none!important;transition:none!important}</style>
</head><body><svg id="grid"></svg>
${mods.map((m) => `<script src="file://${m}"></script>`).join("\n")}
<script>
window.build = (NAME, PH, EXPR) => {
  const X = window[NAME];
  if (!X) throw new Error("window." + NAME + " 이 없다. 모듈이 root." + NAME + " 으로 내보내는지 확인");
  const H = X.HEIGHT || 470;
  const CW = 170, PAD = 14, LX = 150;
  const poses = X.POSES || [], exprs = X.EXPRESSIONS || [];
  const phases = Array.from({ length: PH }, (_, i) => i / PH);
  const cols = Math.max(exprs.length + 3, PH);
  const rows = [];
  // 1행: 표정 + 립싱크
  rows.push({ label: "expressions · lip 0/1/2", cells: exprs.map((e) => ({ opts: { expression: e }, cap: e }))
    .concat([0, 1, 2].map((m) => ({ opts: { mouth: m }, cap: "mouth " + m }))) });
  // 동작마다 한 행
  for (const p of poses) {
    const ph = (p === "enter" || p === "exit") ? phases.map((v) => 0.5 + v / 2) : phases;   // 등퇴장은 후반 위상(화면 안)
    rows.push({ label: p, cells: ph.map((v) => ({ opts: { pose: p, p: v, expression: EXPR }, cap: "p " + v.toFixed(2) })) });
  }
  // 각 셀을 그려 보고 행 단위로 경계 상자를 합쳐 viewBox 를 정한다(같은 행은 같은 축척 → 위상끼리 비교 가능)
  const g = document.getElementById("grid");
  let det = true;
  const meas = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.appendChild(meas);
  rows.forEach((r) => {
    let bb = { x0: -H * 0.5, y0: -H, x1: H * 0.5, y1: 20 };
    r.cells.forEach((c) => {
      let inner = "";
      try {
        if (X.shadow) inner += X.shadow(c.opts);
        const a1 = X.svg(c.opts), a2 = X.svg(c.opts);
        if (a1 !== a2) det = false;
        inner += a1;
      } catch (e) { c.err = e.message; console.error(r.label + "/" + c.cap + ": " + e.message); }
      c.inner = inner;
      meas.innerHTML = inner;
      const b = meas.getBBox();
      if (b.width) { bb.x0 = Math.min(bb.x0, b.x); bb.y0 = Math.min(bb.y0, b.y); bb.x1 = Math.max(bb.x1, b.x + b.width); bb.y1 = Math.max(bb.y1, b.y + b.height); }
    });
    const m = 24, w = bb.x1 - bb.x0 + 2 * m, h = bb.y1 - bb.y0 + 2 * m;
    r.vb = \`\${bb.x0 - m} \${bb.y0 - m} \${w} \${h}\`;
    r.ch = Math.round((CW - 6) * h / w) + 32;
  });
  g.removeChild(meas);
  const W = LX + cols * (CW + PAD) + PAD, Ht = PAD + rows.reduce((a, r) => a + r.ch + PAD, 0);
  let s = "", y = PAD;
  rows.forEach((r) => {
    const CH = r.ch;
    s += \`<text x="12" y="\${y + CH / 2}" font-size="15" font-weight="bold" fill="#22223B">\${r.label}</text>\`;
    r.cells.forEach((c, ci) => {
      const x = LX + ci * (CW + PAD);
      const inner = \`<line x1="-5000" y1="0" x2="5000" y2="0" stroke="#DDD6F3" stroke-width="5"/>\` +
        (c.err ? \`<text y="\${-H / 2}" font-size="40" text-anchor="middle" fill="#E85D75">ERR</text>\` : c.inner);
      s += \`<rect x="\${x}" y="\${y}" width="\${CW}" height="\${CH}" rx="12" fill="#fff" stroke="#DDD6F3" stroke-width="2"/>\`;
      s += \`<svg x="\${x + 3}" y="\${y + 3}" width="\${CW - 6}" height="\${CH - 26}" viewBox="\${r.vb}">\${inner}</svg>\`;
      s += \`<text x="\${x + CW / 2}" y="\${y + CH - 8}" font-size="13" text-anchor="middle" fill="#55537A">\${c.cap}</text>\`;
    });
    y += CH + PAD;
  });
  g.setAttribute("width", W); g.setAttribute("height", Ht); g.setAttribute("viewBox", \`0 0 \${W} \${Ht}\`);
  g.innerHTML = s;
  return { w: W, h: Ht, deterministic: det, poses: poses.length, expressions: exprs.length };
};
</script></body></html>`;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pose-grid-"));
  const page = path.join(tmpDir, "grid.html");
  fs.writeFileSync(page, html);
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const errors = [];
  tab.on("pageerror", (e) => errors.push(e.message));
  tab.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await tab.goto("file://" + page);
  let info;
  try {
    info = await tab.evaluate(([n, ph, ex]) => window.build(n, ph, ex), [a.name, a.phases, a.expr]);
    await tab.setViewportSize({ width: Math.ceil(info.w), height: Math.ceil(info.h) });
    await tab.screenshot({ path: path.resolve(a.out), fullPage: true });
  } catch (e) { errors.push(e.message); }
  await browser.close();
  if (!a.keep) fs.rmSync(tmpDir, { recursive: true, force: true });
  if (info) {
    console.log(`${a.out}: ${info.expressions} expressions · ${info.poses} poses × ${a.phases} phases · ${info.w}×${info.h}`);
    if (!info.deterministic) { errors.push("svg(opts) 를 두 번 불렀을 때 결과가 다르다(순수 함수 계약 위반)"); }
  }
  if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
})();
