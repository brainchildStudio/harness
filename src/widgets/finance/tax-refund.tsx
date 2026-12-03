import { ReceiptMoney20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

type Item = { name: string; limit: number; start: number; bar: string };

/** 공제 항목마다 한도(만원)와 지금까지 채운 금액(만원). 한도를 채우면 환급이 한도의 16.5% 만큼 늘어요. 가짜 값이에요. */
const ITEMS: Item[] = [
  { name: "신용카드", limit: 300, start: 210, bar: "bg-series-1" },
  { name: "연금저축", limit: 600, start: 360, bar: "bg-series-2" },
  { name: "의료비", limit: 200, start: 40, bar: "bg-series-3" },
  { name: "기부금", limit: 100, start: 0, bar: "bg-series-4" },
];
const BASE = 12; // 만원, 이미 받기로 한 환급
const RATE = 0.165;

/** 목표 · 2x1. 공제 항목별로 채운 정도와 예상 환급액이에요. 항목을 누르면 한도까지 채워져요. */
export function TaxRefundWidget({ index }: { index?: number }) {
  const [filled, setFilled] = useState(ITEMS.map((i) => i.start));
  const refund = BASE + filled.reduce((s, v) => s + v, 0) * RATE;
  const full = filled.filter((v, i) => v >= ITEMS[i].limit).length;

  return (
    <Widget size="medium" index={index} label="연말정산">
      <WidgetHeader icon={<ReceiptMoney20Filled />} tint="series-3" title="연말정산" subtitle={`공제 ${ITEMS.length}개 중 ${full}개 채웠어요`} />

      <div className="mt-2 flex items-baseline gap-px whitespace-nowrap">
        <AnimatedNumber value={Math.round(refund)} format={{ maximumFractionDigits: 0 }} className="num-md text-heading" />
        <span className="text-sm font-semibold text-secondary">만원</span>
        <span className="ml-2 text-xs text-tertiary">예상 환급</span>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-x-3">
        {ITEMS.map((it, i) => {
          const ratio = filled[i] / it.limit;
          const on = filled[i] >= it.limit;
          return (
            <button
              key={it.name}
              type="button"
              aria-pressed={on}
              aria-label={`${it.name} ${Math.round(ratio * 100)}퍼센트 채움${on ? "" : ", 누르면 한도까지 채워요"}`}
              onClick={() => setFilled((f) => f.map((v, j) => (j === i ? (on ? it.start : it.limit) : v)))}
              className="flex h-11 min-w-0 cursor-pointer flex-col justify-center gap-1 text-left"
            >
              <span className="flex items-baseline justify-between gap-1 text-xs">
                <span className={cn("truncate font-semibold", on ? "text-accent-text" : "text-heading")}>{it.name}</span>
                <AnimatedNumber value={ratio} format={{ style: "percent", maximumFractionDigits: 0 }} className="text-tertiary" />
              </span>
              <span className="relative block h-2 rounded-full bg-line">
                <motion.span className={cn("absolute inset-y-0 left-0 rounded-full", it.bar)} animate={{ width: `${ratio * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 22 }} />
              </span>
            </button>
          );
        })}
      </div>
    </Widget>
  );
}
