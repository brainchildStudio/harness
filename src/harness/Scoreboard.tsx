import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Segment } from "@/ui";
import { cn } from "@/ui/kit/lib/utils";
import { HARNESS } from "./data.generated";

export const SHORT: Record<string, string> = {
  "color/token-only": "색",
  "type/scale": "글자",
  "touch/min-44": "터치",
  "space/scale": "간격",
  "contrast/aa": "대비",
  "number/tabular": "숫자",
  "copy/button-noun": "버튼말",
  "copy/haeyo": "해요체",
  "copy/hapsyo": "합쇼체",
  "copy/no-emdash": "줄표",
  "a11y/label": "이름",
};
const WIDGET_NAME: Record<string, string> = {
  "finance/account-balance": "통장 잔액",
  "finance/credit-score": "신용점수",
  "finance/fx-transfer": "해외송금",
  "finance/property-value": "집 시세",
  "finance/savings-goal": "여행 적금",
  "finance/spend-calendar": "하루 소비",
  "finance/spending": "체크카드",
  "finance/upcoming-bills": "납부 예정",
  "finance/watchlist": "관심 종목",
};
const VIEWS = ["M0 때", "지금"] as const;
type View = (typeof VIEWS)[number];

const B = HARNESS.board;
const RULES = HARNESS.rules;
const AUTO = RULES.reduce((s, r) => s + r.autoFixable, 0);

function Stat({ label, from, to, of, note }: { label: string; from?: number; to: number; of?: number; note: string }) {
  return (
    <div className="rounded-[var(--card-radius)] bg-raised p-4 ring-1 ring-line">
      <p className="m-0 text-xs font-semibold text-secondary">{label}</p>
      <p className="m-0 mt-2 flex items-baseline gap-2 text-heading">
        {from === undefined ? null : (
          <>
            <span className="num-sm tabular text-tertiary line-through decoration-1">{from}</span>
            <span aria-hidden className="text-sm text-tertiary">
              →
            </span>
          </>
        )}
        <AnimatedNumber value={to} className="num-md" />
        {of === undefined ? null : <span className="text-sm font-semibold text-secondary tabular">/ {of}건</span>}
      </p>
      <p className="m-0 mt-2 text-xs text-secondary">{note}</p>
    </div>
  );
}

