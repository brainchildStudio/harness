import { useRef, useState, type CSSProperties } from "react";
import { AnimatedNumber, jitter, useLiveSeries, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { Segment } from "@/ui/Segment";
import { cn } from "@/ui/cn";
import { PCT2 } from "@/format";
import { linePath } from "./_spark";
import { ArrowTrendingLines20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { motion } from "motion/react";

type Stock = { name: string; prev: number; seed: number };
const STOCKS: Stock[] = [
  { name: "한빛전자", prev: 71_000, seed: 72_400 },
  { name: "새온반도체", prev: 143_800, seed: 141_200 },
  { name: "누리소프트", prev: 58_400, seed: 59_100 },
];
const MODES = ["등락률", "금액"] as const;
const W = 120;
const H = 44;

function seedSeries(s: Stock): number[] {
  return Array.from({ length: 24 }, (_, i) => s.prev + (s.seed - s.prev) * (i / 23) + Math.sin(i * 1.7 + s.prev) * s.prev * 0.004);
}

/** 종목 한 칸. 스스로 시세를 흔들고, 올랐는지 내렸는지에 따라 선과 바탕 색이 바뀌어요. */
function Tile({ stock, i, mode, picked, onPick, hold }: { stock: Stock; i: number; mode: (typeof MODES)[number]; picked: boolean; onPick: () => void; hold: React.RefObject<HTMLDivElement | null> }) {
  const m = useMotion();
  const presets = usePresets();
  const series = useLiveSeries(() => seedSeries(stock), (s) => [...s.slice(1), jitter(s.at(-1)!, 0.0035)], 1300 + i * 260, { ref: hold });
  const price = Math.round(series.at(-1)! / 100) * 100;
  const diff = price - stock.prev;
  const up = diff >= 0;
  const { d, last } = linePath(series, W, H);

  return (
    <motion.button
      type="button"
      aria-pressed={picked}
      onClick={onPick}
      {...presets.tactile}
      {...presets.enter(i)}
      style={{ "--tile-trend": up ? "var(--trend-up)" : "var(--trend-down)" } as CSSProperties}
      className={cn(
        // 면은 등락색의 옅은 단계, 아래쪽에만 등락색이 맑게 번지고 테두리도 같은 색으로 잡아요
        "relative flex min-w-0 cursor-pointer flex-col rounded-[var(--radius)] p-2 text-left ring-1 ring-inset transition-[box-shadow,background-color] duration-mid [background-image:linear-gradient(to_top,color-mix(in_oklab,var(--tile-trend)_28%,transparent),transparent_64%)]",
        up ? "bg-trend-up-soft" : "bg-trend-down-soft",
        picked ? "ring-[color-mix(in_oklab,var(--tile-trend)_85%,transparent)]" : "ring-[color-mix(in_oklab,var(--tile-trend)_26%,transparent)]",
      )}
    >
      <span className="truncate text-xs font-semibold text-heading">{stock.name}</span>
      <AnimatedNumber value={price} format={{ maximumFractionDigits: 0 }} className="text-sm font-semibold text-heading" willChange />
      <span className={cn("text-xs font-semibold tabular", up ? "text-trend-up-text" : "text-trend-down-text")}>
        {mode === "등락률" ? <AnimatedNumber value={diff / stock.prev} format={PCT2} /> : <AnimatedNumber value={diff} format={{ maximumFractionDigits: 0, signDisplay: "always" }} />}
      </span>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-auto w-full overflow-visible" role="presentation" aria-hidden>
        <motion.path d={d} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...presets.draw(i)} stroke={up ? "var(--trend-up)" : "var(--trend-down)"} />
        <circle cx={last[0]} cy={last[1]} r="3" fill={up ? "var(--trend-up)" : "var(--trend-down)"} className={m.off ? undefined : "animate-pulse"} />
      </svg>
    </motion.button>
  );
}

/** 증권 · 2x1. 세 종목의 시세가 계속 흔들리고, 꼬리 선이 한 칸씩 밀려요. 종목을 누르면 표시가 남아요. */
export function WatchlistWidget({ index }: Props) {
  const hold = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<(typeof MODES)[number]>("등락률");
  const [picked, setPicked] = useState(0);
  const [beat, setBeat] = useState(0);
  useTicker(() => setBeat((b) => b + 1), 1000, { ref: hold });

  return (
    <Widget size="medium" index={index} label="관심 종목">
      <div ref={hold} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<ArrowTrendingLines20Filled />}
          tint="var(--series-1)"
          title="관심 종목"
          subtitle={<span className="tabular">{beat % 2 ? "갱신 중" : "시세 수신"}</span>}
          extra={<Segment label="표시" options={MODES} value={mode} onChange={setMode} />}
        />
        <div className="mt-2 grid min-h-0 flex-1 grid-cols-3 gap-2">
          {STOCKS.map((s, i) => (
            <Tile key={s.name} stock={s} i={i} mode={mode} picked={picked === i} onPick={() => setPicked(i)} hold={hold} />
          ))}
        </div>
      </div>
    </Widget>
  );
}
