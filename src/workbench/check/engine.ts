// 검사 작업대의 순수 계산. 검사기 모듈(core)은 밖에서 받아요: 브라우저는 browser.ts(wasm), 테스트는 lint.ts(Node)를 꽂아요.
import { GROUP_LABEL, GROUP_LABEL_EN, RULES, type Rule } from "../../../rules/rules.ts";
import { parseSource } from "../../../tools/ds-lint/host.ts";
import type { LintConfig, Violation } from "../../../tools/ds-lint/types.ts";
import repoConfig from "../../../ds-lint.config.json";
import beforeRaw from "../../../fixtures/transfer-confirm.before.tsx?raw";
import afterRaw from "../../../fixtures/transfer-confirm.after.tsx?raw";
import finalRaw from "../../../fixtures/transfer-confirm.final.tsx?raw";

export type Core = {
  lintSource: (file: string, text: string, cfg?: LintConfig) => Violation[];
  fixSource: (file: string, text: string, cfg?: LintConfig) => { text: string; applied: Violation[]; remaining: Violation[] };
  summarize: (all: Violation[]) => { violations: number; errors: number; warnings: number; fixable: number };
  designScore: (errors: number, warnings: number) => number;
  DEFAULT_CONFIG: LintConfig;
};

export type Tone = "haeyo" | "hapsyo";
export type Example = "before" | "after" | "final";

/** 시연 화면 세 판. 글자가 같으면 화면으로 그려 줘요 */
export const EXAMPLES: Record<Example, { text: string; name: string }> = {
  before: { text: beforeRaw, name: "transfer-confirm.before.tsx" },
  after: { text: afterRaw, name: "transfer-confirm.after.tsx" },
  final: { text: finalRaw, name: "transfer-confirm.final.tsx" },
};

// 맨 앞 주석과 컴포넌트 이름은 빼고 견줘요. 자동 수정한 결과가 after 예시와 이 둘만 달라요
const norm = (t: string) => t.replace(/\r\n/g, "\n").replace(/^(\/\/.*\n)+/, "").replace(/TransferConfirm(Before|After|Final)/g, "TransferConfirm").trimEnd();
export const exampleOf = (text: string): Example | null => (["before", "after", "final"] as const).find((k) => norm(EXAMPLES[k].text) === norm(text)) ?? null;

export const PASTED_NAME = "붙여 넣은 코드";

/** 붙여 넣은 글이 html 인지 tsx 인지 */
export const kindOf = (text: string): "tsx" | "html" => (/^\s*(<!doctype|<html|<body|<head|<main|<section|<header|<div|<p[\s>]|<ul|<h\d)/i.test(text) && !/\b(import|export|function|=>|return)\b/.test(text) ? "html" : "tsx");

export type Cfg = { tone: Tone; off: string[] };

export function configOf({ tone, off }: Cfg, core: Pick<Core, "DEFAULT_CONFIG">): LintConfig {
  const base = { ...core.DEFAULT_CONFIG, ...(repoConfig as Partial<LintConfig>) };
  return { ...base, copyTone: tone, rules: Object.fromEntries(off.map((id) => [id, "off" as const])) };
}

export type Report = {
  file: string;
  text: string;
  violations: Violation[];
  errors: number;
  warnings: number;
  fixable: number;
  score: number;
};

export function check(core: Core, text: string, cfg: Cfg): Report {
  const file = `pasted.${kindOf(text)}`;
  const violations = core.lintSource(file, text, configOf(cfg, core)).filter((v) => !v.suppressed);
  const s = core.summarize(violations);
  return { file, text, violations, errors: s.errors, warnings: s.warnings, fixable: s.fixable, score: core.designScore(s.errors, s.warnings) };
}

export function fix(core: Core, text: string, cfg: Cfg): { text: string; applied: number } {
  const r = core.fixSource(`pasted.${kindOf(text)}`, text, configOf(cfg, core));
  return { text: r.text, applied: r.applied.length };
}

// ---------- 요소와 핀 ----------

export type El = { start: number; end: number; open: number; tag: string; text: string };

/** JSX 여는 태그의 순서. 호스트 태그만 쓴 시연 화면에서는 화면의 k 번째 요소와 같아요 */
export function elementsOf(text: string): El[] {
  let program: unknown;
  try {
    program = parseSource("pasted.tsx", text, "tsx").program;
  } catch {
    return [];
  }
  const els: El[] = [];
  const walk = (n: unknown) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach(walk);
    const node = n as Record<string, unknown> & { type?: string; start?: number; end?: number; openingElement?: { start: number; name: { name?: string } }; children?: { type: string; value?: string }[] };
    if (node.type === "JSXElement" && node.openingElement) {
      const t = (node.children ?? []).find((c) => c.type === "JSXText" && c.value?.trim())?.value?.trim() ?? "";
      els.push({ start: node.start as number, end: node.end as number, open: node.openingElement.start, tag: node.openingElement.name.name ?? "?", text: t.slice(0, 14) });
    }
    for (const k of Object.keys(node)) if (k !== "type" && k !== "start" && k !== "end") walk(node[k]);
  };
  walk(program);
  return els.sort((a, b) => a.open - b.open);
}

