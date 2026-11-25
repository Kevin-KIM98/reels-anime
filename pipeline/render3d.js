// 3D(three.js) 장면 미리보기·렌더 (code-anime-reels 스킬 8장, 2026-11-25 영주 결정: 코드 애니메이션은 3D).
// node pipeline/render3d.js <scene.html> stills <outDir> t1,t2,...
// node pipeline/render3d.js <scene.html> video <seconds>   → stdout으로 JPEG 연속 출력
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
(async () => {
  const [scene, mode, a, b] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const [file, query] = scene.split("?"); // 장면 경로 뒤 ?a=b 쿼리 허용(시트 페이지용)
  await page.goto("file://" + path.resolve(file) + (query ? "?" + query : ""));
  await page.evaluate(() => window.ready);
  if (mode === "stills") {
    fs.mkdirSync(a, { recursive: true });
    for (const t of b.split(",")) { await page.evaluate((v) => window.seek(v), +t); await page.screenshot({ path: path.join(a, "t" + (+t).toFixed(2) + ".png") }); }
  } else {
    const n = Math.round(+a * 30);
    for (let i = 0; i < n; i++) {
      await page.evaluate((t) => window.seek(t), i / 30);
      const buf = await page.screenshot({ type: "jpeg", quality: 92 });
      if (!process.stdout.write(buf)) await new Promise((r) => process.stdout.once("drain", r));
    }
  }
  await browser.close();
  if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
})();
