// 위젯 패널의 「규칙」「AI」 탭이 보여 줄 검사 결과를 src/showcase/widget-lint.generated.ts 로 쓴다. 사용: pnpm widgets:snapshot
// 대상은 src/widgets/*/catalog.ts 의 entries 전부. 카탈로그를 읽어 따라가므로 위젯이 늘면 다시 돌리기만 하면 돼요.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GROUP_LABEL, GROUP_LABEL_EN, RULES } from "../rules/rules.ts";
import { lintSource, loadConfig, summarize, type LintConfig } from "../tools/ds-lint/lint.ts";
import { designScore } from "../tools/ds-lint/score.ts";

/** 분야 catalog.ts 의 entries 배열에서 id 와 file 을 뽑아요. file 에 폴더가 없으면 finance 예요 */
export function catalogWidgets(catalogSource: string): { id: string; path: string }[] {
  const from = catalogSource.indexOf("export const entries");
  const block = from >= 0 ? catalogSource.slice(from) : catalogSource;
  return [...block.matchAll(/\{\s*id:\s*"([^"]+)"\s*,\s*file:\s*"([^"]+)"/g)].map((m) => ({ id: m[1], path: `src/widgets/${m[2].includes("/") ? m[2] : `finance/${m[2]}`}.tsx` }));
}

/** 소스가 `@/ui`, `@/ui/Segment` 처럼 우리 컴포넌트에서 가져오는 이름. from 을 주면 그 경로(예: `@/motion`)로 */
export function uiImports(text: string, from = "@/ui"): string[] {
  const names = new Set<string>();
  const esc = from.replace(/[/]/g, "\\/");
  for (const m of text.matchAll(new RegExp(`import\\s+(?:type\\s+)?\\{([^}]*)\\}\\s*from\\s*["']${esc}(?:\\/(?!cn["'])[\\w-]+)?["']`, "g"))) {
    for (const part of m[1].split(",")) {
      const n = part.trim().split(/\s+as\s+/)[0].trim();
      if (n) names.add(n);
    }
  }
  return [...names];
}

export function lintWidget(path: string, text: string, cfg: LintConfig) {
  const vs = lintSource(path, text, cfg);
  const s = summarize(vs);
  return {
    path,
    score: designScore(s.errors, s.warnings),
    errors: s.errors,
    warnings: s.warnings,
    ui: uiImports(text),
    motion: uiImports(text, "@/motion"),
    violations: vs.map((v) => ({ line: v.line, rule: v.ruleId, severity: v.severity, message: v.message, messageEn: v.messageEn ?? v.message, how: v.how, howEn: v.howEn ?? v.how, fixable: !!v.fix })),
  };
}

export function buildSnapshot(root: string) {
  const cfg = loadConfig(root);
  const widgets: Record<string, ReturnType<typeof lintWidget>> = {};
  const dirs = readdirSync(join(root, "src/widgets"), { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(root, "src/widgets", d.name, "catalog.ts")));
  const list = dirs.flatMap((d) => catalogWidgets(readFileSync(join(root, "src/widgets", d.name, "catalog.ts"), "utf8")));
  for (const { id, path } of list) {
    if (existsSync(join(root, path))) widgets[id] = lintWidget(path, readFileSync(join(root, path), "utf8"), cfg);
  }
  const rules = RULES.map((r) => ({ id: r.id, group: GROUP_LABEL[r.group], groupEn: GROUP_LABEL_EN[r.group], title: r.title, titleEn: r.titleEn, severity: r.severity, fix: r.fix, how: r.how, howEn: r.howEn }));
  return { rules, widgets };
}

if (process.argv[1]?.endsWith("widget-lint-snapshot.ts")) {
  const data = buildSnapshot(process.cwd());
  const header = "// scripts/widget-lint-snapshot.ts 가 만든 파일이에요. 직접 고치지 않아요. 다시 만들기: pnpm widgets:snapshot\n";
  writeFileSync("src/showcase/widget-lint.generated.ts", `${header}export const WIDGET_LINT = ${JSON.stringify(data, null, 2)} as const;\n`);
  const list = Object.values(data.widgets);
  console.log(`위젯 ${list.length}개, 위반 ${list.reduce((n, w) => n + w.violations.length, 0)}건, 규칙 ${data.rules.length}개`);
}
