import { describe, expect, it } from "vitest";
import { evaluateLint, evaluateVisual, renderComment, MARKER } from "./check.ts";
import type { Violation } from "../ds-lint/types.ts";

const v = (ruleId: string, snippet: string, line = 1, severity: "error" | "warn" = "warn", fix = false): Violation => ({
  file: "a.tsx",
  line,
  col: 1,
  ruleId,
  severity,
  message: `${ruleId} 위반`,
  how: "고쳐요",
  snippet,
  ...(fix ? { fix: { start: 0, end: 1, text: "x" } } : {}),
});
const repo = { errors: 0, warnings: 0, changedBaseErrors: 0, changedBaseWarnings: 0, changedHeadErrors: 0, changedHeadWarnings: 0 };

describe("evaluateLint", () => {
  it("줄이 밀리기만 한 위반은 새것으로 세지 않아요", () => {
    const r = evaluateLint({ files: [{ file: "a.tsx", base: [v("space/scale", "7px", 3)], head: [v("space/scale", "7px", 9)] }], skipped: 0, repo });
    expect(r.added).toHaveLength(0);
    expect(r.failed).toBe(false);
  });

  it("새로 생긴 위반은 실패로 판정하고 점수를 깎아요", () => {
    const r = evaluateLint({ files: [{ file: "a.tsx", base: [], head: [v("color/token-only", "#fff", 2, "error", true), v("space/scale", "7px", 3)] }], skipped: 1, repo: { ...repo, errors: 1, warnings: 1, changedHeadErrors: 1, changedHeadWarnings: 1 } });
    expect(r.failed).toBe(true);
    expect(r.added.map((a) => a.rule)).toEqual(["color/token-only", "space/scale"]);
    expect(r.score).toEqual({ base: 100, head: 93 });
    expect(r.repoScore).toEqual({ base: 100, head: 93 });
    expect(r.rules.find((x) => x.id === "color/token-only")).toMatchObject({ base: 0, head: 1, delta: 1 });
  });

  it("위반을 고친 PR 은 통과하고 줄인 수를 알려요", () => {
    const r = evaluateLint({ files: [{ file: "a.tsx", base: [v("space/scale", "7px")], head: [] }], skipped: 0, repo });
    expect(r.failed).toBe(false);
    expect(r.resolved).toBe(1);
    expect(renderComment(r, null)).toContain("위반 1건을 줄였어요");
  });
});

describe("renderComment", () => {
  it("맨 위에 갱신용 표시, 규칙별 표, 새 위반 목록을 담아요", () => {
    const lint = evaluateLint({ files: [{ file: "src/x.tsx", base: [], head: [v("color/token-only", "#fff", 2, "error", true)] }], skipped: 0, repo: { ...repo, errors: 1, changedHeadErrors: 1 } });
    const md = renderComment(lint, null, { runUrl: "https://example.test/run/1" });
    expect(md.startsWith(MARKER)).toBe(true);
    expect(md).toContain("## 디자인 검사 실패");
    expect(md).toContain("| `color/token-only` 토큰 밖 색 금지 | 0 | 1 | +1 |");
    expect(md).toContain("### 새로 생긴 위반 1건");
    expect(md).toContain("(자동 수정)");
    expect(md).toContain("https://example.test/run/1");
    expect(md).not.toContain(String.fromCharCode(0x2014));
  });

  it("시각 회귀가 달라지면 실패하고 표로 알려요", () => {
    const visual = evaluateVisual("linux", 0.001, [
      { name: "widgets-1440-light", status: "same", diffPixels: 0, ratio: 0 },
      { name: "harness-390-dark", status: "changed", diffPixels: 1234, ratio: 0.0123 },
    ]);
    expect(visual.failed).toBe(true);
    const md = renderComment(null, visual);
    expect(md).toContain("## 디자인 검사 실패");
    expect(md).toContain("| harness-390-dark | 1234 | 1.230% |");
  });

  it("기준 이미지가 없으면 실패가 아니라 안내예요", () => {
    const visual = evaluateVisual("linux", 0.001, [{ name: "a", status: "new", diffPixels: 0, ratio: 0 }]);
    expect(visual.failed).toBe(false);
    expect(renderComment(null, visual)).toContain("기준 이미지가 아직 없는 화면이 1장");
  });
});
