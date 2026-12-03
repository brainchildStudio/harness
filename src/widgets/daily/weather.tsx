import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedNumber } from "@/motion/animated-number";
import { jitter, useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { PCT0 } from "@/format";
import { Segment } from "@/ui/Segment";
import { smoothPath, toPoints } from "./curve";
import { WeatherRainShowersDay20Filled } from "@fluentui/react-icons";
import { Widget, WidgetHeader } from "@/motion/widget";



const PLACE = "가상 도시";
/** 시간별 기온(도)과 강수 확률. 가상 도시의 15시부터 22시까지예요. */
const HOURS = ["지금", "16", "17", "18", "19", "20", "21", "22"];
/** 눈금은 두 시간 간격으로만 적어요 */
const TEMPS = [9.4, 9.1, 8.5, 7.6, 6.9, 6.2, 5.8, 5.4];
const RAIN = [0.45, 0.6, 0.72, 0.64, 0.48, 0.32, 0.22, 0.15];
const MODES = ["기온", "강수"] as const;
const W = 232;
const H = 84;
const CLOUD = "M12 24a8 8 0 0 1-1-16a11 11 0 0 1 21-2a9 9 0 0 1 3 18z";
const DROPS = Array.from({ length: 7 }, (_, i) => i);

/** 일상 · 2x1. 시간별 기온 곡선이 그려지고, 구름이 흐르고 비가 내려요. 지금 기온은 조금씩 변해요. */
export function WeatherWidget({ index: slot }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const p = usePresets();
  const [mode, setMode] = useState<(typeof MODES)[number]>("기온");
  const [now, setNow] = useState(TEMPS[0]);
  const [rain, setRain] = useState(RAIN[0]);

  useTicker(
    () => {
      setNow((t) => Math.min(TEMPS[0] + 0.6, Math.max(TEMPS[0] - 0.6, jitter(t, 0.012))));
      setRain((r) => Math.min(0.9, Math.max(0.3, jitter(r, 0.06))));
    },
    1800,
    { ref },
  );

  const temps = [now, ...TEMPS.slice(1)];
  const rains = [rain, ...RAIN.slice(1)];
  const values = mode === "기온" ? temps : rains;
  const pts = toPoints(values, W, H, mode === "기온" ? 4.5 : 0, mode === "기온" ? 10.5 : 1, 10);
  const line = smoothPath(pts);
  const area = `${line} V${H} H0 Z`;
  const [nx, ny] = pts[0];
  const drift = (d: number, dur: number) => (m.off ? undefined : { animate: { x: [0, d, 0] }, transition: { duration: m.d3 * dur, repeat: Infinity, ease: "easeInOut" as const } });

  return (
    <Widget size="medium" index={slot} label="날씨">
      <WidgetHeader
        icon={<WeatherRainShowersDay20Filled />}
        tint="series-1"
        title="날씨"
        subtitle={`${PLACE} · 15시 기준`}
        extra={<Segment label="그래프 종류" options={MODES} value={mode} onChange={setMode} />}
      />

      <div ref={ref} className="mt-2 flex min-h-0 flex-1 gap-3">
        <div className="flex w-[36%] min-w-0 flex-col">
          <svg viewBox="0 0 120 60" className="h-[60px] w-full" aria-hidden>
            <motion.g {...drift(10, 14)}>
              <path d={CLOUD} transform="translate(60 2) scale(1.5)" className="fill-series-1 opacity-35" />
            </motion.g>
            <motion.g {...drift(-8, 11)}>
              <path d={CLOUD} transform="translate(8 8) scale(1.9)" className="fill-series-1" />
            </motion.g>
            {DROPS.map((i) => (
              <motion.line
                key={i}
                x1={22 + i * 11}
                x2={19 + i * 11}
                y1={50}
                y2={59}
                strokeWidth={2.5}
                strokeLinecap="round"
                className="stroke-series-2"
                initial={m.off ? false : { y: -6, opacity: 0 }}
                animate={m.off ? { opacity: 0.8 } : { y: [-6, 4], opacity: [0, 1, 0] }}
                transition={{ duration: m.d3 * 3, repeat: Infinity, delay: (i % 4) * m.d2 * 1.5 }}
              />
            ))}
          </svg>
          <div className="mt-auto whitespace-nowrap">
            <AnimatedNumber value={now} format={{ maximumFractionDigits: 1, minimumFractionDigits: 1 }} suffix="°" className="num-lg text-heading" />
            <div className="mt-1 text-xs text-secondary">
              비 올 확률 <AnimatedNumber value={rain} format={PCT0} className="font-semibold text-heading" />
            </div>
          </div>
        </div>

        <div className="relative min-w-0 flex-1">
          <svg viewBox={`-8 -4 ${W + 16} ${H + 22}`} className="h-full w-full overflow-visible" role="img" aria-label={mode === "기온" ? "시간별 기온 곡선" : "시간별 강수 확률 곡선"}>
            <AnimatePresence mode="wait">
              <motion.g key={mode} {...p.presence}>
                <path d={area} className="fill-series-1 opacity-15" />
                <motion.path d={line} fill="none" strokeWidth={2.5} strokeLinecap="round" className="stroke-series-1" {...p.draw(0)} />
                {pts.map(([x, y], i) => (
                  <circle key={HOURS[i]} cx={x} cy={y} r={i === 0 ? 4 : 2.5} className={i === 0 ? "fill-accent" : "fill-series-1"} />
                ))}
              </motion.g>
            </AnimatePresence>
            <motion.circle cx={nx} cy={ny} r={7} className="fill-accent opacity-25" style={{ transformBox: "fill-box", transformOrigin: "center" }} animate={m.off ? undefined : { scale: [0.8, 1.6, 0.8] }} transition={{ duration: m.d3 * 4, repeat: Infinity }} />
            {HOURS.map((h, i) => (i % 2 === 0 ? (
              <text key={h} x={(i / (HOURS.length - 1)) * W} y={H + 14} textAnchor={i === 0 ? "start" : i === HOURS.length - 1 ? "end" : "middle"} className="fill-tertiary text-xs">
                {h}
              </text>
            ) : null))}
          </svg>
        </div>
      </div>
    </Widget>
  );
}
