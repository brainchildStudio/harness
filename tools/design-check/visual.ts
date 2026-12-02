// 시각 회귀: 주요 화면을 헤드리스 크롬으로 찍어 기준 이미지와 픽셀 단위로 견준다. 소리와 창이 없어요.
// 기준 이미지는 운영체제마다 글자 모양이 달라서 tests/visual/baseline/<운영체제>/ 에 따로 둬요(CI 는 linux).
import { execFileSync } from "node:child_process";
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { evaluateVisual, type VisualResult, type VisualShot } from "./check.ts";

/** 이 비율까지는 같은 화면으로 봐요(글자 가장자리 번짐 정도) */
export const THRESHOLD = Number(process.env.DESIGN_CHECK_THRESHOLD ?? 0.001);

const SCREENS = [
  { id: "widgets", query: "" },
  { id: "components", query: "tab=components" },
  { id: "harness", query: "tab=harness" },
];
const THEMES = ["light", "dark"] as const;
const SIZES = [
  { w: 1440, h: 960 },
  { w: 390, h: 844 },
];

const MIME: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon" };

function serve(dist: string): Promise<{ server: Server; url: string }> {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent((req.url ?? "/").split("?")[0])).replace(/^(\.\.[/\\])+/, "");
    let file = join(dist, path);
    if (!existsSync(file) || statSync(file).isDirectory()) file = join(dist, path.endsWith("/") ? path : `${path}/`, "index.html");
    if (!existsSync(file)) file = join(dist, "index.html");
    res.setHeader("content-type", MIME[extname(file)] ?? "application/octet-stream");
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ server, url: `http://127.0.0.1:${(server.address() as { port: number }).port}/` })));
}

/** 화면이 매번 같게 나오도록: 시계 고정, 난수 고정, 반복 갱신(시세 흔들림) 끄기 */
const STILL = `
  (() => {
    let s = 20261202;
    Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const set = window.setInterval.bind(window);
    window.setInterval = (fn, ms, ...a) => (ms >= 1000 ? 0 : set(fn, ms, ...a));
  })();
`;

export function build(root: string) {
  execFileSync("pnpm", ["exec", "vite", "build"], { cwd: root, stdio: "inherit" });
}

export async function runVisual(root: string, out: string, opts: { updateBaseline?: boolean } = {}): Promise<VisualResult> {
  const dist = join(root, "dist");
  if (!existsSync(join(dist, "index.html"))) throw new Error("dist 가 없어요. 먼저 빌드해 주세요.");
  const platform = process.platform;
  const baseDir = join(root, "tests/visual/baseline", platform);
  const shotDir = join(root, out, "shots");
  const diffDir = join(root, out, "diff");
  for (const d of [shotDir, diffDir]) mkdirSync(d, { recursive: true });

  const { server, url } = await serve(dist);
  const browser = await chromium.launch({ headless: true, args: ["--mute-audio", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-lcd-text"] });
  const shots: VisualShot[] = [];
  try {
    for (const size of SIZES) {
      for (const screen of SCREENS) {
        for (const theme of THEMES) {
          const name = `${screen.id}-${size.w}-${theme}`;
          // 화면마다 새 컨텍스트: 같은 컨텍스트의 두 번째 페이지는 들어올 때 그려지는 칸이 안 그려질 때가 있어요
          const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "ko-KR", colorScheme: "light", serviceWorkers: "block" });
          await ctx.addInitScript(STILL);
          const page = await ctx.newPage();
          await page.clock.setFixedTime(new Date("2026-12-02T09:00:00+09:00"));
          const q = [screen.query, `theme=${theme}`, "motion=off"].filter(Boolean).join("&");
          await page.goto(`${url}?${q}`, { waitUntil: "networkidle" });
          await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
          await page.evaluate("document.fonts.ready");
          await page.waitForTimeout(900);
          // 화면에 들어올 때 그려지는 칸이 있어서 끝까지 내려갔다 올라와요
          const height = Number(await page.evaluate("document.documentElement.scrollHeight"));
          for (let y = 0; y < height; y += 500) {
            await page.evaluate(`window.scrollTo(0, ${y})`);
            await page.waitForTimeout(150);
          }
          await page.evaluate("window.scrollTo(0, 0)");
          // 멀어진 위젯이 떨어질 때까지 기다려요. 맨 위에서 찍으면 어느 칸이 그려져 있는지가 늘 같아요.
          await page.waitForTimeout(2000);
          await page.screenshot({ path: join(shotDir, `${name}.png`), fullPage: true });
          await ctx.close();
          shots.push(compare(name, join(shotDir, `${name}.png`), join(baseDir, `${name}.png`), join(diffDir, `${name}.png`)));
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (opts.updateBaseline) {
    mkdirSync(baseDir, { recursive: true });
    for (const s of shots) copyFileSync(join(shotDir, `${s.name}.png`), join(baseDir, `${s.name}.png`));
  }
  const result = evaluateVisual(platform, THRESHOLD, shots);
  writeFileSync(join(root, out, "visual.json"), JSON.stringify(result, null, 2));
  return result;
}

function compare(name: string, shotPath: string, basePath: string, diffPath: string): VisualShot {
  if (!existsSync(basePath)) return { name, status: "new", diffPixels: 0, ratio: 0 };
  const a = PNG.sync.read(readFileSync(basePath));
  const b = PNG.sync.read(readFileSync(shotPath));
  if (a.width !== b.width || a.height !== b.height) return { name, status: "size", diffPixels: 0, ratio: 0 };
  const diff = new PNG({ width: a.width, height: a.height });
  const diffPixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1, diffColor: [255, 0, 80] });
  const ratio = diffPixels / (a.width * a.height);
  if (ratio > THRESHOLD) writeFileSync(diffPath, PNG.sync.write(diff));
  return { name, status: ratio > THRESHOLD ? "changed" : "same", diffPixels, ratio };
}
