// 브라우저(헤드리스 크롬)에서 core 를 돌려 Node 결과와 같은지 비교한다. 사이트 빌드에는 들어가지 않는다.
// 사용: node scripts/browser-lint/check.mjs
import { createServer } from "vite";
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { lintSource, fixSource } from "../../tools/ds-lint/lint.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const server = await createServer({ root, configFile: false, logLevel: "error", optimizeDeps: { entries: ["scripts/browser-lint/index.html"] }, server: { port: 5199, strictPort: false } });
await server.listen();
const url = server.resolvedUrls.local[0] + "scripts/browser-lint/index.html";
const browser = await chromium.launch({ headless: true });
let failed = false;
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  const results = await page.evaluate(() => window.__run());
  if (errors.length) console.log("브라우저 오류:", errors);
  let totalB = 0;
  let totalN = 0;
  for (const r of results) {
    const text = readFileSync(resolve(root, r.name), "utf8");
    const vs = lintSource(r.name, text).map((v) => [v.line, v.col, v.ruleId, v.fix ? `${v.fix.start}:${v.fix.end}:${v.fix.text}` : ""]);
    const fx = fixSource(r.name, text);
    const same = JSON.stringify(vs) === JSON.stringify(r.violations) && fx.text === r.fixedText && fx.remaining.length === r.remaining;
    totalB += r.violations.length;
    totalN += vs.length;
    if (!same) failed = true;
    console.log(`${same ? "같음" : "다름"}  ${r.name}  브라우저 ${r.violations.length} / Node ${vs.length}  (수정 후 남음 ${r.remaining} / ${fx.remaining.length})`);
  }
  console.log(`합계 브라우저 ${totalB} / Node ${totalN}`);
  if (errors.length) failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
