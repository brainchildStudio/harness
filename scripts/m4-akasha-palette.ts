// M4: 토큰이 없는 앱(아카샤)의 CSS 에서 쓰는 색을 모아 팔레트 토큰 블록을 만든다.
// 사용: node scripts/m4-akasha-palette.ts <style.css 경로>   (표준 출력에 :root 블록을 쓴다)
// 규칙: 많이 쓴 색부터 대표색으로 삼고, OKLab 거리 0.01 이내(눈에 안 띄는 차이)는 같은 토큰으로 묶는다.
//       알파 색은 대표색 + -rgb 채널 토큰(rgb(var(--토큰-rgb) / 알파))으로 옮긴다.
import { readFileSync } from "node:fs";
import { colorDistance, normHex } from "../tools/ds-lint/palette.ts";
import { colorLiterals } from "../tools/ds-lint/detect.ts";

const THRESH = 0.01;
const css = readFileSync(process.argv[2], "utf8");
// :root 안의 기존 토큰(이름이 있는 것)은 먼저 대표색으로 둔다
const existing: Record<string, string> = {};
for (const m of css.matchAll(/:root\{([^}]*)\}/g)) for (const d of m[1].split(";")) {
  const x = d.match(/^\s*(--[\w-]+):\s*(#[0-9a-fA-F]{3,6})\s*$/);
  if (x) existing[x[1]] = normHex(x[2])!;
}

const uses = new Map<string, { n: number; alpha: boolean }>();
const body = css.replace(/:root\{[^}]*\}/g, "");
for (const lit of colorLiterals(body)) {
  const base = lit.kind === "hex" ? normHex(lit.text) : null;
  let hex = base;
  let alpha = false;
  if (lit.kind === "hex" && (lit.text.length === 5 || lit.text.length === 9)) alpha = true;
  if (lit.kind === "fn") {
    const m = lit.text.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
    if (!m) continue;
    hex = `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
    alpha = true;
  }
  if (!hex) continue;
  const u = uses.get(hex) ?? { n: 0, alpha: false };
  u.n++;
  u.alpha ||= alpha;
  uses.set(hex, u);
}

interface Rep { name: string; hex: string; alpha: boolean; n: number }
const reps: Rep[] = Object.entries(existing).map(([name, hex]) => ({ name, hex, alpha: false, n: 0 }));
for (const [hex, u] of [...uses.entries()].sort((a, b) => b[1].n - a[1].n)) {
  const near = reps.find((r) => colorDistance(r.hex, hex) <= THRESH);
  if (near) {
    near.n += u.n;
    near.alpha ||= u.alpha;
  } else reps.push({ name: `--c-${hex.slice(1)}`, hex, alpha: u.alpha, n: u.n });
}
const used = reps.filter((r) => r.n > 0 || r.name in existing);
const lines = [`/* 팔레트 토큰 (ds-lint M4). 쓰던 색을 모아 눈에 안 띄는 차이(OKLab 0.01)는 한 토큰으로 묶었어요. -rgb 는 알파를 얹을 때: rgb(var(--gold-rgb) / .5) */`];
const toks = used.filter((r) => !(r.name in existing)).map((r) => `${r.name}:${r.hex}`);
const chans = used.filter((r) => r.alpha).map((r) => `${r.name}-rgb:${[1, 3, 5].map((i) => parseInt(r.hex.slice(i, i + 2), 16)).join(" ")}`);
lines.push(`:root{${[...toks, ...chans].join(";")}}`);
console.log(lines.join("\n"));
console.error(`대표 토큰 ${toks.length}개 (기존 ${Object.keys(existing).length}개 제외), 채널 토큰 ${chans.length}개, 서로 다른 색 ${uses.size}개`);
