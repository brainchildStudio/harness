// 위젯 격자를 분야별로 Figma 에 캡처해요. 브라우저 창은 띄우지 않고 헤드리스로 해요.
// 먼저 Figma MCP generate_figma_design 을 분야 수만큼 불러 캡처 ID 를 받고, 개발 서버를 켠 뒤:
//   node scripts/figma-capture-widgets.mjs <promptId> <캡처ID 분야 순서대로...> ["?preset=blue"]
// 컴포넌트 탭은 쿼리에 tab=components 를 넣고, 묶음이 길어 CAP_H=20000 으로 세로를 늘려요.
// 끝나면 같은 도구에 captureId 를 넘겨 completed 를 확인해요.
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const query = args.at(-1)?.startsWith("?") ? args.pop() : "?preset=blue";
const [prompt, ...ids] = args;
if (!prompt || !ids.length) {
  console.log("사용: node scripts/figma-capture-widgets.mjs <promptId> <캡처ID...> [?쿼리]");
  process.exit(1);
}
const base = process.env.SHOT_BASE ?? "http://localhost:5188/";
const b = await chromium.launch({ headless: true });
// 위젯은 화면 근처에서만 그려지니, 세로를 길게 잡아 전부 살아 있게 해요
const p = await b.newPage({ viewport: { width: 1440, height: Number(process.env.CAP_H ?? 9000) } });
await p.goto(`${base}${query}&motion=off`, { waitUntil: "networkidle" });
await p.waitForTimeout(4000);
const grids = await p.evaluate(() => {
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--surface-canvas").trim() || "#ffffff";
  return [...document.querySelectorAll(".shelf-grid")].map((g, i) => {
    g.setAttribute("data-cap", String(i));
    g.style.backgroundColor = bg;
    g.style.padding = "24px";
    return { i, widgets: g.querySelectorAll("[data-widget]").length, sleeping: g.querySelectorAll("[data-widget] > [aria-hidden]").length };
  });
});
console.log(JSON.stringify(grids));
const script = await p.context().request.get("https://mcp.figma.com/mcp/html-to-design/capture.js");
await p.evaluate((s) => { const el = document.createElement("script"); el.textContent = s; document.head.appendChild(el); }, await script.text());
await p.waitForTimeout(500);
for (const [i, id] of ids.entries()) {
  // 보내기를 마쳐도 약속이 끝나지 않을 때가 있어 60초에서 끊고 다음으로 가요. 결과는 MCP 쪽에서 확인해요
  const res = await p.evaluate(([id, prompt, i]) => Promise.race([
    window.figma.captureForDesign({ captureId: id, endpoint: `https://mcp.figma.com/mcp/capture/${id}/submit?bindVariables=true&promptId=${prompt}`, selector: `[data-cap="${i}"]` }).then(() => "sent"),
    new Promise((ok) => setTimeout(() => ok("waited 60s"), 60000)),
  ]), [id, prompt, i]);
  console.log(i, id.slice(0, 8), res);
}
await b.close();
