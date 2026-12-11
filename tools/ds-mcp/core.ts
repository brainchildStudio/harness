// MCP 도구가 하는 일을 SDK 와 떼어 둔 순수 함수. 서버, 테스트, 하네스 탭 스냅샷이 모두 이 모듈을 써요.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GROUP_LABEL, RULES, RULE_BY_ID, type Rule } from "../../rules/rules.ts";
import { buildTokens, parseDials, type Dials } from "../../src/tokens/engine.ts";
import { fixSource, lintSource, loadConfig, summarize, type Violation } from "../ds-lint/lint.ts";
import type { LintConfig } from "../ds-lint/types.ts";
import { designScore } from "../ds-lint/score.ts";
import { extractComponents, type ComponentInfo } from "./components.ts";
import { unifiedDiff } from "./diff.ts";

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const ruleBrief = (r: Rule) => ({ id: r.id, group: GROUP_LABEL[r.group], title: r.title, summary: r.summary, severity: r.severity, fix: r.fix });

export function listRules() {
  return RULES.map(ruleBrief);
}

export function getRule(id: string): Rule | null {
  return RULE_BY_ID[id] ?? null;
}

/** 다이얼 일부만 받아 엔진으로 토큰을 계산한다. 안 준 다이얼은 기본값, 이상한 값은 버려요. */
export function getTokens(dials: Record<string, unknown> = {}, prefix?: string) {
  const d: Dials = parseDials(dials);
  const t = buildTokens(d);
  const vars = Object.fromEntries(Object.entries(t.vars).filter(([k]) => !prefix || k.startsWith(prefix)));
  return {
    dials: d,
    count: Object.keys(vars).length,
    vars,
    /** 대비를 맞추려고 엔진이 밀어 준 토큰 */
    contrastFixes: t.fixes,
  };
}

/** npm 패키지(packages/harness-mcp)는 레포가 없어서 빌드 때 굳힌 데이터를 꽂아요. 안 꽂으면 늘 레포에서 읽어요. */
export interface BakedData {
  components: ComponentInfo[];
  config: LintConfig;
  docs: Record<"llms.txt" | "DESIGN.md", string>;
}
let baked: BakedData | null = null;
export const setBakedData = (data: BakedData) => {
  baked = data;
};

let components: ComponentInfo[] | null = null;
const allComponents = () => (components ??= baked ? baked.components : extractComponents(REPO_ROOT));
const config = () => (baked ? baked.config : loadConfig(REPO_ROOT));

export function listComponents() {
  return allComponents().map((c) => ({ name: c.name, file: c.file, description: c.description, props: c.props.map((p) => p.name) }));
}

export function getComponent(name: string): ComponentInfo | null {
  const key = name.toLowerCase();
  return allComponents().find((c) => c.name.toLowerCase() === key) ?? null;
}

const shape = (v: Violation) => ({ line: v.line, col: v.col, rule: v.ruleId, severity: v.severity, message: v.message, how: v.how, fixable: !!v.fix, ...(v.snippet ? { snippet: v.snippet } : {}) });

/** 코드 문자열 하나를 ds-lint 로 검사한다. 파일 이름은 확장자(.tsx, .css)와 보고용으로만 써요. */
export function lintCode(code: string, filename = "snippet.tsx") {
  const cfg = config();
  const violations = lintSource(filename, code, cfg);
  const s = summarize(violations);
  return { file: filename, score: designScore(s.errors, s.warnings), summary: { violations: s.violations, errors: s.errors, warnings: s.warnings, fixable: s.fixable, byRule: s.byRule }, violations: violations.map(shape) };
}

/** --fix 와 같은 자동 수정을 문자열에 적용하고 diff 로 돌려준다. 파일은 쓰지 않아요. */
export function suggestFix(code: string, filename = "snippet.tsx") {
  const cfg = config();
  const r = fixSource(filename, code, cfg);
  const left = summarize(r.remaining);
  return {
    file: filename,
    changed: r.text !== code,
    appliedCount: r.applied.length,
    applied: r.applied.map((v) => ({ line: v.line, rule: v.ruleId, how: v.how })),
    diff: unifiedDiff(filename, code, r.text),
    fixedCode: r.text,
    remaining: { count: left.violations, score: designScore(left.errors, left.warnings), violations: r.remaining.map(shape) },
  };
}

/** 리소스: 레포 루트의 llms.txt, DESIGN.md */
export const readRepoFile = (name: "llms.txt" | "DESIGN.md") => (baked ? baked.docs[name] : readFileSync(join(REPO_ROOT, name), "utf8"));
