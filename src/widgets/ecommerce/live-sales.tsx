import { Cart20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

const SEED = [32, 18, 12, 24, 46, 61, 52, 74, 68, 88, 71, 40];
const ORDER_EVERY_MS = 3400;

/** E-commerce · small. Orders arrive live: digits roll, the hour's bar grows, a glow breathes. */
export function LiveSalesWidget({ index }: { index?: number }) {
  const [revenue, setRevenue] = useState(12_480_000);
  const [orders, setOrders] = useState(142);
  const [bars, setBars] = useState(SEED);
  const [last, setLast] = useState<{ id: number; amount: number } | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => {
      const amount = Math.round((38 + Math.random() * 220) * 100) * 10;
      setRevenue((r) => r + amount);
      setOrders((o) => o + 1);
      setBars((b) => b.map((v, i) => (i === b.length - 1 ? Math.min(100, v + 6) : v)));
      setLast({ id: Date.now(), amount });
    }, ORDER_EVERY_MS);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!last) return;
    const t = window.setTimeout(() => setLast(null), 1600);
    return () => window.clearTimeout(t);
  }, [last]);

  const max = Math.max(...bars);

  return (
    <Widget
      size="small"
      index={index}
      label="실시간 매출"
      glow={{ mode: "pulse", colors: ["var(--accent-default)", "var(--series-6)", "var(--accent-default)"], blur: 18, duration: 1.6 }}
      glowActive={!!last}
      // 두 테마 모두 단색 강조 카드, 위의 글자는 모두 강조 위 글자색
      surfaceClassName="bg-accent ring-accent-on/10"
    >
      <div className="flex items-start gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-on/20 text-[16px] text-accent-on">
          <Cart20Filled />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[14px] font-semibold text-accent-on">스토어</div>
          <div className="truncate text-[12px] text-accent-on/70">오늘</div>
        </div>
      </div>

      <AnimatePresence>
        {last ? (
          <motion.span
            key={last.id}
            initial={{ opacity: 0, y: 6, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className="absolute right-3 top-3.5 rounded-full bg-accent-on px-2 py-1 text-[12px] font-semibold text-accent tabular"
          >
            +{last.amount.toLocaleString("ko-KR")}원
          </motion.span>
        ) : null}
      </AnimatePresence>

      <div className="mt-3">
        <AnimatedNumber
          value={revenue}
          format={{ maximumFractionDigits: 0 }}
          suffix="원"
          className="text-[28px] leading-none font-semibold tracking-tight text-accent-on"
        />
        <div className="mt-1 text-[12px] text-accent-on/70">
          <AnimatedNumber value={orders} className="font-medium text-accent-on/90" />건
        </div>
      </div>

      <div className="mt-auto flex h-11 items-end gap-1">
        {bars.map((v, i) => {
          const current = i === bars.length - 1;
          return (
            <motion.span
              key={i}
              className={cn(
                "flex-1 rounded-full",
                current ? "bg-accent-on" : "bg-accent-on/25",
              )}
              initial={{ height: 4 }}
              animate={{ height: `${Math.max(10, (v / max) * 100)}%` }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 18,
                delay: 0.3 + (index ?? 0) * 0.06 + i * 0.025,
              }}
            />
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[12px] text-accent-on/60 tabular">
        <span>9시</span>
        <span>지금</span>
      </div>
    </Widget>
  );
}
