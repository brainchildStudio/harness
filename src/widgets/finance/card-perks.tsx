import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { jitter, useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { krw } from "@/format";
import { cn } from "@/ui/cn";
import { Gift20Filled } from "@fluentui/react-icons";

/** 이번 달 사용액 구간과 캐시백 비율. 가게 이름과 값은 가짜예요. */
const TIERS = [
  { at: 500_000, rate: 3 },
  { at: 1_000_000, rate: 5 },
  { at: 1_500_000, rate: 7 },
];
const MAX = 1_600_000;
const SHOPS = ["동네 편의점", "골목 카페", "마트", "택시", "서점", "분식집"];
const DIAL = { mid: 100, base: 100, radius: 84 };
/** 반원 위의 한 점. ratio 0 은 왼쪽 끝, 1 은 오른쪽 끝이에요. */
const point = (ratio: number) => {
  const angle = Math.PI * (1 - ratio);
  return [DIAL.mid + DIAL.radius * Math.cos(angle), DIAL.base - DIAL.radius * Math.sin(angle)] as const;
};
const ARC = `M ${DIAL.mid - DIAL.radius} ${DIAL.base} A ${DIAL.radius} ${DIAL.radius} 0 0 1 ${DIAL.mid + DIAL.radius} ${DIAL.base}`;

/**
 * 카드 · 1x1. 반원 눈금 위로 이번 달 사용액이 차올라요. 결제가 실시간으로 들어와 숫자가 굴러가고,
 * 눈금의 점을 누르면 그 구간까지 남은 금액을 보여 줘요.
 */
export function CardPerksWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [spent, setSpent] = useState(842_000);
  const [target, setTarget] = useState(1);
  const [pay, setPay] = useState({ n: 0, shop: "골목 카페", amount: 4_800 });

  useTicker(
    () => {
      const amount = Math.round(jitter(18_000, 0.9) / 100) * 100;
      setSpent((s) => (s + amount > MAX ? 420_000 : s + amount));
      setPay((c) => ({ n: c.n + 1, shop: SHOPS[(c.n + 2) % SHOPS.length], amount }));
    },
    2400,
    { ref },
  );

  const tier = TIERS[target];
  const left = Math.max(0, tier.at - spent);
  const reached = TIERS.filter((t) => spent >= t.at).length;

  return (
    <Widget size="small" index={props.index} label="카드 실적">
      <WidgetHeader icon={<Gift20Filled />} tint="series-5" title="카드 실적" subtitle={reached ? `캐시백 ${TIERS[reached - 1].rate}% 받는 중` : "이번 달"} />

      <div ref={ref} className="relative mt-1 flex min-h-0 flex-1 flex-col">
        <div className="relative mx-auto w-full max-w-[184px]">
          <svg viewBox="0 8 200 100" className="block w-full" aria-hidden>
            <path d={ARC} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-line" />
            <motion.path d={ARC} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-accent" initial={{ pathLength: 0 }} animate={{ pathLength: spent / MAX }} transition={m.spring.settle} />
            {TIERS.map((t) => {
              const [x, y] = point(t.at / MAX);
              return <circle key={t.at} cx={x} cy={y} r="4.5" strokeWidth="2.5" className={cn("stroke-widget-surface", spent >= t.at ? "fill-status-positive" : "fill-line-strong")} />;
            })}
          </svg>
          {TIERS.map((t, i) => {
            const [x, y] = point(t.at / MAX);
            return (
              <button key={t.at} type="button" aria-label={`캐시백 ${t.rate}% 구간까지 남은 금액 보기`} aria-pressed={i === target} onClick={() => setTarget(i)} className="hit-44 absolute size-4 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full" style={{ left: `${(x / 200) * 100}%`, top: `${((y - 8) / 100) * 100}%` }} />
            );
          })}
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center leading-tight">
            <span className="flex items-baseline gap-px whitespace-nowrap">
              <AnimatedNumber value={spent} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">원</span>
            </span>
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-1">
          <div className={cn("truncate text-center text-xs font-semibold tabular", left === 0 ? "text-status-positive" : "text-accent-text")}>{left === 0 ? `${tier.rate}% 구간을 채웠어요` : `${tier.rate}% 까지 ${krw(left)}`}</div>
          <div className="h-4 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={pay.n} {...presets.presence} className="flex items-center justify-between gap-1 whitespace-nowrap text-xs text-tertiary">
                <span className="truncate">{pay.shop}</span>
                <span className="tabular">-{pay.amount.toLocaleString("ko-KR")}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Widget>
  );
}