export type Pin = { n: number; el: number; label: string; severity: "error" | "warn"; ids: number[] };
export type Marked = { items: { v: Violation; id: number; n: number }[]; pins: Pin[] };

const offsetOf = (text: string, line: number, col: number) => {
  let at = 0;
  for (let i = 1; i < line; i++) at = text.indexOf("\n", at) + 1;
  return at + col - 1;
};

/** 위반마다 번호를 매겨요. 같은 요소(요소를 못 찾으면 같은 줄)의 위반은 한 번호를 나눠 써요 */
export function mark(text: string, vs: Violation[], withElements: boolean): Marked {
  const els = withElements ? elementsOf(text) : [];
  const locate = (v: Violation) => {
    const off = offsetOf(text, v.line, v.col);
    let best = -1;
    els.forEach((e, i) => {
      if (e.start <= off && off < e.end) best = i;
    });
    return best;
  };
  const keyed = new Map<string, Pin>();
  const items = vs.map((v, id) => {
    const el = locate(v);
    const key = el >= 0 ? `e${el}` : `l${v.line}`;
    let pin = keyed.get(key);
    if (!pin) {
      const e = els[el];
      pin = { n: keyed.size + 1, el, label: e ? `<${e.tag}>${e.text ? ` ${e.text}` : ""}` : `${v.line}줄`, severity: "warn", ids: [] };
      keyed.set(key, pin);
    }
    pin.ids.push(id);
    if (v.severity === "error") pin.severity = "error";
    return { v, id, n: pin.n };
  });
  return { items, pins: [...keyed.values()] };
}

// ---------- 규칙별 묶음 ----------

export const RULE_LIST: readonly Rule[] = RULES;
export const ruleOf = (id: string) => RULES.find((r) => r.id === id);
export const groupLabel = (r: Rule) => GROUP_LABEL[r.group];
export const groupLabelEn = (r: Rule) => GROUP_LABEL_EN[r.group];

/** 규칙 순서대로, 규칙 안은 줄 순서대로 */
export function byRule(m: Marked) {
  return RULES.map((r) => ({ rule: r, items: m.items.filter((x) => x.v.ruleId === r.id) })).filter((g) => g.items.length > 0);
}

// ---------- 전후 한 줄 ----------

export type Pair = { before: string; after: string; real: boolean };

/** 위반이 놓인 줄 가운데 가까운 부분만 잘라 전후를 보여 줘요. 자동 수정이 없으면 규칙의 좋은 예를 대신 보여 줘요 */
export function pairOf(text: string, v: Violation, en = false): Pair {
  const ls = offsetOf(text, v.line, 1);
  const nl = text.indexOf("\n", ls);
  const line = text.slice(ls, nl < 0 ? text.length : nl);
  const c0 = v.col - 1;
  const cut = (s: string, a: number, b: number) => `${a > 0 ? "..." : ""}${s.slice(a, b)}${b < s.length ? "..." : ""}`;
  if (v.fix && v.fix.start >= ls && v.fix.end <= ls + line.length) {
    const fs = v.fix.start - ls;
    const fe = v.fix.end - ls;
    const a = Math.max(0, Math.min(c0, fs) - 20);
    const b = Math.min(line.length, Math.max(c0 + 40, fe) + 20);
    const fixed = line.slice(0, fs) + v.fix.text + line.slice(fe);
    const delta = v.fix.text.length - (fe - fs);
    return { before: cut(line, a, b), after: cut(fixed, a, b + delta), real: true };
  }
  const a = Math.max(0, c0 - 20);
  return { before: cut(line, a, Math.min(line.length, c0 + 60)), after: (en ? ruleOf(v.ruleId)?.goodEn : undefined) ?? ruleOf(v.ruleId)?.good ?? "", real: false };
}

/** 위반 한 줄의 밑줄 범위(0부터, 줄 안). 잘린 원문 길이를 따라요 */
export function spanOf(lineText: string, v: Violation): [number, number] {
  const a = Math.min(Math.max(0, v.col - 1), lineText.length);
  const len = Math.max(1, v.snippet?.length ?? 1);
  return [a, Math.min(lineText.length, a + len)];
}
