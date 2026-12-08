import { AnimatePresence, motion } from "motion/react";
// 모션 도구
import { useRef, useState } from "react";
// 상태와 갱신
import { AnimatedNumber } from "@/motion/animated-number";
// 굴러가는 숫자
import { jitter, useLiveSeries, useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { cn } from "@/ui/cn";
import { PersonRunning20Filled, Add20Filled, Subtract20Filled } from "@fluentui/react-icons";
// 위젯 틀
import { Widget, WidgetHeader } from "@/motion/widget";
// 값은 모두 지어낸 것이에요.

const BEATS = 4;
const SEED = [352, 348, 345, 350, 347, 343, 346, 341, 344, 340, 343, 339];
const W = 140;
const H = 36;

/** 케이던스에 따라 목표 페이스(초/km)가 정해져요. 빠를수록 짧아요. */
const paceFor = (bpm: number) => 345 - (bpm - 164) * 3;

const tempo = (b: number) => (b < 156 ? "가볍게" : b < 172 ? "적당히" : "힘차게");

const line = (v: number[]) => {
  const lo = Math.min(...v) - 2;
  const span = Math.max(...v) + 2 - lo;
  const pt = (x: number, i: number) => [(i / (v.length - 1)) * W, H - ((x - lo) / span) * H].map((n) => n.toFixed(1)).join(" ");
  return v.map((x, i) => (i ? "L" : "M") + pt(x, i)).join(" ");
};

/** 러닝 · 1x1. 박자 점이 BPM 에 맞춰 뛰고 페이스 선이 이어 그려져요. */
export function RunMetronomeWidget({ index = 0 }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const { press } = p;
  const m = useMotion();
  const [bpm, setBpm] = useState(164);
  const [beat, setBeat] = useState(0);
  const target = useRef(paceFor(164));
  target.current = paceFor(bpm);

  useTicker(() => setBeat((b) => (b + 1) % BEATS), Math.round(60000 / bpm), { ref });
  const series = useLiveSeries(SEED, (s) => [...s.slice(1), Math.round(jitter(s.at(-1)! + (target.current - s.at(-1)!) * 0.25, 0.008))], 1200, { ref });
  const now = series.at(-1)!;
  const min = Math.floor(now / 60);
  const sec = now % 60;
  const step = (d: number) => setBpm((b) => Math.min(190, Math.max(120, b + d)));

  return (
    <Widget size="small" index={index} label="런팝 메트로놈">
      <WidgetHeader icon={<PersonRunning20Filled />} tint="series-1" title="런팝" subtitle="메트로놈" />
      <div ref={ref} className="mt-2 flex min-h-0 flex-1 flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <div className="min-w-0 leading-none">
            <AnimatedNumber value={bpm} className="num-md text-heading" />
            <span className="ml-1 text-xs font-semibold text-tertiary">BPM</span>
          </div>
          <div className="flex gap-1">
            <motion.button type="button" aria-label="BPM 내리기" onClick={() => step(-4)} className="hit-44 relative grid size-8 cursor-pointer place-items-center rounded-full bg-accent-soft text-accent-text" {...press}>
              <Subtract20Filled />
            </motion.button>
            <motion.button type="button" aria-label="BPM 올리기" onClick={() => step(4)} className="hit-44 relative grid size-8 cursor-pointer place-items-center rounded-full bg-accent-soft text-accent-text" {...press}>
              <Add20Filled />
            </motion.button>
          </div>
        </div>

        <div className="flex items-center gap-2" role="img" aria-label={`${BEATS}박 중 ${beat + 1}박`}>
          {Array.from({ length: BEATS }, (_, i) => (
            <motion.span
              key={i}
              className={cn("size-3 rounded-full", i === beat ? "bg-series-1" : "bg-line-strong", i === 0 && "ring-2 ring-series-1/30")}
              animate={{ scale: i === beat ? 1.5 : 1 }}
              transition={m.spring.press}
            />
          ))}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={tempo(bpm)} {...p.presence} className="ml-auto rounded-full bg-accent-soft px-2 text-xs font-semibold text-accent-text">
              {tempo(bpm)}
            </motion.span>
          </AnimatePresence>
        </div>

        <div>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-8 w-full" aria-hidden>
            <motion.path d={line(series)} fill="none" className="stroke-series-1" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" {...p.sweep(1)} />
          </svg>
          <div className="mt-1 flex items-baseline gap-1 whitespace-nowrap text-xs text-tertiary">
            페이스
            <span className="font-semibold text-heading tabular">
              {min}&apos;
              <AnimatedNumber value={sec} format={{ minimumIntegerDigits: 2 }} />&quot;
            </span>
            /km
          </div>
        </div>
      </div>
    </Widget>
  );
}
