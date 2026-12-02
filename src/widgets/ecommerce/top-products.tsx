import {
  Backpack20Filled,
  DrinkCoffee20Filled,
  Glasses20Filled,
  Headphones20Filled,
  Keyboard20Filled,
  Lightbulb20Filled,
  Trophy20Filled,
} from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentType, useEffect, useMemo, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { krwShort } from "@/format";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";
import { Segmented } from "@/ui/kit/ui/segmented";

type Period = "오늘" | "이번 주" | "이번 달";
const PERIODS: Period[] = ["오늘", "이번 주", "이번 달"];

type Product = {
  id: string;
  name: string;
  price: number;
  Glyph: ComponentType<{ className?: string }>;
  /** Tile gradient, decorative. */
  tile: string;
  units: Record<Period, number>;
};

const PRODUCTS: Product[] = [
  {
    id: "aura",
    name: "노이즈캔슬링 헤드폰",
    price: 249_000,
    Glyph: Headphones20Filled,
    tile: "linear-gradient(140deg,var(--series-3),var(--series-1))",
    units: { 오늘: 18, "이번 주": 96, "이번 달": 402 },
  },
  {
    id: "pour",
    name: "핸드드립 커피 세트",
    price: 64_000,
    Glyph: DrinkCoffee20Filled,
    tile: "linear-gradient(140deg,var(--series-2),var(--status-negative))",
    units: { 오늘: 41, "이번 주": 212, "이번 달": 1650 },
  },
  {
    id: "arc",
    name: "아치 데스크 램프",
    price: 129_000,
    Glyph: Lightbulb20Filled,
    tile: "linear-gradient(140deg,var(--series-2),var(--status-warning))",
    units: { 오늘: 22, "이번 주": 118, "이번 달": 395 },
  },
  {
    id: "trail",
    name: "트레일 배낭 24L",
    price: 119_000,
    Glyph: Backpack20Filled,
    tile: "linear-gradient(140deg,var(--series-4),var(--series-5))",
    units: { 오늘: 15, "이번 주": 140, "이번 달": 610 },
  },
  {
    id: "k2",
    name: "저소음 키보드",
    price: 159_000,
    Glyph: Keyboard20Filled,
    tile: "linear-gradient(140deg,var(--series-6),var(--series-1))",
    units: { 오늘: 26, "이번 주": 84, "이번 달": 288 },
  },
  {
    id: "lens",
    name: "블루라이트 차단 안경",
    price: 79_000,
    Glyph: Glasses20Filled,
    tile: "linear-gradient(140deg,var(--series-5),var(--series-6))",
    units: { 오늘: 12, "이번 주": 103, "이번 달": 820 },
  },
];

const STORE_TOTAL: Record<Period, number> = { 오늘: 21_480_000, "이번 주": 118_240_000, "이번 달": 512_900_000 };
const CHANGE: Record<Period, number> = { 오늘: 0.082, "이번 주": 0.124, "이번 달": -0.031 };
const VS: Record<Period, string> = { 오늘: "어제 대비", "이번 주": "지난주 대비", "이번 달": "지난달 대비" };

/** Eight believable points per product and period, from a seeded wobble. */
function spark(seed: number, period: Period) {
  const p = PERIODS.indexOf(period) + 1;
  return Array.from({ length: 8 }, (_, i) =>
    0.5 + Math.sin(i * 0.9 + seed * 1.7 + p) * 0.22 + Math.cos(i * 0.4 * p + seed) * 0.14 + (i / 7) * 0.12 * (seed % 2 ? 1 : -0.5),
  );
}
const W = 54;
const H = 20;
function sparkPath(points: number[]) {
  return points
    .map((v, i) => `${i === 0 ? "M" : "L"}${((i / (points.length - 1)) * W).toFixed(1)} ${(H - Math.min(1, Math.max(0, v)) * H).toFixed(1)}`)
    .join(" ");
}


