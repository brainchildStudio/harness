import type { Entry } from "@/catalog";
import { WIDGET_LINT } from "@/showcase/widget-lint.generated";

export type Snap = { path: string; score: number; errors: number; warnings: number; ui: readonly string[]; motion: readonly string[]; violations: readonly { line: number; rule: string; severity: string; message: string; messageEn: string; how: string; howEn: string; fixable: boolean }[] };

/** 위젯의 검사 기록. 스냅숏은 pnpm widgets:snapshot 이 빌드 전에 만들어요. 컴포넌트 예시는 기록이 없어요 */
export const snapOf = (entry: Entry): Snap | undefined => (entry.file ? ((WIDGET_LINT.widgets as Record<string, Snap>)[entry.id] as Snap | undefined) : undefined);

export const RULES = WIDGET_LINT.rules;

/** 여러 점의 위반 합과 평균 점수 */
export function summary(entries: Entry[]) {
  const snaps = entries.map(snapOf).filter((s): s is Snap => s !== undefined);
  if (snaps.length === 0) return null;
  return { score: Math.round(snaps.reduce((n, s) => n + s.score, 0) / snaps.length), issues: snaps.reduce((n, s) => n + s.violations.length, 0), count: snaps.length };
}
