import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Segment } from "@/ui";
import { cn } from "@/ui/cn";
import { HARNESS } from "./data.generated";

export const SHORT: Record<string, string> = {
  "color/token-only": "색",
  "token/exists": "토큰",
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
const BASE: readonly (readonly number[])[] = B.matrix.baseline;
const NOW: readonly (readonly number[])[] = B.matrix.now;

// 처음 검사에서 위반이 한 건이라도 있던 위젯과 규칙만 표로 펼쳐요. 나머지는 개수로만 적어요
const ROWS = B.widgets.map((w, i) => ({ ...w, i })).filter((w) => BASE[w.i].some((n) => n > 0));
const COLS = RULES.map((r, i) => ({ ...r, i })).filter((r) => BASE.some((row) => row[r.i] > 0));
const CELL_MAX = Math.max(1, ...BASE.flat());
const FIXED_RULES = RULES.filter((r) => r.baseline > 0);
const CLEAN_RULES = RULES.filter((r) => r.baseline === 0);
const RULE_MAX = Math.max(1, ...RULES.map((r) => r.baseline));

const heat = (n: number, max: number) => ({ background: `color-mix(in oklab, var(--status-negative) ${16 + (n / max) * 40}%, transparent)` });

function Stat({ label, from, to, of, note, first }: { label: string; from?: number; to: number; of?: number; note: string; first?: boolean }) {
  return (
    <div className={cn("min-w-0 py-4 @2xl:px-6 @2xl:py-0", first ? "@2xl:pl-0" : "border-t border-line @2xl:border-t-0 @2xl:border-l")}>
      <p className="sc-eyebrow">{label}</p>
      <p className="m-0 mt-3 flex items-baseline gap-2 text-heading">
        {from === undefined ? null : (
          <>
            <span className="num-sm tabular text-tertiary">{from}</span>
            <span aria-hidden className="text-base text-tertiary">
              →
            </span>
          </>
        )}
        <AnimatedNumber value={to} className={cn("num-lg", from !== undefined && to === 0 && "text-status-positive")} />
        {of === undefined ? null : <span className="text-base font-semibold text-secondary tabular">/ {of}건</span>}
      </p>
      <p className="m-0 mt-2 text-xs text-secondary">{note}</p>
    </div>
  );
}

/** 위젯 한 개가 한 칸이에요. 위반이 많을수록 진해요 */
function WidgetDots({ view }: { view: View }) {
  const grid = view === "지금" ? NOW : BASE;
  const sums = grid.map((row) => row.reduce((s, n) => s + n, 0));
  const max = Math.max(1, ...BASE.map((row) => row.reduce((s, n) => s + n, 0)));
  const dirty = sums.filter((n) => n > 0).length;
  return (
    <div>
      <div role="img" aria-label={`위젯 ${B.widgets.length}개 가운데 위반이 있는 위젯 ${dirty}개`} className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1">
        {B.widgets.map((w, i) => (
          <span key={w.name} title={`${WIDGET_NAME[w.name] ?? w.name} ${sums[i]}건`} className={cn("aspect-square rounded-[var(--radius-1)] transition-colors duration-slow", sums[i] ? "" : "ring-1 ring-status-positive ring-inset")} style={sums[i] ? heat(sums[i], max) : undefined} />
        ))}
      </div>
      <p className="m-0 mt-3 text-xs text-secondary tabular">
        위젯 {B.widgets.length}개 가운데 위반이 있는 위젯 <strong className={cn("font-semibold", dirty ? "text-status-negative" : "text-status-positive")}>{dirty}개</strong>, 깨끗한 위젯 {B.widgets.length - dirty}개
      </p>
    </div>
  );
}

/** 위젯 x 규칙 열지도. 칸의 숫자가 그 위젯 코드에서 찾은 위반 수예요. */
function Matrix({ view }: { view: View }) {
  const grid = view === "지금" ? NOW : BASE;
  return (
    <table className="w-full table-fixed border-separate border-spacing-1 text-base">
      <caption className="sr-only">위젯별 규칙 위반 수</caption>
      <thead>
        <tr>
          <th scope="col" className="w-[30%] p-1 text-left text-xs font-semibold text-secondary">
            위젯
          </th>
          {COLS.map((r) => (
            <th key={r.id} scope="col" title={r.id} className="p-1 text-center text-xs font-semibold text-secondary">
              {SHORT[r.id] ?? r.id}
            </th>
          ))}
          <th scope="col" className="w-12 p-1 text-right text-xs font-semibold text-secondary">
            합계
          </th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((w) => {
          const row = grid[w.i];
          const sum = row.reduce((s, n) => s + n, 0);
          return (
            <tr key={w.name}>
              <th scope="row" className="truncate p-1 text-left text-base font-medium text-heading">
                {WIDGET_NAME[w.name] ?? w.name}
              </th>
              {COLS.map((r) => {
                const n = row[r.i];
                return (
                  <td key={r.id} className="p-0 text-center">
                    <span className={cn("grid h-9 place-items-center rounded-[var(--radius-1)] text-xs font-semibold tabular transition-colors duration-slow", n ? "text-heading" : "text-tertiary ring-1 ring-line ring-inset")} style={n ? heat(n, CELL_MAX) : undefined}>
                      {n}
                    </span>
                  </td>
                );
              })}
              <td className={cn("p-1 text-right text-base font-semibold tabular", sum ? "text-heading" : "text-status-positive")}>{sum}</td>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" className="p-1 pt-3 text-left text-xs font-semibold text-secondary">
            통과한 위젯
          </th>
          {COLS.map((r) => {
            const pass = grid.filter((row) => row[r.i] === 0).length;
            return (
              <td key={r.id} className={cn("p-1 pt-3 text-center text-xs font-semibold tabular", pass === B.widgets.length ? "text-status-positive" : "text-heading")}>
                {pass}/{B.widgets.length}
              </td>
            );
          })}
          <td className="p-1 pt-3 text-right text-base font-bold text-heading tabular">{grid.flat().reduce((s, n) => s + n, 0)}</td>
        </tr>
      </tfoot>
    </table>
  );
}

/** 규칙 한 줄. 막대 길이가 처음 위반 수이고, 색이 고친 방식이에요 */
function RuleRow({ r }: { r: (typeof RULES)[number] }) {
  const manual = r.baseline - r.autoFixable;
  return (
    <li className="border-t border-line py-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="m-0 min-w-0 text-base font-semibold text-heading">{r.title}</p>
        <p className="m-0 flex shrink-0 items-baseline gap-2 text-base font-semibold tabular">
          <span className="text-tertiary">{r.baseline}</span>
          <span aria-hidden className="text-tertiary">
            →
          </span>
          <span className={r.now === 0 ? "text-status-positive" : "text-status-negative"}>{r.now}</span>
        </p>
      </div>
      <code className="font-mono text-xs text-accent-text">{r.id}</code>
      <div className="mt-2 flex h-2 gap-px" role="img" aria-label={`자동 수정 ${r.autoFixable}건, 직접 고침 ${manual}건`} style={{ width: `${Math.max(4, (r.baseline / RULE_MAX) * 100)}%` }}>
        {r.autoFixable ? <span className="rounded-full bg-accent" style={{ flexGrow: r.autoFixable }} /> : null}
        {manual ? <span className="rounded-full bg-status-warning" style={{ flexGrow: manual }} /> : null}
      </div>
      <p className="m-0 mt-2 text-xs text-secondary">
        자동 수정 <span className="font-semibold text-heading tabular">{r.autoFixable}</span>건 · 직접 고침 <span className="font-semibold text-heading tabular">{manual}</span>건
        {r.sample ? (
          r.sample.snippet ? (
            <>
              {" "}
              · 예: <code className="font-mono text-heading">{r.sample.snippet}</code> 를 {r.sample.how}
            </>
          ) : (
            <> · 고치는 법: {r.sample.how}</>
          )
        ) : null}
      </p>
    </li>
  );
}

export function Scoreboard() {
  const [view, setView] = useState<View>("M0 때");
  return (
    <div>
      <div className="grid @2xl:grid-cols-3">
        <Stat first label="src 전체 위반" from={B.baselineTotal} to={B.nowTotal} note={`파일 ${B.srcFiles}개를 검사했어요`} />
        <Stat label="위젯 코드 위반" from={B.widgetBaselineTotal} to={B.widgetNowTotal} note={`위젯 ${B.widgets.length}개의 코드를 검사했어요`} />
        <Stat label="자동 수정으로 고친 것" to={AUTO} of={B.baselineTotal} note={`나머지 ${B.baselineTotal - AUTO}건은 사람이 값을 정했어요`} />
      </div>

      <div className="mt-10 grid gap-10 border-t border-line pt-8 @4xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] @4xl:gap-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="m-0 text-lg font-bold text-heading">위젯 x 규칙</h3>
            <Segment options={VIEWS} value={view} onChange={setView} label="보는 시점" />
          </div>
          <p className="m-0 mt-1 text-base text-secondary">숨기지 않고 처음 검사 결과를 그대로 적었어요. 시점을 바꾸면 고친 뒤가 보여요.</p>
          <div className="mt-5">
            <WidgetDots view={view} />
          </div>
          <div className="mt-6">
            <Matrix view={view} />
          </div>
          <p className="m-0 mt-3 text-xs text-secondary tabular">
            처음에 위반이 있던 위젯 {ROWS.length}개와 규칙 {COLS.length}개만 펼쳤어요. 나머지 위젯 {B.widgets.length - ROWS.length}개와 규칙 {RULES.length - COLS.length}개는 위젯 코드에서 처음부터 0건이에요.
          </p>
        </div>

        <div className="min-w-0">
          <h3 className="m-0 text-lg font-bold text-heading">무엇을 어떻게 고쳤나</h3>
          <p className="m-0 mt-1 flex flex-wrap gap-x-4 text-xs text-secondary">
            <span className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full bg-accent" />
              자동 수정
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full bg-status-warning" />
              직접 고침
            </span>
          </p>
          <ul className="m-0 mt-4 list-none p-0">
            {FIXED_RULES.map((r) => (
              <RuleRow key={r.id} r={r} />
            ))}
          </ul>
          <div className="border-t border-line pt-4">
            <p className="m-0 text-base font-semibold text-heading tabular">처음부터 위반이 없던 규칙 {CLEAN_RULES.length}개</p>
            <p className="m-0 mt-1 text-xs text-secondary">새로 짠 시연 화면에서는 이 규칙들이 잡아내요.</p>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
              {CLEAN_RULES.map((r) => (
                <li key={r.id} title={r.title} className="font-mono text-xs text-secondary">
                  {r.id}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
