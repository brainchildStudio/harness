import { describe, expect, it } from "vitest";
import { RULES } from "../rules/rules.ts";
import { loadConfig } from "../tools/ds-lint/lint.ts";
import { buildSnapshot, catalogWidgets, lintWidget, uiImports } from "./widget-lint-snapshot.ts";

describe("widget-lint-snapshot", () => {
  it("카탈로그의 file 을 경로로 풀어요 (폴더가 없으면 finance)", () => {
    const src = `export const categories = [{ id: "c", file: "nope" }];\nexport const entries: Entry[] = [\n  { id: "a", file: "spending", title: "x" },\n  { id: "b", file: "extra/low-stock", title: "y" },\n];\n`;
    expect(catalogWidgets(src)).toEqual([
      { id: "a", path: "src/widgets/finance/spending.tsx" },
      { id: "b", path: "src/widgets/extra/low-stock.tsx" },
    ]);
  });

  it("@/ui 에서 가져온 컴포넌트만 뽑아요", () => {
    expect(uiImports(`import { Button, Badge as B } from "@/ui";\nimport { Segment } from "@/ui/Segment";\nimport { cn } from "@/ui/cn";`)).toEqual(["Button", "Badge", "Segment"]);
  });

  it("위반이 있으면 점수가 깎이고 고치는 법이 따라와요", () => {
    const r = lintWidget("src/widgets/x.tsx", `export const W = () => <div style={{ color: "#ff0000" }}>a</div>;\n`, loadConfig(process.cwd()));
    expect(r.violations.some((v) => v.rule === "color/token-only" && v.how && v.line === 1)).toBe(true);
    expect(r.score).toBeLessThan(100);
  });

  it("카탈로그 위젯 전부를 담아요", () => {
    const snap = buildSnapshot(process.cwd());
    expect(snap.rules).toHaveLength(RULES.length);
    expect(Object.keys(snap.widgets).length).toBeGreaterThanOrEqual(9);
    expect(snap.widgets.spending.path).toBe("src/widgets/finance/spending.tsx");
  });
});
