import { useRef, useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber } from "@/motion/animated-number";
import { jitter, useLiveSeries } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { cn } from "@/ui/cn";
import { clamp, smoothPath, toPoints } from "./curve";
import { Heart16Filled, Sleep20Filled } from "@fluentui/react-icons";
import { Widget, WidgetHeader } from "@/motion/widget";

type Stage = "깨어 있음" | "렘" | "얕은 잠" | "깊은 잠";

/** 지난밤 수면 단계를 시간 순서로. 분 단위의 가짜 기록이에요. */
const NIGHT: { stage: Stage; min: number }[] = [
  { stage: "얕은 잠", min: 34 },
  { stage: "깊은 잠", min: 62 },
  { stage: "얕은 잠", min: 28 },
  { stage: "렘", min: 24 },
  { stage: "깨어 있음", min: 6 },
  { stage: "얕은 잠", min: 40 },
  { stage: "깊은 잠", min: 44 },
  { stage: "렘", min: 36 },
  { stage: "얕은 잠", min: 52 },
  { stage: "깨어 있음", min: 8 },
  { stage: "렘", min: 44 },
  { stage: "얕은 잠", min: 38 },
];
const STAGES: { name: Stage; bg: string }[] = [
  { name: "깨어 있음", bg: "bg-series-3" },
  { name: "렘", bg: "bg-series-5" },
  { name: "얕은 잠", bg: "bg-series-1" },
  { name: "깊은 잠", bg: "bg-series-6" },
];
const bgOf = (s: Stage) => STAGES.find((x) => x.name === s)?.bg;
const minutesOf = (s: Stage) => NIGHT.filter((x) => x.stage === s).reduce((a, x) => a + x.min, 0);
const SLEPT = NIGHT.reduce((s, x) => s + x.min, 0) - minutesOf("깨어 있음");
const SEED = [58, 57, 59, 58, 56, 57, 58, 60, 59, 57, 58, 56, 57, 58, 59, 58, 57, 56, 58, 57];

/** 건강 · 2x1. 지난밤 수면 단계를 띠로 보여요. 단계를 누르면 그 단계의 시간이 굴러가고, 심박은 실시간으로 떠요. */
export function SleepWidget({ index: slot }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const p = usePresets();
  const [sel, setSel] = useState<Stage | null>(null);
  const bpm = useLiveSeries(SEED, (s) => [...s.slice(1), Math.round(clamp(jitter(s[s.length - 1], 0.04), 52, 66))], 1000, { ref });
  const now = bpm[bpm.length - 1];
  const mins = sel ? minutesOf(sel) : SLEPT;
  const pts = toPoints(bpm, 72, 28, 50, 68, 2);

  return (
    <Widget size="medium" index={slot} label="수면">
      <WidgetHeader icon={<Sleep20Filled />} tint="series-6" title="수면" subtitle="지난밤 23:10 - 06:52" />

      <div ref={ref} className="mt-2 flex min-h-0 flex-1 flex-col">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 whitespace-nowrap">
            <div className="flex items-center gap-1 text-xs text-tertiary">
              {sel ? <span className={cn("size-2 rounded-full", bgOf(sel))} /> : null}
              {sel ?? "총 수면"}
            </div>
            <div className="flex items-baseline gap-1 text-heading">
              <AnimatedNumber value={Math.floor(mins / 60)} className="num-md" />
              <span className="text-sm font-semibold text-secondary">시간</span>
              <AnimatedNumber value={mins % 60} className="num-md" />
              <span className="text-sm font-semibold text-secondary">분</span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <svg viewBox="0 0 72 28" className="h-7 w-[72px]" aria-hidden>
              <motion.path d={smoothPath(pts)} fill="none" strokeWidth={2} strokeLinecap="round" className="stroke-series-3" {...p.draw(1)} />
            </svg>
            <div>
              <motion.span key={now} className="inline-block text-status-negative" initial={m.off ? false : { scale: 1.35 }} animate={{ scale: 1 }} transition={m.spring.press}>
                <Heart16Filled />
              </motion.span>
              <div className="flex items-baseline gap-1">
                <AnimatedNumber value={now} className="num-sm text-heading" />
                <span className="text-xs text-tertiary">bpm</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto flex gap-1" role="group" aria-label="수면 단계 띠">
          {NIGHT.map((x, i) => (
            <motion.button
              key={i}
              type="button"
              aria-pressed={sel === x.stage}
              aria-label={`${x.stage} ${x.min}분`}
              onClick={() => setSel((c) => (c === x.stage ? null : x.stage))}
              className={cn("h-11 min-w-0 cursor-pointer rounded-lg", bgOf(x.stage))}
              style={{ flexGrow: x.min, flexBasis: 0 }}
              initial={m.off ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: sel === null || sel === x.stage ? 1 : 0.28, y: 0 }}
              whileTap={m.off ? undefined : { scaleY: 0.92 }}
              transition={{ ...m.spring.enter, delay: m.stagger * i }}
            />
          ))}
        </div>
        <ul className="m-0 mt-1 flex list-none justify-between p-0 text-xs text-tertiary">
          {STAGES.map((s) => (
            <li key={s.name} className="flex items-center gap-1 whitespace-nowrap">
              <span className={cn("size-2 rounded-full", s.bg)} />
              {s.name}
            </li>
          ))}
        </ul>
      </div>
    </Widget>
  );
}
