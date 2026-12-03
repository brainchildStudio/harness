import { CalendarMonth20Filled } from "@fluentui/react-icons";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

/** 열두 달 배당금(원). 0 은 받는 일이 없는 달이에요. 가짜 값이에요. */
const PAY = [0, 0, 128_000, 0, 0, 96_000, 0, 0, 142_000, 0, 0, 214_000];
const TOTAL = PAY.reduce((s, v) => s + v, 0);
const MAX = Math.max(...PAY);
const NOW = 11;

/** 증권 · 2x1. 배당 받는 달에 점이 켜져요. 달을 누르면 그 달 금액이 나와요. */
export function DividendCalendarWidget({ index }: { index?: number }) {
  const [sel, setSel] = useState<number | null>(null);
  const value = sel === null ? TOTAL : PAY[sel];
  const caption = sel === null ? "올해 받을 배당" : PAY[sel] === 0 ? `${sel + 1}월 · 받는 일이 없어요` : `${sel + 1}월 배당`;

  return (
    <Widget size="medium" index={index} label="배당 달력">
      <WidgetHeader
        icon={<CalendarMonth20Filled />}
        tint="series-5"
        title="배당 달력"
        subtitle="가상 종목 · 4번 받아요"
        extra={
          <span className="flex flex-col items-end leading-tight whitespace-nowrap">
            <span className="flex items-baseline gap-px">
              <AnimatedNumber value={value} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">원</span>
            </span>
            <span className="text-xs text-tertiary">{caption}</span>
          </span>
        }
      />

      <div role="group" aria-label="월별 배당" className="mt-2 grid min-h-0 flex-1 grid-cols-6 content-between gap-x-1">
        {PAY.map((v, i) => {
          const on = sel === i;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              aria-label={`${i + 1}월 ${v === 0 ? "배당 없음" : `${v.toLocaleString("ko-KR")}원`}`}
              onClick={() => setSel(on ? null : i)}
              className={cn(
                "flex h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold transition-colors duration-mid",
                on ? "bg-accent-soft text-accent-text" : "text-secondary hover:text-heading",
              )}
            >
              <span className={cn(i === NOW && !on && "text-heading")}>{i + 1}월</span>
              <span
                className={cn("rounded-full", v === 0 ? "size-1 bg-line-strong" : "bg-series-5")}
                style={v === 0 ? undefined : { width: `${0.5 + 1.25 * (v / MAX)}rem`, height: "0.375rem" }}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </Widget>
  );
}
