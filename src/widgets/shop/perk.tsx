import { Gift20Filled } from "@fluentui/react-icons";
import { motion, AnimatePresence } from "motion/react";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useTicker } from "@/motion/live";
import { AnimatedNumber, } from "@/motion/animated-number";
import { usePresets } from "@/motion/presets";
import { cn } from "@/ui/cn";
import { useState, useRef } from "react";

const PRICE = 38_000;
/** 가상 쿠폰 셋. cut 은 깎이는 금액이에요. */
const COUPONS = [
  { id: "rate", name: "10% 할인", cut: 3_800, note: "오늘까지", tone: "bg-accent-soft text-accent-text" },
  { id: "won", name: "5,000원 할인", cut: 5_000, note: "3만원 이상", tone: "bg-trend-up-soft text-trend-up-text" },
  { id: "first", name: "첫 리뷰 2,500원", cut: 2_500, note: "7일 남음", tone: "bg-trend-down-soft text-trend-down-text" },
];

/** 혜택 · 1x1. 쿠폰 카드를 넘기면 적용가가 굴러가고, 포인트가 조금씩 쌓여요. 카드를 끌거나 눌러요. */
export function PerkWalletWidget(props: { index?: number }) {
  const { index } = props;
  const ref = useRef<HTMLDivElement>(null);
  const presets = usePresets();
  const [i, setI] = useState(0);
  const [points, setPoints] = useState(1_240);
  useTicker(() => setPoints((v) => v + 3), 1400, { ref });
  const c = COUPONS[i];
  const next = COUPONS[(i + 1) % COUPONS.length];
  const flip = () => setI((v) => (v + 1) % COUPONS.length);

  return (
    <Widget size="small" index={index} label="쿠폰과 포인트">
      <div ref={ref} className="flex h-full min-h-0 flex-col">
        <WidgetHeader icon={<Gift20Filled />} tint="series-3" title="쿠폰 · 포인트" />

        <div className="mt-2 text-xs text-tertiary">쿠폰 적용가</div>
        <div className="flex items-baseline gap-px">
          <AnimatedNumber value={PRICE - c.cut} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" />
          <span className="text-xs font-semibold text-secondary">원</span>
        </div>

        <div className="relative mt-2 h-14">
          <div className={cn("absolute inset-x-2 top-1 h-12 rounded-2xl opacity-60", next.tone)} aria-hidden />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.button
              key={c.id}
              type="button"
              aria-label={`${c.name} 쿠폰, 눌러서 다음 쿠폰`}
              drag="x"
              dragSnapToOrigin
              dragElastic={0.5}
              onDragEnd={(_, info) => Math.abs(info.offset.x) > 50 && flip()}
              onTap={flip}
              className={cn("absolute inset-x-0 top-0 flex h-12 cursor-grab items-center justify-between rounded-2xl px-3 text-left", c.tone)}
              {...presets.presence}
              whileTap={{ scale: 0.97 }}
            >
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-semibold">{c.name}</span>
                <span className="block truncate text-xs opacity-80">{c.note}</span>
              </span>
              <span className="text-xs font-semibold tabular">-{c.cut.toLocaleString("ko-KR")}</span>
            </motion.button>
          </AnimatePresence>
        </div>

        <div className="mt-auto flex items-baseline pt-1 justify-between text-xs text-tertiary">
          <span>포인트</span>
          <span className="flex items-baseline gap-px font-semibold text-heading">
            <AnimatedNumber value={points} format={{ maximumFractionDigits: 0 }} className="text-sm" />P
          </span>
        </div>
      </div>
    </Widget>
  );
}
