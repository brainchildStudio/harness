// 헤드리스 캡처. 사용: node scripts/shots.mjs <저장경로.png> <쿼리> <너비> [--full] [--wait ms]
// 예: node scripts/shots.mjs docs/shots/m2/h-1440-light.png "?tab=harness" 1440 --full
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const [out, query = "", w = "1440", ...rest] = process.argv.slice(2);
const full = rest.includes("--full");
const ei = rest.indexOf("--el");
const el = ei >= 0 ? rest[ei + 1] : null;
const wi = rest.indexOf("--wait");
const wait = wi >= 0 ? Number(rest[wi + 1]) : 2600;
const base = process.env.SHOT_BASE ?? "http://localhost:5188/";
mkdirSync(dirname(out), { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(w) < 600 ? 844 : 960 }, deviceScaleFactor: el ? 2 : 1 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(base + query, { waitUntil: "networkidle" });
await page.waitForTimeout(wait);
if (full) {
  // 화면에 들어올 때 그려지는 칸을 위해 끝까지 내려갔다 올라온다
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(250);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1800);
}
if (el) {
  await page.locator(el).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await page.locator(el).first().screenshot({ path: out });
} else await page.screenshot({ path: out, fullPage: full });
if (errors.length) console.log("콘솔 오류:", errors.slice(0, 5));
await browser.close();
console.log("saved", out);
