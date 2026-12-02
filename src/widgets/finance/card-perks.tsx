import { Gift20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { krw } from "@/format";
import { cn } from "@/ui/kit/lib/utils";

/** 이번 달 사용액 구간과 캐시백 비율. 가짜 값이에요. */
const TIERS = [
  { at: 500_000, rate: 3 },
  { at: 1_000_000, rate: 5 },
  { at: 1_500_000, rate: 7 },
];
const START = 1_180_000;
const STEP = 100_000;
const CAP = TIERS[TIERS.length - 1].at;

/**
 * 카드 · 1x1. 이번 달 사용액을 구간 셋으로 나눈 눈금에 놓아요.
 * 「결제 추가」를 누르면 눈금이 차오르고, 구간을 넘으면 캐시백 비율이 바뀌어요.
 */
export function CardPerksWidget({ index }: { index?: number }) {
  const [spent, setSpent] = useState(START);
  const reached = TIERS.filter((t) => spent >= t.at);
  const now = reached[reached.length - 1];
  const next = TIERS.find((t) => spent < t.at);
  const left = next ? next.at - spent : 0;

  return (
    <Widget size="small" index={index} label="카드 실적">
      <WidgetHeader icon={<Gift20Filled />} tint="series-3" title="카드 실적" subtitle={now ? `캐시백 ${now.rate}% 적용 중` : "아직 혜택 전"} />

      <div className="mt-2 text-xs text-tertiary">{next ? `${next.rate}% 까지 남은 금액` : "최고 구간 달성"}</div>
      <div className="flex items-baseline gap-px">
        <AnimatedNumber value={left} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
        <span className="text-xs font-semibold text-secondary">원</span>
      </div>

      <div className="mt-2 flex gap-1" role="img" aria-label={`이번 달 ${krw(spent)} 사용`}>
        {TIERS.map((t, i) => {
          const from = i === 0 ? 0 : TIERS[i - 1].at;
          const fill = Math.min(1, Math.max(0, (spent - from) / (t.at - from)));
          return (
            <div key={t.at} className="flex-1">
              <div className="h-3 overflow-hidden rounded-full bg-line">
                <motion.div className={cn("h-full rounded-full", fill >= 1 ? "bg-status-positive" : "bg-accent")} animate={{ width: `${fill * 100}%` }} transition={{ type: "spring", stiffness: 170, damping: 24 }} />
              </div>
              <div className={cn("mt-1 text-center text-xs tabular", fill >= 1 ? "font-semibold text-status-positive" : "text-tertiary")}>{t.rate}%</div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setSpent((s) => (s >= CAP ? START : Math.min(CAP, s + STEP)))}
        className="mt-auto h-11 w-full cursor-pointer rounded-[var(--button-radius)] bg-accent-soft text-sm font-semibold text-accent-text"
      >
        {spent >= CAP ? "처음부터" : "결제 10만원 추가"}
      </button>
    </Widget>
  );
}
