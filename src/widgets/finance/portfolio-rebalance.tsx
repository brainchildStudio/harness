import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { PCT0 } from "@/format";
import { cn } from "@/ui/cn";
import { Scales20Filled } from "@fluentui/react-icons";

/** 가상 계좌 1,248만원. 목표 비중의 합은 100 이에요. */
const TOTAL = 12_480_000;
const ASSETS = [
  { name: "국내주식", goal: 30, start: 41, bar: "bg-series-1" },
  { name: "해외주식", goal: 35, start: 27, bar: "bg-series-2" },
  { name: "채권", goal: 25, start: 19, bar: "bg-series-3" },
  { name: "현금", goal: 10, start: 13, bar: "bg-series-4" },
];

/** 비중이 시세에 따라 흔들린 뒤 합을 100 으로 맞춰요. */
function drift(now: number[], pull: number): number[] {
  const next = now.map((v, i) => Math.max(3, v + (Math.random() - 0.5) * 1.4 + (ASSETS[i].goal - v) * pull));
  const sum = next.reduce((a, b) => a + b, 0);
  return next.map((v) => (v / sum) * 100);
}

/**
 * 증권 · 2x1. 현재 비중과 목표 비중을 같은 길이의 띠 두 줄로 놓았어요. 시세가 움직일 때마다 위 띠가 흔들리고,
 * 맞추기를 누르면 위 띠가 목표 띠로 모이면서 사고팔 금액이 0 에 가까워져요.
 */
export function PortfolioRebalanceWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [now, setNow] = useState(ASSETS.map((a) => a.start));
  const [auto, setAuto] = useState(false);

  useTicker(() => setNow((c) => drift(c, auto ? 0.45 : 0.01)), 1400, { ref });

  return (
    <Widget size="medium" index={props.index} label="비중 맞추기">
      <WidgetHeader
        icon={<Scales20Filled />}
        tint="series-2"
        title="비중 맞추기"
        subtitle="가상 계좌 1,248만원"
        extra={
          <motion.button type="button" aria-pressed={auto} onClick={() => setAuto((a) => !a)} {...presets.press} className={cn("hit-44 relative h-7 shrink-0 cursor-pointer rounded-full px-3 text-xs font-semibold whitespace-nowrap", auto ? "bg-accent-soft text-accent-text" : "ring-1 ring-line text-secondary ring-inset")}>
            {auto ? "맞추는 중" : "맞추기"}
          </motion.button>
        }
      />

      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col justify-between">
        {(["지금", "목표"] as const).map((row) => (
          <div key={row} className="flex items-center gap-2">
            <span className="w-8 shrink-0 text-xs text-tertiary">{row}</span>
            <div className="flex h-5 min-w-0 flex-1 gap-px overflow-hidden rounded-full" role="img" aria-label={`${row} 비중 ${ASSETS.map((a, i) => `${a.name} ${Math.round(row === "지금" ? now[i] : a.goal)}%`).join(", ")}`}>
              {ASSETS.map((a, i) => (
                <motion.span key={a.name} className={cn("block h-full", a.bar)} initial={false} animate={{ flexGrow: row === "지금" ? now[i] : a.goal }} transition={m.spring.settle} style={{ flexBasis: 0 }} />
              ))}
            </div>
          </div>
        ))}

        <ul className="m-0 grid list-none grid-cols-4 gap-2 p-0">
          {ASSETS.map((a, i) => {
            const delta = Math.round(((a.goal - now[i]) / 100) * (TOTAL / 10_000));
            return (
              <motion.li key={a.name} {...presets.enter(i)} className="min-w-0">
                <div className="flex items-center gap-1 text-xs text-secondary">
                  <span className={cn("size-2 shrink-0 rounded-full", a.bar)} aria-hidden />
                  <span className="truncate">{a.name}</span>
                </div>
                <div className="text-sm font-semibold text-heading">
                  <AnimatedNumber value={now[i] / 100} format={PCT0} />
                </div>
                <div className={cn("whitespace-nowrap text-xs font-semibold", Math.abs(delta) < 3 ? "text-tertiary" : delta > 0 ? "text-trend-up-text" : "text-trend-down-text")}>
                  <AnimatedNumber value={delta} format={{ maximumFractionDigits: 0, signDisplay: "always" }} suffix={`만 ${delta >= 0 ? "사기" : "팔기"}`} />
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </Widget>
  );
}
