// 위젯이 충분히 움직이는지 센다. 사용: node scripts/motion-audit.mjs [분야 slug...]  (pnpm motion-audit)
// 대상은 src/widgets/*/catalog.ts 의 entries. 위젯마다 움직임 요소 여섯 가지 중 몇 개를 쓰는지 보고,
// 실시간 갱신을 포함해 4개 이상이면 통과. 하나라도 미달이면 종료 코드 1.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const MOTION_KINDS = [
  { key: "live", label: "실시간 갱신", re: /\buseTicker\b|\buseLiveSeries\b|\bsetInterval\b/ },
  { key: "enter", label: "차례 등장", re: /\breveal\.|\benter\(|staggerChildren|\bstagger\b/ },
  { key: "draw", label: "선 그리기", re: /\bdraw\(|pathLength/ },
  { key: "press", label: "누름 반응", re: /\{\.\.\.(press|lift|tactile)\}|\bpresets\.(press|lift|tactile)\b|whileTap|whileHover/ },
  { key: "swap", label: "상태 전환", re: /AnimatePresence|\bpresence\b|\blayout(Id)?=|\breorder\b/ },
  { key: "number", label: "굴러가는 숫자", re: /<AnimatedNumber\b/ },
];
export const MIN_KINDS = 4;

export function auditSource(text) {
  const has = MOTION_KINDS.filter((k) => k.re.test(text)).map((k) => k.key);
  const pass = has.includes("live") && has.length >= MIN_KINDS;
  return { has, pass };
}

export function catalogFiles(root, only = []) {
  const base = join(root, "src/widgets");
  return readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(base, d.name, "catalog.ts")) && (!only.length || only.includes(d.name)))
    .flatMap((d) => {
      const src = readFileSync(join(base, d.name, "catalog.ts"), "utf8");
      const block = src.slice(Math.max(0, src.indexOf("export const entries")));
      return [...block.matchAll(/\{\s*id:\s*"([^"]+)"\s*,\s*file:\s*"([^"]+)"/g)].map((m) => ({ domain: d.name, id: m[1], path: join(base, `${m[2]}.tsx`) }));
    });
}

if (process.argv[1]?.endsWith("motion-audit.mjs")) {
  const rows = catalogFiles(process.cwd(), process.argv.slice(2)).map((w) => ({ ...w, ...auditSource(existsSync(w.path) ? readFileSync(w.path, "utf8") : "") }));
  for (const r of rows) {
    const marks = MOTION_KINDS.map((k) => (r.has.includes(k.key) ? "O" : ".")).join(" ");
    console.log(`${r.pass ? "통과" : "미달"}  ${marks}  ${r.has.length}/6  ${r.domain}/${r.id}`);
  }
  console.log(`\n열: ${MOTION_KINDS.map((k) => k.label).join(" · ")}`);
  const fail = rows.filter((r) => !r.pass);
  console.log(`위젯 ${rows.length}개 중 통과 ${rows.length - fail.length}개 (기준: 실시간 갱신 포함 ${MIN_KINDS}가지 이상)`);
  process.exit(fail.length ? 1 : 0);
}
