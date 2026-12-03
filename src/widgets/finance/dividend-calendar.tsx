import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { cn } from "@/ui/cn";
import { CalendarMonth20Filled } from "@fluentui/react-icons";

/** 열두 달 배당금(원). 0 은 받는 일이 없는 달이에요. 가짜 값이에요. */
const PAY = [0, 0, 128_000, 0, 0, 96_000, 0, 0, 142_000, 0, 0, 214_000];
const TOTAL = PAY.reduce((s, v) => s + v, 0);
const MAX = Math.max(...PAY);
/** 지금은 12월 초. 다음 배당은 3월 중순이라고 두고 남은 시간을 초 단위로 세요. */
const START_LEFT = 101 * 86_400 + 5 * 3_600 + 12 * 60;
const W = 264;
const H = 88;
const col = (i: number) => (i + 0.5) * (W / 12);
const top = (v: number) => H - 8 - (v / MAX) * (H - 24);

const two = (n: number) => `${n}`.padStart(2, "0");

/**
 * 증권 · 2x1. 다음 배당까지 남은 시간이 초 단위로 줄고, 그 사이 쌓이는 이자 몫이 늘어요.
 * 달마다 막대 대신 점과 줄기로 세웠고, 달을 누르면 그 달 금액이 굴러 나와요.
 */
export function DividendCalendarWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [left, setLeft] = useState(START_LEFT);
  const [accrued, setAccrued] = useState(18_400);
  const [sel, setSel] = useState<number | null>(null);

  useTicker(
    () => {
      setLeft((s) => s - 1);
      setAccrued((a) => a + 7 + Math.round(Math.random() * 6));
    },
    1000,
    { ref },
  );

  const d = Math.floor(left / 86_400);
  const h = Math.floor((left % 86_400) / 3_600);
  const mi = Math.floor((left % 3_600) / 60);
  const sec = left % 60;
  const shown = sel === null ? TOTAL : PAY[sel];
  const caption = sel === null ? "올해 받을 배당" : PAY[sel] === 0 ? `${sel + 1}월 · 받는 일이 없어요` : `${sel + 1}월 배당`;

  return (
    <Widget size="medium" index={props.index} label="배당 달력">
      <WidgetHeader icon={<CalendarMonth20Filled />} tint="series-5" title="배당 달력" subtitle="가상 종목 · 12월" />

      <div ref={ref} className="mt-2 flex min-h-0 flex-1 gap-3">
        <div className="flex w-[38%] min-w-0 flex-col justify-between whitespace-nowrap">
          <div>
            <div className="text-xs text-tertiary">다음 배당까지</div>
            <div className="flex items-baseline gap-px tabular text-heading">
              <span className="text-lg font-semibold tabular">{d}일</span>
              <span className="ml-1 text-sm font-semibold tabular">
                {two(h)}:{two(mi)}:
              </span>
              <AnimatedNumber value={sec} format={{ minimumIntegerDigits: 2 }} className="text-sm font-semibold" />
            </div>
            <div className="mt-1 text-xs text-tertiary tabular">쌓이는 몫 {accrued.toLocaleString("ko-KR")}원</div>
          </div>
          <div>
            <div className="truncate text-xs text-tertiary">{caption}</div>
            <span className="flex items-baseline gap-px">
              <AnimatedNumber value={shown} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">원</span>
            </span>
          </div>
        </div>

        <div className="relative min-w-0 flex-1" role="group" aria-label="달별 배당">
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-[88px] w-full" aria-hidden>
            <line x1="0" x2={W} y1={H - 8} y2={H - 8} strokeWidth="1" className="stroke-line-strong" />
            {PAY.map((v, i) =>
              v ? (
                <g key={i}>
                  <motion.line x1={col(i)} x2={col(i)} y1={H - 8} y2={top(v)} strokeWidth="2.5" strokeLinecap="round" className={sel === i ? "stroke-accent" : "stroke-series-5"} {...presets.draw(i)} />
                  <motion.circle cx={col(i)} cy={top(v)} r={sel === i ? 6 : 4.5} className={sel === i ? "fill-accent" : "fill-series-5"} initial={false} animate={{ r: sel === i ? 6 : 4.5 }} />
                </g>
              ) : null,
            )}
            <motion.circle cx={col(11)} r="3" className="fill-status-warning" initial={false} animate={{ cy: [H - 8, H - 12, H - 8] }} transition={{ duration: m.d3 * 4, repeat: Infinity }} />
          </svg>
          <div className="absolute inset-0 flex">
            {PAY.map((v, i) => (
              <motion.button key={i} type="button" {...presets.press} aria-label={`${i + 1}월 ${v ? `배당 ${v.toLocaleString("ko-KR")}원` : "배당 없음"}`} aria-pressed={sel === i} onClick={() => setSel((c) => (c === i ? null : i))} className="hit-44 h-full flex-1 cursor-pointer" />
            ))}
          </div>
          <div className="mt-1 flex" aria-hidden>
            {PAY.map((v, i) => (
              <span key={i} className={cn("flex-1 text-center text-xs tabular", sel === i ? "font-semibold text-accent-text" : v ? "text-secondary" : "text-tertiary")}>
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Widget>
  );
}
