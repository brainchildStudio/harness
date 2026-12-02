import { Wallet20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT0, krw } from "@/format";
import { Segment } from "@/ui/Segment";
import { cn } from "@/ui/kit/lib/utils";

const SERIES = {
  food: { label: "식비", color: "var(--series-1)" },
  move: { label: "교통", color: "var(--series-2)" },
  sub: { label: "구독", color: "var(--series-3)" },
  shop: { label: "쇼핑", color: "var(--series-4)" },
} as const;
type Key = keyof typeof SERIES;
const KEYS = Object.keys(SERIES) as Key[];

/** 기간별 항목 합계(원). 가짜 값이에요. */
const DATA = {
  주: { food: 119_000, move: 21_000, sub: 24_800, shop: 265_000 },
  월: { food: 576_000, move: 171_000, sub: 159_800, shop: 886_000 },
} as const;
const BUDGET = { 주: 320_000, 월: 1_200_000 } as const;
type Period = keyof typeof DATA;
const PERIODS = ["주", "월"] as const;

/**
 * 카드 · 2x2. 한도를 눈금으로 둔 한 줄 막대와 많이 쓴 순서의 항목 목록이에요.
 * 항목을 누르면 합계에서 빠지고, 순서와 막대가 다시 정리돼요.
 */
export function SpendingWidget({ index }: { index?: number }) {
  const [period, setPeriod] = useState<Period>("주");
  const [off, setOff] = useState<Set<Key>>(new Set());
  const rows = DATA[period];
  const budget = BUDGET[period];

  const ranked = [...KEYS].sort((a, b) => rows[b] - rows[a]);
  const total = KEYS.reduce((s, k) => s + (off.has(k) ? 0 : rows[k]), 0);
  const left = budget - total;
  const scale = Math.max(total, budget);

  const toggle = (k: Key) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else if (KEYS.length - prev.size > 1) next.add(k);
      return next;
    });

  return (
    <Widget size="large" index={index} label="카드 사용액" glow={{ blur: 28, duration: 8, colors: ["var(--series-1)", "var(--series-2)", "var(--series-3)"] }}>
      <WidgetHeader
        icon={<Wallet20Filled />}
        tint="var(--accent-default)"
        title="체크카드"
        subtitle="끝자리 4821"
        extra={<Segment label="기간" options={PERIODS} value={period} onChange={setPeriod} />}
      />

      <div className="mt-3 text-xs text-tertiary">이번 {period === "주" ? "주" : "달"} 쓴 돈</div>
      <div className="flex items-baseline gap-1">
        <AnimatedNumber value={total} format={{ maximumFractionDigits: 0 }} className="num-lg text-heading" />
        <span className="text-base font-semibold text-secondary">원</span>
      </div>
      <div className={cn("mt-1 text-xs font-semibold tabular", left >= 0 ? "text-secondary" : "text-status-negative")}>
        {left >= 0 ? `한도 ${krw(budget)} 중 ${krw(left)} 남음` : `한도 ${krw(budget)}을 ${krw(-left)} 넘음`}
      </div>

      {/* 한도를 100% 로 둔 막대. 넘으면 눈금이 안쪽으로 밀려요. */}
      <div className="relative mt-3">
        <div className="flex h-3 gap-1 overflow-hidden rounded-full" role="img" aria-label={`한도 ${krw(budget)} 중 ${krw(total)} 사용`}>
          {ranked.map((k) =>
            off.has(k) ? null : (
              <motion.div
                key={k}
                layout
                className="h-full rounded-full"
                style={{ background: SERIES[k].color }}
                initial={{ width: 0 }}
                animate={{ width: `${(rows[k] / scale) * 100}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
              />
            ),
          )}
        </div>
        <div className="pointer-events-none absolute -top-1 bottom-[-4px] w-px bg-heading" style={{ left: `${(budget / scale) * 100}%` }} aria-hidden />
      </div>

      <ul className="m-0 mt-auto list-none p-0">
        {ranked.map((k) => {
          const on = !off.has(k);
          return (
            <motion.li key={k} layout transition={{ type: "spring", stiffness: 320, damping: 32 }} className="border-b border-line last:border-b-0">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(k)}
                className={cn("flex h-11 w-full cursor-pointer items-center gap-3 text-left transition-opacity duration-mid", on ? "opacity-100" : "opacity-50")}
              >
                <span className="size-2 shrink-0 rounded-full" style={{ background: SERIES[k].color }} />
                <span className={cn("min-w-0 flex-1 truncate text-sm font-medium text-heading", !on && "line-through")}>{SERIES[k].label}</span>
                <span className="text-sm text-secondary tabular">{krw(rows[k])}</span>
                <span className="w-12 text-right text-xs font-semibold text-tertiary">
                  {on ? <AnimatedNumber value={rows[k] / total} format={PCT0} /> : "뺌"}
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>
    </Widget>
  );
}
