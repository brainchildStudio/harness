import { WidgetHeader, Widget } from "@/motion/widget";
import { cn } from "@/ui/cn";
import { Segment } from "@/ui/Segment";
import { usePresets } from "@/motion/presets";
import { jitter, useTicker } from "@/motion/live";
import { AnimatedNumber } from "@/motion/animated-number";
import { PCT1S } from "@/format";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { DataTrending20Filled } from "@fluentui/react-icons";

type WorkProps = { index?: number };

const PERIODS = ["1시간", "24시간", "7일"] as const;
type Period = (typeof PERIODS)[number];
const BASE: Record<Period, number> = { "1시간": 2_480, "24시간": 2_150, "7일": 1_820 };
const POINTS = 28;

/** 기간마다 같은 모양이 나오도록 씨앗으로 만든 가짜 곡선이에요. */
function seed(period: Period): number[] {
  let s = period.length * 7919 + 13;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: number[] = [];
  let v = BASE[period] * 0.82;
  for (let i = 0; i < POINTS; i++) {
    v = v + (BASE[period] - v) * 0.12 + (rnd() - 0.5) * BASE[period] * 0.09;
    out.push(Math.round(v));
  }
  out[POINTS - 1] = BASE[period];
  return out;
}

/** 곡선을 0..100 x 0..40 칸에 놓는 좌표 */
function points(series: number[]): [number, number][] {
  const lo = Math.min(...series);
  const hi = Math.max(...series);
  return series.map((v, i) => [(i / (series.length - 1)) * 100, 36 - ((v - lo) / Math.max(1, hi - lo)) * 32]);
}

/** 지표 · 2x1. 지금 접속 중인 사용자 수가 굴러가고, 곡선이 이어 그려져요. 기간 칩으로 바꿔 봐요. */
export function LiveMetricsWidget({ index }: WorkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const [period, setPeriod] = useState<Period>("1시간");
  const [series, setSeries] = useState(() => seed("1시간"));

  useTicker(() => setSeries((s) => [...s.slice(1), Math.round(jitter(s.at(-1)!, 0.025))]), 1400, { ref });

  const change = (next: Period) => {
    setPeriod(next);
    setSeries(seed(next));
  };

  const now = series.at(-1)!;
  const pts = points(series);
  const fmt = (n: number) => n.toFixed(2);
  const [first, ...rest] = pts;
  const line = first ? `M${fmt(first[0])} ${fmt(first[1])}` + rest.map(([x, y]) => ` L${fmt(x)} ${fmt(y)}`).join("") : "";
  const area = `${line} L100 40 L0 40 Z`;
  const rate = now / series[0] - 1;
  const last = pts.at(-1)!;

  return (
    <Widget size="medium" index={index} label="실시간 지표">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader icon={<DataTrending20Filled />} tint="series-2" title="실시간 지표" subtitle="접속 중인 사용자" extra={<Segment label="기간" options={PERIODS} value={period} onChange={change} />} />

        <div className="mt-2 flex min-h-0 flex-1 gap-3">
          <motion.div className="flex w-[34%] min-w-0 flex-col justify-end whitespace-nowrap" {...p.enter(1)}>
            <AnimatedNumber value={now} willChange format={{ maximumFractionDigits: 0 }} className="num-md text-heading" />
            <span className={cn("text-xs font-semibold", rate >= 0 ? "text-trend-up-text" : "text-trend-down-text")}>
              <AnimatedNumber value={rate} format={PCT1S} suffix=" 지난 구간 대비" />
            </span>
          </motion.div>

          <div className="relative min-w-0 flex-1" aria-hidden>
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="size-full overflow-visible">
              <path d={area} className="fill-accent-soft" opacity={0.7} />
              <motion.path key={period} d={line} fill="none" className="stroke-accent" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" {...p.sweep(1)} />
            </svg>
            <motion.span className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-widget-ring" animate={{ left: `${last[0]}%`, top: `${(last[1] / 40) * 100}%` }} transition={{ type: "spring", stiffness: 200, damping: 24 }} />
          </div>
        </div>
      </div>
    </Widget>
  );
}
