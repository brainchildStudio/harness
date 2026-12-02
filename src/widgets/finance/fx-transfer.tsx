import { ArrowSwap20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { Segment } from "@/ui/Segment";
import { cn } from "@/ui/kit/lib/utils";

const AMOUNTS = { "50만": 500_000, "100만": 1_000_000, "500만": 5_000_000 } as const;
type Amount = keyof typeof AMOUNTS;
const LABELS = Object.keys(AMOUNTS) as Amount[];

/** 경로별 환율 가산율과 고정 수수료(원). 가짜 값이에요. */
const ROUTES = [
  { id: "app", label: "이 앱", spread: 0.001, fee: 0 },
  { id: "bank", label: "은행 창구", spread: 0.0175, fee: 5_000 },
  { id: "shop", label: "환전소", spread: 0.035, fee: 0 },
] as const;

/** 송금 · 2x1. 같은 금액을 세 경로로 보내면 받는 돈이 얼마나 다른지 막대로 견줘요. */
export function FxTransferWidget({ index }: { index?: number }) {
  const [amount, setAmount] = useState<Amount>("100만");
  const [rate, setRate] = useState(1388.1);

  useEffect(() => {
    const t = window.setInterval(() => setRate((r) => Math.round((r + (Math.random() - 0.5) * 1.6) * 100) / 100), 2400);
    return () => window.clearInterval(t);
  }, []);

  const krw = AMOUNTS[amount];
  const got = ROUTES.map((r) => ({ ...r, usd: (krw - r.fee) / (rate * (1 + r.spread)) }));
  const best = Math.max(...got.map((g) => g.usd));

  return (
    <Widget size="medium" index={index} label="해외송금 비교">
      <WidgetHeader
        icon={<ArrowSwap20Filled />}
        tint="series-2"
        title="해외송금"
        subtitle="원에서 달러로"
        extra={<Segment label="보내는 금액" options={LABELS} value={amount} onChange={setAmount} />}
      />

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <AnimatedNumber value={got[0].usd} prefix="$" format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} className="num-sm text-heading" />
        <span className="text-xs text-tertiary tabular">1달러 = {rate.toLocaleString("ko-KR", { minimumFractionDigits: 2 })}원</span>
      </div>

      <div className="mt-auto flex flex-col gap-1">
        {got.map((g, i) => (
          <div key={g.id} className="flex h-5 items-center gap-2">
            <span className={cn("w-16 shrink-0 truncate text-xs", i === 0 ? "font-semibold text-heading" : "text-tertiary")}>{g.label}</span>
            <div className="h-2 min-w-0 flex-1 rounded-full bg-line">
              <motion.div
                className={cn("h-full rounded-full", i === 0 ? "bg-accent" : "bg-line-strong")}
                animate={{ width: `${(g.usd / best) * 100}%` }}
                transition={{ type: "spring", stiffness: 200, damping: 26 }}
              />
            </div>
            <span className={cn("w-16 shrink-0 text-right text-xs tabular", i === 0 ? "font-semibold text-heading" : "text-tertiary")}>
              {i === 0 ? `$${g.usd.toFixed(2)}` : `-$${(best - g.usd).toFixed(2)}`}
            </span>
          </div>
        ))}
      </div>
    </Widget>
  );
}
