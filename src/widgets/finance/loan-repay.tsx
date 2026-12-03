import { Money20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT0 } from "@/format";

const COUNT = 60;
const START = 24;
const MONTHLY = 520_000;

/** 자산 · 1x1. 갚은 비율과 남은 회차, 다음 상환일이에요. 상환을 누르면 한 회차가 줄어요. */
export function LoanRepayWidget({ index }: { index?: number }) {
  const [paid, setPaid] = useState(START);
  const ratio = paid / COUNT;
  const done = paid >= COUNT;
  const dueMonth = ((11 + (paid - START)) % 12) + 1;

  return (
    <Widget size="small" index={index} label="대출 상환">
      <WidgetHeader icon={<Money20Filled />} tint="series-4" title="대출 상환" subtitle={done ? "모두 갚았어요" : `${dueMonth}월 25일 상환`} />

      <div className="mt-2 flex items-baseline justify-between gap-1 whitespace-nowrap">
        <AnimatedNumber value={ratio} format={PCT0} className="num-md text-heading" />
        <span className="text-xs text-tertiary tabular">
          남은 <AnimatedNumber value={COUNT - paid} format={{ maximumFractionDigits: 0 }} />회
        </span>
      </div>

      <div className="relative mt-3 h-2 rounded-full bg-line" role="img" aria-label={`${COUNT}회 중 ${paid}회 상환`}>
        <motion.span className="absolute inset-y-0 left-0 rounded-full bg-series-4" animate={{ width: `${ratio * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 22 }} />
      </div>

      <button
        type="button"
        onClick={() => setPaid((p) => (p >= COUNT ? START : p + 1))}
        className="mt-auto h-11 w-full cursor-pointer rounded-[var(--button-radius)] bg-accent-soft text-sm font-semibold text-accent-text"
      >
        {done ? "처음부터" : `상환 ${Math.round(MONTHLY / 10_000)}만원`}
      </button>
    </Widget>
  );
}
