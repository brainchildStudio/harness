// 검사 작업대(/app/check)를 헤드리스 크롬으로 열어, 화면에 나온 위반 수가 Node 검사(ds-lint)와 같은지 대조한다.
// 붙여 넣기 → 검사 → 자동 수정을 실제 화면에서 누르고, 파일마다 Node 의 lintSource, fixSource 결과와 비교해요.
// 사용: pnpm check-lane
import { createServer } from "vite";
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { fixSource, lintSource, loadConfig } from "../tools/ds-lint/lint.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = loadConfig(root);
const FILES = ["fixtures/transfer-confirm.before.tsx", "fixtures/transfer-confirm.after.tsx", "fixtures/transfer-confirm.final.tsx", "fixtures/pr-demo-screen.tsx", "scripts/browser-lint/sample.html"];

const server = await createServer({ root, configFile: resolve(root, "vite.config.ts"), logLevel: "error", server: { port: 5197, strictPort: false } });
await server.listen();
const url = server.resolvedUrls.local[0] + "app/check";
const browser = await chromium.launch({ headless: true });
let failed = false;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url, { waitUntil: "load" });
  const count = async () => Number((await page.locator(".ck-sum b").first().innerText()).replace(/\D/g, ""));
  for (const f of FILES) {
    const text = readFileSync(resolve(root, f), "utf8");
    const want = lintSource(f, text, cfg).filter((v) => !v.suppressed).length;
    const fixed = fixSource(f, text, cfg);
    await page.getByRole("button", { name: "비우기" }).click().catch(() => undefined);
    await page.locator(".ck-input").fill(text);
    const run = page.locator(".wb-head .is-primary");
    await page.waitForFunction(() => !document.querySelector(".wb-head .is-primary")?.hasAttribute("disabled"), null, { timeout: 60000 });
    await run.click();
    await page.locator(".ck-sum").waitFor();
    const got = await count();
    let after = "-";
    let okFix = true;
    if (fixed.applied.length > 0) {
      await run.click();
      await page.waitForFunction((n) => document.querySelector(".ck-sum b")?.textContent === `${n}건`, fixed.remaining.length, { timeout: 10000 }).catch(() => undefined);
      after = await count();
      okFix = after === fixed.remaining.length;
    }
    const same = got === want && okFix;
    if (!same) failed = true;
    console.log(`${same ? "같음" : "다름"}  ${f}  화면 ${got} / Node ${want}  (자동 수정 뒤 화면 ${after} / Node ${fixed.remaining.length})`);
    await page.getByRole("button", { name: "코드 편집" }).click();
  }
  if (errors.length) {
    console.log("브라우저 오류:", errors);
    failed = true;
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
