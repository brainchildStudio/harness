// 원본 폴더와 src 의 겹침 검사(import·re-export 줄 제외). 공백을 정리한 단어 N개(기본 8) 이상이 연속으로 같은 구간을 찾아 파일별로 센다.
// 사용: node scripts/kit-overlap.mjs <원본 src 폴더> [단어 수] [--show]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const show = process.argv.includes("--show");
const [ref, nArg] = args;
if (!ref) {
  console.error("사용: node scripts/kit-overlap.mjs <원본 src 폴더> [단어 수] [--show]");
  process.exit(2);
}
const N = Number(nArg ?? 8);
const EXT = /\.(tsx?|jsx?|mjs|css)$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.test(name)) out.push(p);
  }
  return out;
}
// import 줄은 누가 써도 같은 모양이라 세지 않는다(검사를 넘기려고 import 를 비틀 필요가 없게)
const stripImports = (text) => text.replace(/^\s*import\s[\s\S]*?\bfrom\s*["'][^"']*["'];?/gm, "").replace(/^\s*import\s*["'][^"']*["'];?/gm, "").replace(/^\s*export\s*\{[^}]*\}\s*from\s*["'][^"']*["'];?/gm, "");
const words = (text) => stripImports(text).split(/\s+/).filter(Boolean);

// 원본의 N-단어 조각 -> 파일
const seen = new Map();
for (const f of walk(ref)) {
  const w = words(readFileSync(f, "utf8"));
  for (let i = 0; i + N <= w.length; i++) {
    const key = w.slice(i, i + N).join(" ");
    if (!seen.has(key)) seen.set(key, relative(ref, f));
  }
}

let total = 0;
const rows = [];
for (const f of walk("src")) {
  const w = words(readFileSync(f, "utf8"));
  let runs = 0;
  let last = -1;
  const samples = [];
  for (let i = 0; i + N <= w.length; i++) {
    const key = w.slice(i, i + N).join(" ");
    if (!seen.has(key)) continue;
    if (i === last + 1) {
      last = i;
      continue;
    }
    runs++;
    last = i;
    if (show) samples.push(`    ${key.slice(0, 100)}  <- ${seen.get(key)}`);
  }
  if (runs) {
    total += runs;
    rows.push([f, runs, samples]);
  }
}
for (const [f, runs, samples] of rows.sort((a, b) => b[1] - a[1])) {
  console.log(`${String(runs).padStart(4)}  ${f}`);
  for (const s of samples) console.log(s);
}
console.log(`겹침 구간 합계 ${total} (연속 ${N}단어 이상, 파일 ${rows.length}개)`);
