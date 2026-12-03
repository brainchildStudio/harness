import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedNumber } from "@/motion/animated-number";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { Checkmark16Filled, Run20Filled } from "@fluentui/react-icons";
import { Widget, WidgetHeader } from "@/motion/widget";

const GOAL = 8000;
const START = 7420;
/** 목표를 넘고 이만큼 더 걷고 나면 다시 처음 걸음으로 돌아가요. 보여 주기 위한 순환이에요. */
const RESET_AT = GOAL + 420;
const R = 52;
const SPARKS = [...Array(8).keys()];

/** 건강 · 1x1. 오늘 걸음 수가 계속 오르고 고리가 차요. 목표를 넘으면 고리 색이 바뀌고 불꽃이 퍼져요. */
export function StepsWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const p = usePresets();
  const [steps, setSteps] = useState(START);
  const done = steps >= GOAL;

  useTicker(() => setSteps((s) => (s >= RESET_AT ? START : s + 14 + Math.floor(Math.random() * 30))), 1100, { ref });

  return (
    <Widget size="small" index={props.index} label="걸음">
      <WidgetHeader icon={<Run20Filled />} tint="series-2" title="걸음" subtitle={`목표 ${GOAL.toLocaleString("ko-KR")}`} />

      <div ref={ref} className="mt-2 grid min-h-0 flex-1 place-items-center">
        <motion.button type="button" aria-label="걸음 수를 처음 값으로 되돌리기" onClick={() => setSteps(START)} className="relative size-28 cursor-pointer" {...p.press}>
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
            <circle cx={60} cy={60} r={R} fill="none" strokeWidth={10} className="stroke-line" />
            <motion.circle
              cx={60}
              cy={60}
              r={R}
              fill="none"
              strokeWidth={10}
              strokeLinecap="round"
              className={done ? "stroke-status-positive" : "stroke-series-2"}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: Math.min(1, steps / GOAL) }}
              transition={m.spring.settle}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none whitespace-nowrap">
            <AnimatedNumber value={steps} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" />
            <AnimatePresence mode="wait">
              {done ? (
                <motion.span key="done" className="mt-1 flex items-center gap-1 text-xs font-semibold text-status-positive" {...p.presence}>
                  <Checkmark16Filled /> 목표 달성
                </motion.span>
              ) : (
                <motion.span key="go" className="mt-1 text-xs text-tertiary" {...p.presence}>
                  걸음
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <AnimatePresence>
            {done
              ? SPARKS.map((i) => (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2 rounded-full bg-status-positive"
                    initial={m.off ? false : { x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{ x: Math.cos((i / SPARKS.length) * Math.PI * 2) * 60, y: Math.sin((i / SPARKS.length) * Math.PI * 2) * 60, opacity: 0, scale: 0.4 }}
                    transition={{ duration: m.d3 * 3, ease: m.ease }}
                  />
                ))
              : null}
          </AnimatePresence>
        </motion.button>
      </div>
    </Widget>
  );
}
