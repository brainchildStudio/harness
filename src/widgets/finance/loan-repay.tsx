import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { PCT0 } from "@/format";
import { Money20Filled } from "@fluentui/react-icons";

const COUNT = 60;
const START = 24;
const R = 36;

/**
 * 자산 · 1x1. 갚은 비율을 고리로, 남은 회차와 다음 상환일까지의 시간을 숫자로 보여요.
 * 이자가 초마다 조금씩 쌓이고, 상환을 누르면 한 회차가 줄면서 이자 몫이 0 으로 돌아가요.
 */
export function LoanRepayWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [paid, setPaid] = useState(START);
  const [interest, setInterest] = useState(31_200);
  const [hours, setHours] = useState(9 * 24 + 6);
  const done = paid >= COUNT;

  useTicker(
    () => {
      if (done) return;
      setInterest((v) => v + 38 + Math.round(Math.random() * 14));
      setHours((h) => (h <= 1 ? 30 * 24 : h - 1));
    },
    1200,
    { ref },
  );

  const repay = () => {
    if (done) return;
    setPaid((v) => v + 1);
    setInterest(0);
    setHours(30 * 24);
  };

  return (
    <Widget size="small" index={props.index} label="대출 상환">
      <WidgetHeader icon={<Money20Filled />} tint="series-4" title="대출 상환" subtitle={done ? "모두 갚았어요" : `다음 상환 ${Math.floor(hours / 24)}일 ${hours % 24}시간 뒤`} />

      <div ref={ref} className="mt-2 flex min-h-0 flex-1 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="relative size-[68px] shrink-0">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={`${COUNT}회차 중 ${paid}회차를 갚았어요`}>
              <circle cx="50" cy="50" r={R} fill="none" strokeWidth="10" className="stroke-line" />
              <motion.circle cx="50" cy="50" r={R} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-series-4" initial={{ pathLength: 0 }} animate={{ pathLength: paid / COUNT }} transition={m.spring.settle} />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <AnimatedNumber value={paid / COUNT} format={PCT0} className="text-sm font-semibold text-heading" />
            </div>
          </div>
          <div className="min-w-0 leading-tight whitespace-nowrap">
            <div className="text-xs text-tertiary">남은 회차</div>
            <div className="flex items-baseline gap-px">
              <AnimatedNumber value={COUNT - paid} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">회</span>
            </div>
            <div className="mt-1 text-xs text-trend-down-text tabular">이자 +{interest.toLocaleString("ko-KR")}</div>
          </div>
        </div>
        <motion.button type="button" disabled={done} onClick={repay} {...presets.press} className="h-11 w-full cursor-pointer rounded-[var(--button-radius)] bg-accent-soft text-sm font-semibold text-accent-text disabled:cursor-default disabled:opacity-40">
          {done ? "상환 끝" : "한 회차 상환"}
        </motion.button>
      </div>
    </Widget>
  );
}
