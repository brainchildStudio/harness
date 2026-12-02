// 한글 글자 아이콘의 글자 모양 참고 이미지를 만든다. 사용: node scripts/clay-glyphs.mjs
// tools/clay/icons/hangul/*.json 의 glyph 글자를 로컬 Pretendard Black 으로 흰 바탕 검은 글자 1024px PNG 로 써서
// tools/clay/refs/glyphs/<id>.png 에 둔다. GPT 가 한글 획을 틀리게 그리지 않도록 -i 로 넣는 정확한 글자 모양이다.
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";

const dir = "tools/clay/icons/hangul";
// 빈 페이지에서는 file:// 글꼴이 막히니 data URL 로 넣는다
const font = `data:font/otf;base64,${readFileSync("node_modules/pretendard/dist/public/static/Pretendard-Black.otf").toString("base64")}`;
mkdirSync("tools/clay/refs/glyphs", { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const def = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  const text = def.parts.find((p) => p.shape === "glyph").text;
  await page.setContent(`<style>@font-face{font-family:P;src:url(${font})}html,body{margin:0;background:#fff}body{width:1024px;height:1024px;display:grid;place-items:center}span{font:900 760px/1 P;color:#000}</style><span>${text}</span>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `tools/clay/refs/glyphs/${def.id}.png` });
  console.log("saved", def.id, text);
}
await browser.close();
