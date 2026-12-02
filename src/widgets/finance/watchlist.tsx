import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget } from "@/motion/widget";
import { PCT2 } from "@/format";
import { cn } from "@/ui/kit/lib/utils";

type Quote = {
  ticker: string;
  name: string;
  open: number;
  /** 장중 시세, 오래된 것부터. 마지막이 현재가예요. */
  points: number[];
  /** 틱마다 올라가서 변동 알약이 번쩍여요. */
  tick: number;
};

const LENGTH = 28;

/** 시가에서 현재가까지 이어지는 가짜 장중 흐름 */
function day(open: number, last: number, seed: number) {
  return Array.from({ length: LENGTH }, (_, i) => {
    const t = i / (LENGTH - 1);
    const wobble = Math.sin(i * 0.8 + seed) * 0.004 + Math.cos(i * 0.31 + seed * 2) * 0.003;
    return open + (last - open) * t + open * wobble * Math.sin(t * Math.PI);
  });
}

const SEED: Quote[] = [
  { ticker: "한빛전자", name: "가상 종목 100-001", open: 71_000, points: day(71_000, 72_400, 1), tick: 0 },
  { ticker: "새온반도체", name: "가상 종목 100-002", open: 143_800, points: day(143_800, 141_200, 2), tick: 0 },
  { ticker: "누리소프트", name: "가상 종목 100-003", open: 58_400, points: day(58_400, 59_100, 3), tick: 0 },
];

const SW = 92;
const SH = 26;
function line(points: number[], open: number) {
  const lo = Math.min(open, ...points);
  const hi = Math.max(open, ...points);
  const y = (v: number) => SH - ((v - lo) / (hi - lo || 1)) * SH;
  return {
    d: points.map((v, i) => `${i ? "L" : "M"}${((i / (LENGTH - 1)) * SW).toFixed(1)} ${y(v).toFixed(1)}`).join(" "),
    base: y(open),
  };
}

/** 증권 · 2x1. 관심 종목이 실시간처럼 움직이고, 변동 알약이 번쩍여요. 줄을 누르면 강조돼요. */
export function WatchlistWidget({ index }: { index?: number }) {
  const [quotes, setQuotes] = useState(SEED);
  const [focus, setFocus] = useState(0);
  const delay = 0.3 + (index ?? 0) * 0.06;

  useEffect(() => {
    const t = window.setInterval(() => {
      const which = Math.floor(Math.random() * SEED.length);
      setQuotes((qs) =>
        qs.map((q, i) => {
          if (i !== which) return q;
          const last = q.points[q.points.length - 1];
          const next = Math.round((last * (1 + (Math.random() - 0.5) * 0.004)) / 100) * 100;
          return { ...q, points: [...q.points.slice(1), next], tick: q.tick + 1 };
        }),
      );
    }, 1600);
    return () => window.clearInterval(t);
  }, []);

  return (
    <Widget size="medium" index={index} label="관심 종목">
      <div className="flex items-center justify-between text-[13px] leading-none">
        <span className="font-semibold text-heading">관심 종목</span>
        <span className="flex items-center gap-1.5 text-[12px] text-tertiary">
          <span className="relative flex size-1.5">
            <motion.span
              className="absolute inset-0 rounded-full bg-status-positive"
              animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            />
            <span className="relative size-1.5 rounded-full bg-status-positive" />
          </span>
          장중 · 12월 2일
        </span>
      </div>

      <ul className="mt-auto flex flex-col">
        {quotes.map((q, i) => {
          const price = q.points[q.points.length - 1];
          const change = (price - q.open) / q.open;
          const up = change >= 0;
          const color = up ? "var(--trend-up)" : "var(--trend-down)";
          const { d, base } = line(q.points, q.open);
          const focused = i === focus;
          return (
            <li key={q.ticker} className={cn(i > 0 && "border-t-[0.5px] border-line")}>
              <button
                type="button"
                onClick={() => setFocus(i)}
                aria-pressed={focused}
                className="relative -mx-2 flex h-[44px] w-[calc(100%+1rem)] cursor-pointer items-center gap-2.5 rounded-[var(--radius-2)] px-2 text-left outline-none"
              >
                {focused ? (
                  <motion.span
                    layoutId={`wl-focus-${index ?? 0}`}
                    className="absolute inset-x-0 inset-y-0.5 rounded-[var(--radius-2)] bg-accent-soft"
                    transition={{ type: "spring", stiffness: 480, damping: 36 }}
                  />
                ) : null}
                <div className="relative w-[92px] shrink-0 leading-tight">
                  <div className="truncate text-[14px] font-semibold text-heading">{q.ticker}</div>
                  <div className="truncate text-[11px] text-tertiary">{q.name}</div>
                </div>

                <svg viewBox={`0 0 ${SW} ${SH}`} className="relative h-[26px] min-w-0 flex-1 overflow-visible" preserveAspectRatio="none" aria-hidden>
                  <line x1="0" x2={SW} y1={base} y2={base} strokeDasharray="1.5 2.5" strokeWidth="1" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
                  <motion.path
                    fill="none"
                    stroke={color}
                    strokeWidth={focused ? 2 : 1.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    d={d}
                    initial={{ opacity: 0, d }}
                    animate={{ opacity: 1, d }}
                    transition={{
                      opacity: { duration: 1.1, delay: delay + i * 0.12, ease: [0.22, 1, 0.36, 1] },
                      d: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                    }}
                  />
                </svg>

                <AnimatedNumber value={price} format={{ maximumFractionDigits: 0 }} className="relative w-[64px] shrink-0 text-right text-[14px] font-semibold text-heading" />
                <span
                  className={cn(
                    "relative grid h-[24px] w-[64px] shrink-0 place-items-center overflow-hidden rounded-md text-[12px] font-semibold transition-colors duration-500",
                    up ? "bg-trend-up-soft text-trend-up-text" : "bg-trend-down-soft text-trend-down-text",
                  )}
                >
                  <motion.span
                    key={q.tick}
                    aria-hidden
                    className="absolute inset-0 bg-current"
                    initial={{ opacity: q.tick ? 0.28 : 0 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                  <AnimatedNumber value={change} format={PCT2} className="relative" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Widget>
  );
}
