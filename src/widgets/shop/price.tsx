import { AlertOn20Filled, Subtract20Filled, Add20Filled, Tag20Filled } from "@fluentui/react-icons";
import { motion, AnimatePresence } from "motion/react";
import { WidgetHeader, Widget } from "@/motion/widget";
import { jitter, useLiveSeries } from "@/motion/live";
import { AnimatedNumber, } from "@/motion/animated-number";
import { usePresets } from "@/motion/presets";
import { krw } from "@/format";
import { cn } from "@/ui/cn";
import { useState, useRef } from "react";

/** 지난 30일 가격. 가상 상품 「무선 청소기 S2」. */
const SEED = [
  189, 189, 187, 185, 189, 192, 192, 190, 186, 184, 184, 188, 191, 193, 190, 187, 183, 181, 184, 186, 188, 185, 182, 180, 183, 186, 184, 181, 179, 182,
].map((v) => v * 1000);
const W = 300;
const H = 100;
const STEP = 1_000;

/** 값 목록을 SVG 점 목록으로. 가격 범위는 알림가까지 포함해 잡아요. */
function toPoints(vals: number[], lo: number, hi: number) {
  const range = hi - lo;
  return vals.map((v, i) => [(W * i) / (vals.length - 1), H * (1 - (v - lo) / range)] as const);
}

/** 가격 · 2x1. 가격 선을 그리고 지금 가격이 흔들려요. 알림가보다 내려오면 알림이 떠요. */
export function PriceWatchWidget(props: { index?: number }) {
  const { index } = props;
  const ref = useRef<HTMLDivElement>(null);
  const presets = usePresets();
  const [alertAt, setAlertAt] = useState(176_000);
  const series = useLiveSeries(
    SEED,
    (s) => {
      // 평균 쪽으로 끌리면서 흔들려요. 가끔 크게 내려가요
      const last = s.at(-1)!;
      const pull = (183_000 - last) * 0.12;
      const dip = Math.random() < 0.12 ? -3_500 : 0;
      return [...s.slice(1), Math.round(jitter(last + pull + dip, 0.008) / 100) * 100];
    },
    1400,
    { ref },
  );
  const now = series.at(-1)!;
  const hit = now <= alertAt;
  const lo = Math.min(...series, alertAt) - 2_000;
  const hi = Math.max(...series) + 2_000;
  const pts = toPoints(series, lo, hi);
  const line = pts.reduce((d, [x, y], i) => `${d}${i ? " L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`, "");
  const area = `${line} V${H} H0 Z`;
  const [lx, ly] = pts.at(-1)!;
  const alertY = H * (1 - (alertAt - lo) / (hi - lo));
    const diff = now - series[0];

  return (
    <Widget size="medium" index={index} label="최저가 추적">
      <div ref={ref} className="flex h-full min-h-0 flex-col">
        <WidgetHeader icon={<Tag20Filled />} tint="series-1" title="최저가 추적" subtitle={`무선 청소기 S2 · 최저 ${krw(Math.min(...series))}`} extra={<span className={cn("text-xs font-semibold tabular", diff <= 0 ? "text-trend-down-text" : "text-trend-up-text")}>{diff <= 0 ? "" : "+"}{krw(diff)}</span>} />

        <div className="mt-2 flex flex-1 gap-3 min-h-0 items-stretch">
          <div className="flex w-[40%] shrink-0 flex-col justify-between">
            <div>
              <div className="text-xs text-tertiary">지금 가격</div>
              <div className="flex items-baseline gap-px">
                <AnimatedNumber value={now} format={{ maximumFractionDigits: 0 }} className="num-md text-heading" willChange />
                <span className="text-sm font-semibold text-secondary">원</span>
              </div>
            </div>
            <div className="flex items-center gap-1" role="group" aria-label="알림가">
              <motion.button type="button" aria-label="알림가 낮추기" onClick={() => setAlertAt((a) => a - STEP)} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-line ring-inset text-secondary" {...presets.press}>
                <Subtract20Filled />
              </motion.button>
              <div className="min-w-0 flex-1 text-center leading-tight">
                <div className="text-xs text-tertiary">알림가</div>
                <AnimatedNumber value={alertAt} format={{ maximumFractionDigits: 0 }} className="text-sm font-semibold text-heading" />
              </div>
              <motion.button type="button" aria-label="알림가 높이기" onClick={() => setAlertAt((a) => a + STEP)} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-accent-soft text-accent-text" {...presets.press}>
                <Add20Filled />
              </motion.button>
            </div>
          </div>

          <div className="relative min-w-0 flex-1" role="img" aria-label={`지금 ${krw(now)}, 알림가 ${krw(alertAt)}`}>
            <svg viewBox={`0 0 ${W} ${H}`} className="absolute size-full overflow-visible inset-0" preserveAspectRatio="none" aria-hidden>
              <defs>
                <linearGradient id="price-fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--series-1)" stopOpacity="0.28" />
                  <stop offset="1" stopColor="var(--series-1)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={area} fill="url(#price-fade)" />
              <line x1="0" x2={W} y1={alertY} y2={alertY} stroke="var(--status-warning)" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
              <motion.path d={line} fill="none" stroke="var(--series-1)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" {...presets.draw(1)} />
            </svg>
            <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-series-1 ring-4 ring-widget-surface" style={{ left: `${(lx / W) * 100}%`, top: `${(ly / H) * 100}%` }} aria-hidden />
            <span className="absolute right-0 text-xs text-tertiary" style={{ top: `calc(${(alertY / H) * 100}% - 18px)` }} aria-hidden>
              알림가
            </span>
            <AnimatePresence>
              {hit ? (
                <motion.div key="hit" role="status" className="absolute inset-x-0 top-0 flex items-center gap-2 rounded-2xl bg-status-warning/15 p-2 text-xs font-semibold text-heading ring-1 ring-status-warning ring-inset" {...presets.presence}>
                  <AlertOn20Filled className="size-4 shrink-0 text-status-warning" />
                  <span className="truncate">알림가에 닿았어요</span>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Widget>
  );
}
