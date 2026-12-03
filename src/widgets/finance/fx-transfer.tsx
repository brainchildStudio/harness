import { useRef, useState } from "react";
import { AnimatedNumber, jitter, useLiveSeries, useMotion, usePresets, Widget, WidgetHeader } from "./_shared";
import { cn } from "@/ui/cn";
import { linePath } from "./_spark";
import { Money20Filled, Add16Filled, Subtract16Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { motion } from "motion/react";

/** 보내는 길 셋. 수수료는 원, 환전 비용(cut)은 천분율이에요. 가짜 값이에요. */
const ROUTES = [
  { name: "창구 송금", fee: 25_000, cut: 18 },
  { name: "앱 송금", fee: 5_000, cut: 7 },
  { name: "해외 지갑", fee: 0, cut: 4 },
] as const;
const STEP = 500_000;

/** 금융 · 2x1. 원달러 환율이 계속 흔들리고, 같은 금액을 세 길로 보냈을 때 받는 돈의 막대가 따라 움직여요. */
export function FxTransferWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [krwAmt, setKrw] = useState(2_000_000);
  const rates = useLiveSeries(() => Array.from({ length: 20 }, (_, i) => 1_372 + Math.sin(i * 0.9) * 2.2), (s) => [...s.slice(1), jitter(s.at(-1)!, 0.0016)], 1100, { ref });
  const rate = rates.at(-1)!;
  const prev = rates.at(-2)!;
  const { d, last } = linePath(rates, 96, 28);

  const got = ROUTES.map((r) => ((krwAmt - r.fee) / rate) * (1 - r.cut / 1000));
  const best = Math.max(...got);
  const low = Math.min(...got);

  return (
    <Widget size="medium" index={index} label="해외송금">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<Money20Filled />}
          tint="var(--series-2)"
          title="해외송금"
          subtitle="원에서 달러로"
          extra={
            <span className="flex items-center gap-1">
              <motion.button type="button" aria-label="보낼 금액 줄이기" onClick={() => setKrw((v) => Math.max(STEP, v - STEP))} {...presets.press} className="hit-44 relative grid size-7 cursor-pointer place-items-center rounded-full text-secondary ring-1 ring-line ring-inset">
                <Subtract16Filled />
              </motion.button>
              <motion.button type="button" aria-label="보낼 금액 늘리기" onClick={() => setKrw((v) => Math.min(10_000_000, v + STEP))} {...presets.press} className="hit-44 relative grid size-7 cursor-pointer place-items-center rounded-full text-accent-text ring-1 ring-line ring-inset">
                <Add16Filled />
              </motion.button>
            </span>
          }
        />

        <div className="mt-1 flex items-end gap-3 pt-1">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-tertiary">1달러</div>
            <div className="flex items-baseline gap-px">
              <AnimatedNumber value={rate} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} className={cn("text-lg font-semibold", rate >= prev ? "text-trend-up-text" : "text-trend-down-text")} willChange />
              <span className="text-xs font-semibold text-secondary">원</span>
            </div>
          </div>
          <svg viewBox="0 0 96 28" className="h-7 w-24 shrink-0 overflow-visible" aria-hidden>
            <motion.path d={d} fill="none" stroke="var(--series-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...presets.draw(0)} />
            <circle cx={last[0]} cy={last[1]} r="3" fill="var(--series-2)" className={m.off ? undefined : "animate-pulse"} />
          </svg>
          <div className="text-right">
            <div className="text-xs text-tertiary">보낼 돈</div>
            <AnimatedNumber value={krwAmt / 10_000} format={{ maximumFractionDigits: 0 }} suffix="만원" className="text-sm font-semibold text-heading" />
          </div>
        </div>

        <ul className="mt-auto flex list-none flex-col gap-1 p-0 m-0">
          {ROUTES.map((r, i) => {
            const isBest = got[i] === best;
            return (
              <motion.li key={r.name} {...presets.enter(i)} className="flex h-5 items-center gap-2">
                <span className="w-16 shrink-0 truncate text-xs text-secondary">{r.name}</span>
                <span className="relative h-2 min-w-0 flex-1 rounded-full bg-sunken">
                  <motion.span
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ background: isBest ? "var(--accent-default)" : "var(--series-2)" }}
                    animate={{ width: `${40 + ((got[i] - low) / (best - low || 1)) * 60}%` }}
                    transition={m.spring.settle}
                  />
                </span>
                <span className={cn("w-16 shrink-0 text-right text-xs font-semibold tabular", isBest ? "text-accent-text" : "text-secondary")}>
                  <AnimatedNumber value={got[i]} format={{ maximumFractionDigits: 0, currency: "USD", style: "currency" }} />
                </span>
              </motion.li>
            );
          })}
        </ul>
        <span className="sr-only">환율은 계속 바뀌어요</span>
      </div>
    </Widget>
  );
}
