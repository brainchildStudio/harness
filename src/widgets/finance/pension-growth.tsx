import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { KRW_COMPACT } from "@/format";
import { Add16Filled, Subtract16Filled, Vault20Filled } from "@fluentui/react-icons";

const YEARS = 27;
const STEP = 50_000;
const RATE_FMT = { maximumFractionDigits: 1, minimumFractionDigits: 1, style: "percent" } as const;
const W = 200;
const H = 40;

/** 월 납입을 연 수익률로 굴린 n 년 뒤의 금액(원). 가짜 계산이에요. */
const grow = (monthly: number, rate: number, years: number) => {
  const r = rate / 12;
  return monthly * ((Math.pow(1 + r, years * 12) - 1) / r);
};

const btn = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-accent-soft text-accent-text disabled:cursor-default disabled:opacity-40";

/**
 * 목표 · 1x1. 연 수익률이 시장에 따라 흔들리고, 은퇴 때 쌓일 금액과 곡선이 따라 움직여요.
 * 월 납입은 양쪽 버튼으로 바꿔요.
 */
export function PensionGrowthWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [monthly, setMonthly] = useState(400_000);
  const [rate, setRate] = useState(0.04);

  useTicker(() => setRate((r) => Math.min(0.065, Math.max(0.015, r + (Math.random() - 0.5) * 0.008))), 1500, { ref });

  const total = grow(monthly, rate, YEARS);
  const pts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => grow(monthly, rate, (YEARS * k) / 9));
  const hi = Math.max(grow(1_000_000, 0.065, YEARS), 1);
  const line = pts.map((v, k) => `${k ? "L" : "M"} ${((k / 9) * W).toFixed(1)} ${(H - 3 - (v / hi) * (H - 8) * 1.6).toFixed(1)}`).join(" ");

  return (
    <Widget size="small" index={props.index} label="연금 쌓기">
      <WidgetHeader icon={<Vault20Filled />} tint="series-6" title="연금 쌓기" subtitle="65세에 쌓이는 돈" />

      <div ref={ref} className="mt-1 flex min-h-0 flex-1 flex-col justify-between">
        <div className="flex items-baseline justify-between gap-1 whitespace-nowrap">
          <AnimatedNumber value={total} format={KRW_COMPACT} className="text-lg font-semibold text-heading" />
          <span className="text-xs font-semibold text-accent-text tabular">
            연 <AnimatedNumber value={rate} format={RATE_FMT} />
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-8 w-full overflow-visible" aria-hidden preserveAspectRatio="none">
          <motion.path d={line} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-series-6" vectorEffect="non-scaling-stroke" initial={{ d: line, pathLength: 0, opacity: 0 }} animate={{ d: line, pathLength: 1, opacity: 1 }} transition={{ d: m.spring.settle, pathLength: { duration: m.d3 * 3 }, opacity: { duration: m.d1 } }} />
        </svg>
        <div className="flex items-center justify-between">
          <motion.button type="button" aria-label="월 납입 줄이기" disabled={monthly <= STEP} onClick={() => setMonthly((v) => v - STEP)} {...presets.press} className={btn}>
            <Subtract16Filled />
          </motion.button>
          <div className="text-center leading-tight whitespace-nowrap">
            <div className="text-xs text-tertiary">월 납입</div>
            <AnimatedNumber value={monthly / 10_000} suffix="만원" format={{ maximumFractionDigits: 0 }} className="text-sm font-semibold text-heading" />
          </div>
          <motion.button type="button" aria-label="월 납입 늘리기" onClick={() => setMonthly((v) => v + STEP)} {...presets.press} className={btn}>
            <Add16Filled />
          </motion.button>
        </div>
      </div>
    </Widget>
  );
}