/** E-commerce · large. Ranked best-sellers; switching the range re-ranks rows that slide into place. */
export function TopProductsWidget({ index }: { index?: number }) {
  const [period, setPeriod] = useState<Period>("이번 주");
  const delay = 0.3 + (index ?? 0) * 0.06;
  // Rows stagger in once; after that, re-ranks move without delay.
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 1600);
    return () => window.clearTimeout(t);
  }, []);

  const ranked = useMemo(
    () =>
      PRODUCTS.map((p, seed) => {
        const points = spark(seed, period);
        return {
          ...p,
          seed,
          sold: p.units[period],
          revenue: p.units[period] * p.price,
          points,
          up: points[points.length - 1] >= points[0],
        };
      })
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5),
    [period],
  );
  const top5 = ranked.reduce((s, r) => s + r.revenue, 0);
  const change = CHANGE[period];

  return (
    <Widget size="large" index={index} label="인기 상품">
      <WidgetHeader
        icon={<Trophy20Filled />}
        tint="var(--status-warning)"
        title="인기 상품"
        subtitle="매출 순"
        extra={
          <Segmented
            size="small"
            value={period}
            onChange={(v) => setPeriod(v as Period)}
            options={PERIODS}
          />
        }
      />

      <div className="mt-3 flex items-baseline-last justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] text-tertiary">상위 5개 매출</div>
          <AnimatedNumber
            value={top5}
            format={{ maximumFractionDigits: 0 }}
            suffix="원"
            className="text-[30px] leading-none font-semibold tracking-tight text-heading"
          />
        </div>
        <div className="shrink-0 pb-1 text-right leading-tight">
          <span
            className={cn(
              "inline-flex rounded-full px-2 py-1 text-[12px] font-semibold",
              change >= 0 ? "bg-status-positive/15 text-status-positive" : "bg-status-negative/15 text-status-negative",
            )}
          >
            <AnimatedNumber
              value={change}
              format={{ style: "percent", maximumFractionDigits: 1, signDisplay: "always" }}
            />
          </span>
          <div className="mt-1 text-[12px] text-tertiary tabular">
            매출의 {Math.round((top5 / STORE_TOTAL[period]) * 100)}% · {VS[period]}
          </div>
        </div>
      </div>

      <ul className="mt-auto flex flex-col">
        <AnimatePresence mode="popLayout">
          {ranked.map((r, i) => (
            <motion.li
              key={r.id}
              layout
              initial={{ opacity: 0, x: 24, filter: "blur(4px)" }}
              animate={{
                opacity: 1,
                x: 0,
                filter: "blur(0px)",
                transition: { type: "spring", stiffness: 380, damping: 32, delay: entered ? 0 : delay + i * 0.06 },
              }}
              exit={{ opacity: 0, x: -24, filter: "blur(4px)", transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className={cn(
                "flex h-11 items-center gap-3",
                i > 0 && "border-t-[0.5px] border-split",
              )}
            >
              <span
                className={cn(
                  "w-3 shrink-0 text-center text-[14px] font-semibold tabular",
                  i === 0 ? "text-status-warning" : "text-tertiary",
                )}
              >
                {i + 1}
              </span>
              <motion.span
                className="grid size-8 shrink-0 place-items-center rounded-full text-[18px] text-accent-on shadow-[inset_0_1px_0_color-mix(in_srgb,var(--canvas)35%,transparent)]"
                style={{ background: r.tile }}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ rotate: -6, scale: 1.08 }}
                transition={{ type: "spring", stiffness: 420, damping: 18, delay: delay + r.seed * 0.05 }}
              >
                <r.Glyph />
              </motion.span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[14px] font-medium text-heading">{r.name}</div>
                <div className="truncate text-[12px] text-tertiary tabular">
                  <AnimatedNumber value={r.sold} className="text-secondary" suffix="개 판매" /> · {krwShort(r.price)}원
                </div>
              </div>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="shrink-0 overflow-visible" aria-hidden>
                <motion.path d={sparkPath(r.points)}
                  fill="none"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, d: sparkPath(r.points), stroke: r.up ? "var(--status-positive)" : "var(--status-negative)" }}
                  animate={{
                    pathLength: 1,
                    d: sparkPath(r.points),
                    stroke: r.up ? "var(--status-positive)" : "var(--status-negative)",
                  }}
                  transition={{
                    pathLength: { duration: 0.9, delay: delay + 0.2 + r.seed * 0.06, ease: [0.22, 1, 0.36, 1] },
                    d: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                    stroke: { duration: 0.3 },
                  }}
                />
              </svg>
              <AnimatedNumber
                value={r.revenue}
                format={{ notation: "compact", maximumFractionDigits: 1 }}
                suffix="원"
                className="w-[66px] shrink-0 text-right text-[14px] font-semibold text-heading"
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </Widget>
  );
}
