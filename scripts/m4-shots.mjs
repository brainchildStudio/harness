// M4: 앱 화면을 헤드리스로 찍고(전·후), 두 장의 차이를 잰다. 소리 없음, 창 없음.
// 사용:
//   node scripts/m4-shots.mjs shoot <앱> <before|after> <기본 주소>
//   node scripts/m4-shots.mjs diff <앱>
// 결과: docs/m4/shots/<앱>/<화면>-<before|after|diff>.png, diff 는 docs/m4/shots/<앱>/diff.json 에도 적는다.
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const here = resolve(import.meta.dirname, "..");
const [mode, app, stage, base] = process.argv.slice(2);
const FIXED = new Date("2026-11-28T20:30:00+09:00");

const SCREENS = {
  "fukuoka-now": {
    viewport: { width: 390, height: 844 },
    list: [
      ["home", "#/"],
      ["yatai", "#yatai"],
      ["food", "#food"],
      ["tax", "#tax"],
    ],
  },
  akasha: {
    viewport: { width: 390, height: 844 },
    // 세 번째 값은 눌러 갈 버튼 글자들(처음 입장 화면은 건너뛰기로 넘김)
    list: [["home", "app/", ["건너뛰기"]], ["today", "app/", ["건너뛰기", "오늘"]], ["tarot", "app/", ["건너뛰기", "타로"]], ["settings", "app/", ["건너뛰기", "설정"]]],
  },
};
const cfg = SCREENS[app];
const dir = join(here, "docs/m4/shots", app);
mkdirSync(dir, { recursive: true });

if (mode === "shoot") {
  const browser = await chromium.launch({ headless: true, args: ["--mute-audio"] });
  const ctx = await browser.newContext({ viewport: cfg.viewport, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "ko-KR", serviceWorkers: "block" });
  await ctx.route("**/*", (r) => (new URL(r.request().url()).hostname === "localhost" ? r.continue() : r.abort()));
  const results = [];
  for (const [name, hash, steps = []] of cfg.list) {
    const page = await ctx.newPage();
    await page.clock.setFixedTime(FIXED);
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(base + (hash.startsWith("#") ? "" : hash), { waitUntil: "load" });
    if (hash.startsWith("#")) {
      await page.evaluate((h) => (location.hash = h), hash);
    }
    if (steps.length) await page.waitForTimeout(1500);
    for (const t of steps) {
      // 먼저 입장한 화면에서 이미 넘겼다면 건너뛰기는 없어요
      await page.locator("button:visible", { hasText: t }).first().click({ timeout: t === "건너뛰기" ? 2500 : 30000 }).catch((e) => { if (t !== "건너뛰기") throw e; });
      await page.waitForTimeout(1800);
    }
    await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: join(dir, `${name}-${stage}.png`), fullPage: false });
    await page.screenshot({ path: join(dir, `${name}-full-${stage}.png`), fullPage: true });
    results.push({ name, errors: errors.slice(0, 3) });
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify(results));
} else if (mode === "diff") {
  const browser = await chromium.launch({ headless: true, args: ["--mute-audio"] });
  const page = await browser.newPage();
  const out = [];
  for (const [name] of cfg.list) {
    for (const suffix of ["", "-full"]) {
      const a = join(dir, `${name}${suffix}-before.png`);
      const b = join(dir, `${name}${suffix}-after.png`);
      if (!existsSync(a) || !existsSync(b)) continue;
      const res = await page.evaluate(
        async ([ua, ub]) => {
          const load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = u; });
          const [ia, ib] = await Promise.all([load(ua), load(ub)]);
          const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
          const px = (img) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#f0f"; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0); return g.getImageData(0, 0, w, h); };
          const da = px(ia), db = px(ib);
          const o = document.createElement("canvas"); o.width = w; o.height = h;
          const g = o.getContext("2d"); const od = g.createImageData(w, h);
          let n = 0, strong = 0, minX = w, minY = h, maxX = -1, maxY = -1;
          for (let i = 0; i < w * h; i++) {
            const k = i * 4;
            const d = Math.max(Math.abs(da.data[k] - db.data[k]), Math.abs(da.data[k + 1] - db.data[k + 1]), Math.abs(da.data[k + 2] - db.data[k + 2]));
            const same = d === 0;
            if (!same) { n++; if (d > 24) strong++; const x = i % w, y = (i / w) | 0; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
            od.data[k] = same ? 255 : 255; od.data[k + 1] = same ? 255 : d > 24 ? 0 : 150; od.data[k + 2] = same ? 255 : 0; od.data[k + 3] = same ? 40 : 255;
            if (same) { od.data[k] = da.data[k]; od.data[k + 1] = da.data[k + 1]; od.data[k + 2] = da.data[k + 2]; od.data[k + 3] = 70; }
          }
          g.putImageData(od, 0, 0);
          return { w, h, sizeA: [ia.width, ia.height], sizeB: [ib.width, ib.height], changed: n, strong, ratio: n / (w * h), strongRatio: strong / (w * h), bbox: n ? [minX, minY, maxX, maxY] : null, png: o.toDataURL("image/png") };
        },
        ["data:image/png;base64," + readFileSync(a).toString("base64"), "data:image/png;base64," + readFileSync(b).toString("base64")],
      );
      writeFileSync(join(dir, `${name}${suffix}-diff.png`), Buffer.from(res.png.split(",")[1], "base64"));
      delete res.png;
      out.push({ screen: name + suffix, ...res });
    }
  }
  await browser.close();
  writeFileSync(join(dir, "diff.json"), JSON.stringify(out, null, 2) + "\n");
  for (const r of out) console.log(`${r.screen}: 바뀐 픽셀 ${(r.ratio * 100).toFixed(2)}% (뚜렷한 것 ${(r.strongRatio * 100).toFixed(2)}%) 크기 ${r.sizeA} -> ${r.sizeB}`);
}
