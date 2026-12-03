import { WidgetHeader, Widget } from "@/motion/widget";
import { cn } from "@/ui/cn";
import { useMotion } from "@/motion/tokens";
import { usePresets } from "@/motion/presets";
import { jitter, useTicker } from "@/motion/live";
import { AnimatedNumber } from "@/motion/animated-number";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Server20Filled } from "@fluentui/react-icons";

type WorkProps = { index?: number };

type Health = "up" | "slow" | "down";
const REGIONS = [
  { name: "서울", base: 38 },
  { name: "도쿄", base: 54 },
  { name: "싱가포르", base: 92 },
  { name: "프랑크푸르트", base: 128 },
];
const HIT = 1;
/** 지난 90일. 하루는 느렸고 하루는 멈췄어요. 마지막 칸이 오늘이에요. */
const DAYS: Health[] = Array.from({ length: 90 }, (_, i) => (i === 31 ? "slow" : i === 62 ? "down" : "up"));
const PERIOD = 30;

const DOT: Record<Health, string> = { up: "bg-status-positive", slow: "bg-status-warning", down: "bg-status-negative" };
const TEXT: Record<Health, string> = { up: "text-heading", slow: "text-status-warning", down: "text-status-negative" };

/** 개발 · 2x1. 지역마다 응답 시간 점이 깜박여요. 한 지역에 장애가 생겼다가 복구되고, 지난 90일 가동률 띠에 오늘이 이어져요. */
export function ServiceStatusWidget({ index }: WorkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const m = useMotion();
  const [tick, setTick] = useState(0);
  const [ms, setMs] = useState(REGIONS.map((r) => r.base));

  const phase = tick % PERIOD;
  const state: Health = phase >= 8 && phase <= 13 ? "down" : phase >= 14 && phase <= 17 ? "slow" : "up";

  useTicker(
    () => {
      setTick((v) => v + 1);
      setMs(REGIONS.map((r, i) => Math.round(i === HIT && state === "down" ? jitter(940, 0.12) : i === HIT && state === "slow" ? jitter(r.base * 3, 0.1) : jitter(r.base, 0.1))));
    },
    1300,
    { ref },
  );

  const health = (i: number): Health => (i === HIT ? state : "up");
  const uptime = 99.98 - (state === "down" ? 0.04 : state === "slow" ? 0.02 : 0);
  const note = state === "down" ? `${REGIONS[HIT].name} 응답이 끊겼어요` : state === "slow" ? `${REGIONS[HIT].name} 복구 중이에요` : "모든 지역이 정상이에요";

  return (
    <Widget size="medium" index={index} label="서비스 상태">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<Server20Filled />}
          tint={state === "up" ? "series-2" : "var(--status-negative)"}
          title="서비스 상태"
          subtitle={
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={note} className={cn("block truncate", state !== "up" && "font-semibold text-status-negative")} {...p.presence}>
                {note}
              </motion.span>
            </AnimatePresence>
          }
          extra={
            <span className="flex items-baseline gap-px whitespace-nowrap">
              <AnimatedNumber value={uptime} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">%</span>
            </span>
          }
        />

        <motion.ul className="m-0 mt-2 grid list-none grid-cols-4 gap-2 p-0" variants={p.reveal.parent} initial={p.reveal.initial} animate={p.reveal.animate}>
          {REGIONS.map((r, i) => {
            const h = health(i);
            return (
              <motion.li key={r.name} variants={p.reveal.child} className="min-w-0 rounded-xl px-2 py-1 ring-1 ring-line ring-inset">
                <span className="flex items-center gap-1">
                  <motion.span
                    className={cn("size-2 shrink-0 rounded-full", DOT[h])}
                    animate={m.off ? undefined : { opacity: [1, 0.25, 1] }}
                    transition={{ duration: h === "up" ? m.d3 * 6 : m.d3 * 2, repeat: Infinity, delay: i * 0.3 }}
                    aria-hidden
                  />
                  <span className="truncate text-xs text-secondary">{r.name}</span>
                </span>
                <span className={cn("flex items-baseline gap-px whitespace-nowrap", TEXT[h])}>
                  <AnimatedNumber value={ms[i]} className="text-sm font-semibold" />
                  <span className="text-xs">ms</span>
                </span>
              </motion.li>
            );
          })}
        </motion.ul>

        <div className="mt-auto">
          <div className="flex h-6 items-stretch gap-px" role="img" aria-label="지난 90일 가동률. 하루는 느렸고 하루는 멈췄어요" >
            {DAYS.map((d, i) => {
              const h = i === DAYS.length - 1 ? state : d;
              return <motion.span key={i} className={cn("min-w-0 flex-1 rounded-full", DOT[h])} initial={m.off ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ ...m.spring.enter, delay: i * 0.006 }} style={{ originY: 1 }} />;
            })}
          </div>
          <div className="mt-1 flex justify-between text-xs text-tertiary">
            <span>90일 전</span>
            <span>오늘</span>
          </div>
        </div>
      </div>
    </Widget>
  );
}
