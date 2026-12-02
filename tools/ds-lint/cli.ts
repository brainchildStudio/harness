#!/usr/bin/env node
// pnpm ds-lint [경로...] [--fix] [--json] [--no-ignore] [--rule id]
import { relative } from "node:path";
import { RULE_BY_ID } from "../../rules/rules.ts";
import { fixPaths, lintPaths, loadConfig, summarize, type Violation } from "./lint.ts";

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const valueOf = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
const skip = new Set<number>();
args.forEach((a, i) => {
  if (a === "--rule") skip.add(i + 1);
});
const paths = args.filter((a, i) => !a.startsWith("--") && !skip.has(i));
const root = process.cwd();
const cfg = loadConfig(root);
const targets = paths.length ? paths : cfg.include;
const only = valueOf("--rule");
const filter = (vs: Violation[]) => (only ? vs.filter((v) => v.ruleId === only) : vs);

const asJson = (v: Violation) => ({ file: v.file, line: v.line, col: v.col, rule: v.ruleId, severity: v.severity, message: v.message, how: v.how, fixable: !!v.fix, ...(v.snippet ? { snippet: v.snippet } : {}) });

function printText(vs: Violation[]) {
  let cur = "";
  for (const v of vs) {
    if (v.file !== cur) {
      cur = v.file;
      console.log(`\n${relative(root, v.file) || v.file}`);
    }
    const tag = v.severity === "error" ? "error" : "warn ";
    console.log(`  ${String(v.line).padStart(4)}:${String(v.col).padEnd(3)} ${tag}  ${v.ruleId.padEnd(18)} ${v.message}`);
    console.log(`  ${" ".repeat(9)}  -> ${v.how}${v.fix ? "  [자동 수정]" : RULE_BY_ID[v.ruleId].fix === "manual" ? "  [직접 고침]" : v.fix === undefined && RULE_BY_ID[v.ruleId].fix !== "auto" ? "  [제안만]" : ""}`);
  }
}

if (flag("--fix")) {
  const r = fixPaths(targets, root, cfg, { noIgnore: flag("--no-ignore") });
  const rem = filter(r.remaining);
  const s = summarize(rem);
  if (flag("--json")) {
    console.log(JSON.stringify({ fixed: r.applied.length, applied: r.applied.map(asJson), summary: s, violations: rem.map(asJson) }, null, 2));
  } else {
    console.log(`자동 수정 ${r.applied.length}건을 적용했어요.`);
    for (const a of r.applied) console.log(`  ${a.file}:${a.line}  ${a.ruleId}  ${a.how}`);
    if (rem.length) {
      console.log(`\n직접 고쳐야 하는 위반 ${rem.length}건이 남았어요.`);
      printText(rem);
    } else console.log("남은 위반이 없어요.");
  }
  process.exit(rem.length ? 1 : 0);
}

const r = lintPaths(targets, root, cfg, { noIgnore: flag("--no-ignore") });
const vs = filter(r.violations);
const s = summarize(vs);
if (flag("--json")) {
  console.log(JSON.stringify({ files: r.files, summary: s, violations: vs.map(asJson) }, null, 2));
} else {
  printText(vs);
  console.log(vs.length ? `\n위반 ${s.violations}건 (error ${s.errors}, warn ${s.warnings}), 자동 수정 가능 ${s.fixable}건 · 검사한 파일 ${r.files}개` : `위반 없음 · 검사한 파일 ${r.files}개`);
}
process.exit(vs.length ? 1 : 0);
