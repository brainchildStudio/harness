import { Airplane20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT0, krwShort } from "@/format";
import { cn } from "@/ui/kit/lib/utils";

const GOAL = 4_500_000;
const STEP = 100_000;
const START = 3_675_000;
/** 길 위의 정거장. 목표의 4분의 1마다 하나예요. */
const STOPS = [0.25, 0.5, 0.75, 1];

/** 목표 · 1x1. 적금을 비행 길로 그려요. 입금하면 비행기가 한 칸 앞으로 나가요. */
export function SavingsGoalWidget({ index }: { index?: number }) {
  const [saved, setSaved] = useState(START);
  const done = saved >= GOAL;
  const ratio = Math.min(1, saved / GOAL);

  return (
    <Widget size="small" index={index} label="여행 적금">
      <WidgetHeader icon={<Airplane20Filled />} tint="series-2" title="여행 적금" subtitle="6월 15일 출발" />

      <div className="mt-2 flex items-baseline justify-between gap-1">
        <AnimatedNumber value={ratio} format={PCT0} className="num-md text-heading" />
        <span className="text-xs text-tertiary tabular">
          {krwShort(saved)} / {krwShort(GOAL)}원
        </span>
      </div>

      <div className="relative mt-3 h-4" role="img" aria-label={`목표의 ${Math.round(ratio * 100)}퍼센트`}>
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
        <motion.span className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-accent" animate={{ width: `${ratio * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 22 }} />
        {STOPS.map((p) => (
          <span key={p} className={cn("absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full", ratio >= p ? "bg-accent" : "bg-line-strong")} style={{ left: `${p * 100}%` }} />
        ))}
        <motion.span
          className="absolute top-1/2 grid size-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-xs text-accent-on"
          animate={{ left: `${ratio * 100}%` }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
        >
          <Airplane20Filled className="size-2" />
        </motion.span>
      </div>

      <button
        type="button"
        onClick={() => setSaved((s) => (s >= GOAL ? START : Math.min(GOAL, s + STEP)))}
        className="mt-auto h-11 w-full cursor-pointer rounded-[var(--button-radius)] bg-accent-soft text-sm font-semibold text-accent-text"
      >
        {done ? "처음부터" : `+ ${krwShort(STEP)}원 입금`}
      </button>
    </Widget>
  );
}
