import { AnimatePresence, motion } from "motion/react";
// 모션 도구
import { useRef, useState } from "react";
// 상태와 갱신
import { AnimatedNumber } from "@/motion/animated-number";
// 굴러가는 숫자
import { jitter, useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { cn } from "@/ui/cn";
import { BuildingHome20Filled } from "@fluentui/react-icons";
// 위젯 틀
import { Widget, WidgetHeader } from "@/motion/widget";
// 값은 모두 지어낸 것이에요.

type Hood = { name: string; price: number; base: number; trades: number[]; span: string };

/** 가상 시세(억). 84제곱미터 기준 평균이고, 칸 크기는 거래가 많은 순이에요. */
const START: Hood[] = [
  { name: "잠실", price: 22.8, base: 22.2, trades: [21.4, 21.9, 21.6, 22.3, 22.0, 22.6, 22.4, 22.9, 22.5, 22.8], span: "col-span-2 row-span-2" },
  { name: "한남", price: 31.5, base: 31.9, trades: [32.4, 32.1, 32.6, 32.0, 31.8, 32.2, 31.7, 31.9, 31.4, 31.5], span: "col-span-2" },
  { name: "송파", price: 17.6, base: 17.1, trades: [16.8, 17.0, 16.9, 17.2, 17.1, 17.4, 17.3, 17.5, 17.4, 17.6], span: "" },
  { name: "강동", price: 12.2, base: 12.4, trades: [12.6, 12.5, 12.7, 12.4, 12.5, 12.3, 12.4, 12.2, 12.3, 12.2], span: "" },
  { name: "마포", price: 13.1, base: 12.8, trades: [12.5, 12.7, 12.6, 12.9, 12.8, 13.0, 12.9, 13.2, 13.0, 13.1], span: "col-span-2" },
  { name: "광진", price: 11.4, base: 11.4, trades: [11.2, 11.5, 11.3, 11.4, 11.6, 11.3, 11.5, 11.4, 11.3, 11.4], span: "" },
  { name: "노원", price: 6.4, base: 6.5, trades: [6.6, 6.5, 6.7, 6.5, 6.6, 6.4, 6.5, 6.4, 6.5, 6.4], span: "" },
];
const ONE = { maximumFractionDigits: 1, minimumFractionDigits: 1 } as const;
const PCT = { signDisplay: "always", style: "percent", maximumFractionDigits: 1, minimumFractionDigits: 1 } as const;
const W = 360;
const H = 72;

const path = (v: number[]) => {
  const lo = Math.min(...v) - 0.15;
  const span = Math.max(...v) + 0.15 - lo;
  const pt = (x: number, i: number) => [(i / (v.length - 1)) * W, H - ((x - lo) / span) * H].map((n) => n.toFixed(1)).join(" ");
  return v.map((x, i) => (i ? "L" : "M") + pt(x, i)).join(" ");
};

/** 집 · 2x2. 동네 칸의 시세가 갱신되고, 칸을 고르면 최근 거래가가 선으로 그려져요. */
export function NeighborhoodPricesWidget({ index = 0 }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const { press } = p;
  const [hoods, setHoods] = useState(START);
  const [sel, setSel] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);

  useTicker(
    () =>
      setHoods((cur) => {
        const i = Math.floor(Math.random() * cur.length);
        setFlash(cur[i].name);
        return cur.map((h, k) => (k === i ? { ...h, price: Math.round(jitter(h.price, 0.012) * 10) / 10 } : h));
      }),
    1600,
    { ref },
  );

  const h = hoods[sel];
  const series = [...h.trades, h.price];
  const diff = h.price / h.base - 1;
  const up = diff >= 0;

  return (
    <Widget size="large" index={index} label="이사각 동네 시세">
      <WidgetHeader icon={<BuildingHome20Filled />} tint="series-3" title="이사각 동네 시세" subtitle="84제곱미터 평균 · 가상 값" />
      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
        <div role="radiogroup" aria-label="동네" className="grid min-h-0 grid-cols-4 grid-rows-3 gap-1" style={{ gridAutoFlow: "dense" }}>
          {hoods.map((o, i) => {
            const d = o.price - o.base;
            const on = i === sel;
            return (
              <motion.button
                key={o.name}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setSel(i)}
                className={cn(
                  "flex min-w-0 cursor-pointer flex-col justify-between rounded-xl p-2 text-left",
                  d >= 0 ? "bg-trend-up-soft text-trend-up-text" : "bg-trend-down-soft text-trend-down-text",
                  on && "ring-2 ring-accent ring-inset",
                  o.span,
                )}
                animate={{ opacity: flash === o.name ? 0.7 : 1 }}
                {...press}
              >
                <span className="truncate text-sm font-semibold text-heading">{o.name}</span>
                <span className="text-xs font-semibold">
                  <AnimatedNumber value={o.price} format={ONE} suffix="억" />
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-end justify-between gap-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={h.name} {...p.presence}>
              <div className="text-xs text-tertiary">{h.name} 최근 거래</div>
              <AnimatedNumber value={h.price} format={ONE} suffix="억" className="num-md text-heading" />
            </motion.div>
          </AnimatePresence>
          <AnimatedNumber value={diff} format={PCT} className={cn("text-sm font-semibold", up ? "text-trend-up-text" : "text-trend-down-text")} />
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-16 w-full shrink-0" role="img" aria-label={`${h.name} 최근 거래가 흐름`}>
          <motion.path key={h.name} d={path(series)} fill="none" className={up ? "stroke-trend-up" : "stroke-trend-down"} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" {...p.sweep(0)} />
        </svg>
      </div>
    </Widget>
  );
}
