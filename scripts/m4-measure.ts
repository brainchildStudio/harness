// M4: 앱 폴더를 ds-lint 로 재서 docs/m4/<앱>-<단계>.json 과 요약 md 를 쓴다.
// 사용: node scripts/m4-measure.ts <앱이름> <before|after> [--root 앱폴더] [--duration-note 문구]
// 앱 레포는 읽기만 한다. 설정은 docs/m4/configs/<앱>.json 을 쓴다(앱 레포에 파일을 넣지 않아도 재요).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { GROUP_LABEL, RULE_BY_ID } from "../rules/rules.ts";
import { lintPaths, loadConfig, summarize } from "../tools/ds-lint/lint.ts";

const [app, stage] = process.argv.slice(2);
if (!app || !["before", "after"].includes(stage)) {
  console.error("사용: node scripts/m4-measure.ts <앱이름> <before|after> [--root 앱폴더]");
  process.exit(2);
}
const rootArg = process.argv.indexOf("--root");
const APP_DIR: Record<string, string> = { akasha: "apps/akasha", "fukuoka-now": "apps/fukuoka-now" };
const root = rootArg > 0 ? resolve(process.argv[rootArg + 1]) : join(homedir(), "Works_jiyu", APP_DIR[app] ?? `apps/${app}`);
const here = resolve(import.meta.dirname, "..");
const configPath = join(here, "docs/m4/configs", `${app}.json`);
const cfg = { ...loadConfig(root, configPath), reportSuppressed: true };

const git = (...a: string[]) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8" }).trim();
const rep = lintPaths(cfg.include, root, cfg);
const sum = summarize(rep.violations);
const live = rep.violations.filter((v) => !v.suppressed);

const byFile: Record<string, number> = {};
const byRuleFile: Record<string, Record<string, number>> = {};
const byRuleFixable: Record<string, { total: number; auto: number }> = {};
for (const v of live) {
  byFile[v.file] = (byFile[v.file] ?? 0) + 1;
  (byRuleFile[v.ruleId] ??= {})[v.file] = (byRuleFile[v.ruleId][v.file] ?? 0) + 1;
  const b = (byRuleFixable[v.ruleId] ??= { total: 0, auto: 0 });
  b.total++;
  if (v.fix) b.auto++;
}
const sortObj = <T>(o: Record<string, T>, f: (x: T) => number) => Object.fromEntries(Object.entries(o).sort((a, b) => f(b[1]) - f(a[1])));

const out = {
  app,
  stage,
  measuredAt: new Date().toISOString(),
  repo: { branch: git("rev-parse", "--abbrev-ref", "HEAD"), commit: git("rev-parse", "--short", "HEAD") },
  config: `docs/m4/configs/${app}.json`,
  scannedFiles: rep.files,
  total: sum.violations,
  errors: sum.errors,
  warnings: sum.warnings,
  autoFixable: sum.fixable,
  suppressed: sum.suppressed,
  byRule: sortObj(sum.byRule, (n) => n),
  byRuleFixable,
  suppressedByRule: sum.suppressedByRule,
  byFile: sortObj(byFile, (n) => n),
  byRuleFile: Object.fromEntries(Object.entries(byRuleFile).map(([r, f]) => [r, sortObj(f, (n) => n)])),
  violations: live.map((v) => ({ file: v.file, line: v.line, rule: v.ruleId, severity: v.severity, fixable: !!v.fix, snippet: v.snippet })),
};

mkdirSync(join(here, "docs/m4"), { recursive: true });
writeFileSync(join(here, "docs/m4", `${app}-${stage}.json`), JSON.stringify(out, null, 2) + "\n");

const label = (id: string) => `${id} (${GROUP_LABEL[RULE_BY_ID[id].group]})`;
const rows = Object.entries(out.byRule).map(([id, n]) => `| ${label(id)} | ${n} | ${byRuleFixable[id].auto} |`).join("\n");
const files = Object.entries(out.byFile).slice(0, 8).map(([f, n]) => `| ${f} | ${n} |`).join("\n");
const sup = Object.entries(out.suppressedByRule).map(([id, n]) => `${id} ${n}건`).join(", ");
const md = `# ${app} ${stage === "before" ? "적용 전" : "적용 후"}

- 잰 때: ${out.measuredAt.slice(0, 19).replace("T", " ")} (UTC) · 브랜치 \`${out.repo.branch}\` · 커밋 \`${out.repo.commit}\`
- 설정: \`${out.config}\` · 검사한 파일 ${out.scannedFiles}개
- 위반 **${out.total}건** (오류 ${out.errors}, 경고 ${out.warnings}), 그중 --fix 가 고칠 수 있는 것 ${out.autoFixable}건${out.suppressed ? ` · 주석 예외로 건너뛴 것 ${out.suppressed}건 (${sup})` : ""}

## 규칙별

| 규칙 | 위반 | 자동 수정 가능 |
|---|---:|---:|
${rows || "| (없음) | 0 | 0 |"}

## 파일별 (위 8개)

| 파일 | 위반 |
|---|---:|
${files || "| (없음) | 0 |"}
`;
writeFileSync(join(here, "docs/m4", `${app}-${stage}.md`), md);
console.log(`${app} ${stage}: 위반 ${out.total}건, 예외 ${out.suppressed}건, 파일 ${out.scannedFiles}개 (${out.repo.branch} ${out.repo.commit})`);