/** 위젯 x 규칙 열지도. 칸의 숫자가 그 위젯 코드에서 찾은 위반 수예요. */
function Matrix({ view }: { view: View }) {
  const grid: readonly (readonly number[])[] = view === "지금" ? B.matrix.now : B.matrix.baseline;
  const colTotal = RULES.map((_, c) => grid.reduce((s, row) => s + row[c], 0));
  const max = Math.max(1, ...grid.flat());
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">
        <caption className="sr-only">위젯별 규칙 위반 수</caption>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 bg-raised p-2 text-left text-xs font-semibold text-secondary">
              위젯
            </th>
            {RULES.map((r) => (
              <th key={r.id} scope="col" title={r.id} className="p-2 text-center text-xs font-semibold text-secondary">
                {SHORT[r.id]}
              </th>
            ))}
            <th scope="col" className="p-2 text-right text-xs font-semibold text-secondary">
              합계
            </th>
          </tr>
        </thead>
        <tbody>
          {B.widgets.map((w, ri) => {
            const row = grid[ri];
            const sum = row.reduce((s, n) => s + n, 0);
            return (
              <tr key={w.name}>
                <th scope="row" className="sticky left-0 border-t border-line bg-raised p-2 text-left text-sm font-medium whitespace-nowrap text-heading">
                  {WIDGET_NAME[w.name] ?? w.name}
                </th>
                {row.map((n, ci) => (
                  <td key={ci} className="border-t border-line p-1 text-center">
                    <span
                      className={cn("mx-auto grid h-8 min-w-8 place-items-center rounded-[var(--radius-1)] text-xs font-semibold tabular transition-colors duration-mid", n ? "text-heading" : "text-tertiary")}
                      style={n ? { background: `color-mix(in oklab, var(--status-negative) ${18 + (n / max) * 32}%, transparent)` } : undefined}
                    >
                      {n}
                    </span>
                  </td>
                ))}
                <td className="border-t border-line p-2 text-right text-sm font-semibold text-heading tabular">{sum}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="sticky left-0 border-t border-line-strong bg-raised p-2 text-left text-xs font-semibold text-secondary">
              통과한 위젯
            </th>
            {colTotal.map((_, ci) => {
              const pass = grid.filter((row) => row[ci] === 0).length;
              return (
                <td key={ci} className={cn("border-t border-line-strong p-2 text-center text-xs font-semibold tabular", pass === B.widgets.length ? "text-status-positive" : "text-heading")}>
                  {pass}/{B.widgets.length}
                </td>
              );
            })}
            <td className="border-t border-line-strong p-2 text-right text-sm font-bold text-heading tabular">{colTotal.reduce((s, n) => s + n, 0)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function Scoreboard() {
  const [view, setView] = useState<View>("M0 때");
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="src 전체 위반" from={B.baselineTotal} to={B.nowTotal} note={`파일 ${B.srcFiles}개를 검사했어요`} />
        <Stat label="위젯 코드 위반" from={B.widgetBaselineTotal} to={B.widgetNowTotal} note={`위젯 ${B.widgets.length}개의 코드를 검사했어요`} />
        <Stat label="자동 수정으로 고친 것" to={AUTO} of={B.baselineTotal} note={`나머지 ${B.baselineTotal - AUTO}건은 사람이 값을 정했어요`} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h4 className="m-0 text-base font-bold text-heading">위젯 x 규칙</h4>
        <Segment options={VIEWS} value={view} onChange={setView} label="보는 시점" />
      </div>
      <p className="m-0 mt-1 text-sm text-secondary">숨기지 않고 처음 검사 결과를 그대로 적었어요. 칸의 숫자는 그 위젯 코드에서 찾은 위반 수예요.</p>
      <div className="mt-3">
        <Matrix view={view} />
      </div>

      <h4 className="m-0 mt-8 text-base font-bold text-heading">무엇을 어떻게 고쳤나</h4>
      <ul className="m-0 mt-3 list-none p-0">
        {RULES.map((r) => (
          <li key={r.id} className="grid gap-x-4 gap-y-1 border-t border-line py-3 sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <code className="font-mono text-xs font-semibold text-accent-text">{r.id}</code>
              <p className="m-0 mt-1 text-sm text-heading">{r.title}</p>
            </div>
            <div className="min-w-0 text-sm text-secondary">
              {r.baseline === 0 ? (
                <p className="m-0">처음부터 위반이 없었어요. 새로 짠 시연 화면에서는 이 규칙이 잡아내요.</p>
              ) : (
                <>
                  <p className="m-0">
                    자동 수정 <span className="font-semibold text-heading tabular">{r.autoFixable}</span>건 · 직접 고침 <span className="font-semibold text-heading tabular">{r.baseline - r.autoFixable}</span>건
                  </p>
                  {r.sample ? (
                    <p className="m-0 mt-1 text-xs">
                      {r.sample.snippet ? (
                        <>
                          예: <code className="font-mono text-heading">{r.sample.snippet}</code> 를 {r.sample.how}
                        </>
                      ) : (
                        <>고치는 법: {r.sample.how}</>
                      )}
                    </p>
                  ) : null}
                </>
              )}
            </div>
            <p className="m-0 flex items-baseline gap-2 text-sm font-semibold text-heading tabular sm:justify-end">
              <span className="text-tertiary">{r.baseline}</span>
              <span aria-hidden className="text-tertiary">
                →
              </span>
              <span className={r.now === 0 ? "text-status-positive" : "text-status-negative"}>{r.now}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
