// 실제 화면에서 누르는 요소의 크기를 잰다. 정적 검사가 못 보는 컴포넌트와 CSS 가 만드는 높이를 확인하는 용도.
// 사용: node scripts/touch-audit.mjs [주소] [너비] [--touch]  (--touch 는 pointer: coarse 를 켠다)
import { chromium } from "playwright-core";

const url = process.argv[2] ?? "http://localhost:5188/";
const width = Number(process.argv[3] ?? 1440);
const touch = process.argv.includes("--touch");
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width, height: 1000 }, hasTouch: touch, isMobile: touch });
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const rows = await page.evaluate(() => {
  const sel = 'button, a[href], [role="button"], [role="tab"], [role="radio"], .ant-segmented-item, input, [role="switch"]';
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // ::after 로 넓힌 누르는 영역도 센다
    const after = getComputedStyle(el, "::after");
    const ah = after.content !== "none" && after.position === "absolute" ? parseFloat(after.height) || 0 : 0;
    const eff = Math.max(r.height, ah);
    if (eff < 44) {
      const path = [];
      for (let e = el; e && path.length < 4; e = e.parentElement) path.push(e.tagName.toLowerCase() + (e.getAttribute("aria-label") ? `[${e.getAttribute("aria-label")}]` : "") + (typeof e.className === "string" && e.className ? "." + e.className.split(/\s+/)[0] : ""));
      out.push({ h: Math.round(eff * 10) / 10, w: Math.round(r.width), text: (el.textContent || "").trim().slice(0, 12), path: path.join(" < ") });
    }
  }
  return out;
});
console.log(JSON.stringify(rows, null, 1));
console.log(`44px 미만 ${rows.length}개`);
await browser.close();
