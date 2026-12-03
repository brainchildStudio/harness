import { Scales20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

type Asset = { name: string; now: number; goal: number; bar: string };

/** 가상 계좌 1,248만원. 비중은 % 이고 각 묶음의 합은 100 이에요. */
const TOTAL = 12_480_000;
const ASSETS: Asset[] = [
  { name: "국내주식", now: 41, goal: 30, bar: "bg-series-1" },
  { name: "해외주식", now: 27, goal: 35, bar: "bg-series-2" },
  { name: "채권", now: 19, goal: 25, bar: "bg-series-3" },
  { name: "현금", now: 13, goal: 10, bar: "bg-series-4" },
];
const MAX = 50;

/** 증권 · 2x1. 지금 비중과 목표 비중을 나란히 놓고, 맞추기를 누르면 막대가 목표로 움직여요. */
export function PortfolioRebalanceWidget({ index }: { index?: number }) {
  const [done, setDone] = useState(false);

  return (
    <Widget size="medium" index={index} label="비중 맞추기">
      <WidgetHeader
        icon={<Scales20Filled />}
        tint="series-1"
        title="비중 맞추기"
        subtitle={done ? "목표 비중과 같아요" : "목표와 어긋난 자산이 있어요"}
        extra={
          <button
            type="button"
            onClick={() => setDone((d) => !d)}
            aria-pressed={done}
            className="h-11 shrink-0 cursor-pointer rounded-[var(--button-radius)] bg-accent-soft px-4 text-sm font-semibold text-accent-text"
          >
            {done ? "되돌리기" : "맞추기"}
          </button>
        }
      />

      <ul className="mt-1 flex min-h-0 flex-1 flex-col justify-between">
        {ASSETS.map((a) => {
          const share = done ? a.goal : a.now;
          const trade = ((a.goal - a.now) / 100) * TOTAL;
          return (
            <li key={a.name} className="grid grid-cols-[4rem_1fr_5.5rem] items-center gap-2">
              <span className="truncate text-xs font-semibold text-heading">{a.name}</span>
              <div className="relative h-2 rounded-full bg-line" role="img" aria-label={`${a.name} 현재 ${share}퍼센트, 목표 ${a.goal}퍼센트`}>
                <motion.span
                  className={cn("absolute inset-y-0 left-0 rounded-full", a.bar)}
                  animate={{ width: `${(share / MAX) * 100}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
                <span className="absolute -top-1 h-4 w-0.5 -translate-x-1/2 rounded-full bg-heading" style={{ left: `${(a.goal / MAX) * 100}%` }} aria-hidden />
              </div>
              <span className="flex items-baseline justify-end gap-1 whitespace-nowrap text-xs">
                {done ? (
                  <span className="text-tertiary">{a.goal}%</span>
                ) : (
                  <>
                    <span className={cn("font-semibold", trade > 0 ? "text-trend-up-text" : "text-trend-down-text")}>{trade > 0 ? "사기" : "팔기"}</span>
                    <AnimatedNumber value={Math.abs(trade) / 10_000} format={{ maximumFractionDigits: 0 }} suffix="만" className="text-secondary" />
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </Widget>
  );
}
