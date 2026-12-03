import { useEffect, useRef, useState } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { Button } from "@/ui/Button";
import { Airplane20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { useMotionValue, useTransform, animate, motion } from "motion/react";

const GOAL = 3_000_000;
const PATH = "M8 56 C 40 56, 52 12, 90 14 S 140 30, 156 8";

/** 목표 · 1x1. 적금을 비행 길로 그렸어요. 잔돈이 몇 초마다 쌓이고 비행기가 길을 따라 나아가요. 입금을 누르면 한 번에 더 가요. */
export function SavingsGoalWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const route = useRef<SVGPathElement>(null);
  const [saved, setSaved] = useState(2_140_000);
  const [chip, setChip] = useState(0);
  const prog = useMotionValue(0);

  useTicker(
    () => {
      const gain = 1_000 + Math.round(Math.random() * 4) * 500;
      setChip(gain);
      setSaved((s) => (s >= GOAL ? 600_000 : Math.min(s + gain, GOAL)));
    },
    2200,
    { ref },
  );
  useEffect(() => {
    const c = animate(prog, saved / GOAL, m.off ? { duration: 0 } : m.spring.settle);
    return () => c.stop();
  }, [saved, prog, m]);

  const at = (v: number) => {
    const el = route.current;
    return el ? el.getPointAtLength(v * el.getTotalLength()) : { x: 8, y: 56 };
  };
  const x = useTransform(prog, (v) => at(v).x);
  const y = useTransform(prog, (v) => at(v).y);
  const rot = useTransform(prog, (v) => {
    const a = at(Math.max(v - 0.02, 0));
    const b = at(Math.min(v + 0.02, 1));
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  });
  const left = Math.max(GOAL - saved, 0);

  return (
    <Widget size="small" index={index} label="여행 적금">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader icon={<Airplane20Filled />} tint="var(--series-2)" title="여행 적금" subtitle={left ? "도착까지" : "도착했어요"} />
        <div className="relative mt-1">
          <span className="absolute top-0 right-0 text-xs font-semibold text-trend-up-text tabular">{chip ? `+${chip.toLocaleString("ko-KR")}` : ""}</span>
        <svg viewBox="0 0 164 64" className="h-12 w-full overflow-visible" aria-hidden>
          <path ref={route} d={PATH} fill="none" stroke="var(--line-strong)" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
          <motion.path d={PATH} fill="none" stroke="var(--series-2)" strokeWidth="3" strokeLinecap="round" style={{ pathLength: prog }} />
          <circle cx="156" cy="8" r="4" fill="var(--accent-default)" />
          <motion.g style={{ x, y, rotate: rot }}>
            <circle r="9" fill="var(--series-2)" />
            <path d="M-4 3 L5 0 L-4 -3 L-2.5 0 Z" fill="var(--widget-surface)" />
          </motion.g>
        </svg>
        </div>
        <div className="flex items-baseline gap-px">
          <AnimatedNumber value={left} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" willChange />
          <span className="text-xs font-semibold text-secondary">원 남음</span>
        </div>
        <div className="mt-auto flex items-center gap-2">
          <motion.span {...presets.press}>
            <Button variant="weak" onClick={() => { setChip(50_000); setSaved((s) => Math.min(s + 50_000, GOAL)); }}>
              입금
            </Button>
          </motion.span>
        </div>
      </div>
    </Widget>
  );
}
