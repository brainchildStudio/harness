import { ArrowTrendingLines20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT2 } from "@/format";
import { Segment } from "@/ui/Segment";
import { cn } from "@/ui/kit/lib/utils";

type Stock = { name: string; prev: number; price: number; low: number; high: number };

/** 가상 종목 셋. 전일 종가에서 출발해 조금씩 움직여요. */
const START: Stock[] = [
  { name: "한빛전자", prev: 71_000, price: 72_400, low: 70_800, high: 72_900 },
  { name: "새온반도체", prev: 143_800, price: 141_200, low: 140_600, high: 144_100 },
  { name: "누리소프트", prev: 58_400, price: 59_100, low: 58_000, high: 59_600 },
];
const MODES = ["등락률", "금액"] as const;

/** 증권 · 2x1. 세 종목을 나란한 타일로 견줘요. 타일 색이 오름과 내림을 알리고, 아래 눈금은 오늘 범위 안의 위치예요. */
export function WatchlistWidget({ index }: { index?: number }) {
  const [stocks, setStocks] = useState(START);
  const [mode, setMode] = useState<(typeof MODES)[number]>("등락률");

  useEffect(() => {
    const t = window.setInterval(() => {
      setStocks((cur) =>
        cur.map((s) => {
          const price = Math.round((s.price * (1 + (Math.random() - 0.5) * 0.004)) / 100) * 100;
          return { ...s, price, low: Math.min(s.low, price), high: Math.max(s.high, price) };
        }),
      );
    }, 1800);
    return () => window.clearInterval(t);
  }, []);

  return (
    <Widget size="medium" index={index} label="관심 종목">
      <WidgetHeader
        icon={<ArrowTrendingLines20Filled />}
        tint="series-3"
        title="관심 종목"
        subtitle="가상 종목 · 12월 2일"
        extra={<Segment label="보기" options={MODES} value={mode} onChange={setMode} />}
      />

      <div className="mt-3 grid min-h-0 flex-1 grid-cols-3 gap-2">
        {stocks.map((s) => {
          const diff = s.price - s.prev;
          const up = diff >= 0;
          const pos = (s.price - s.low) / Math.max(1, s.high - s.low);
          return (
            <div key={s.name} className={cn("flex min-w-0 flex-col justify-between rounded-2xl p-3", up ? "bg-trend-up-soft" : "bg-trend-down-soft")}>
              <div className="truncate text-sm font-semibold text-heading">{s.name}</div>
              <div>
                <div className={cn("text-lg leading-tight font-bold", up ? "text-trend-up-text" : "text-trend-down-text")}>
                  {mode === "등락률" ? (
                    <AnimatedNumber value={diff / s.prev} format={PCT2} />
                  ) : (
                    <AnimatedNumber value={diff} format={{ maximumFractionDigits: 0, signDisplay: "always" }} />
                  )}
                </div>
                <div className="mt-1 text-xs text-secondary">
                  <AnimatedNumber value={s.price} format={{ maximumFractionDigits: 0 }} />
                </div>
              </div>
              <div className="relative mt-2 h-1 rounded-full bg-line-strong" aria-hidden>
                <motion.span
                  className={cn("absolute top-0 size-2 -translate-x-1/2 -translate-y-1/4 rounded-full", up ? "bg-trend-up" : "bg-trend-down")}
                  animate={{ left: `${pos * 100}%` }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Widget>
  );
}
