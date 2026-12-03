import { useRef, useState } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { cn } from "@/ui/cn";
import { ShieldCheckmark20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { AnimatePresence, motion } from "motion/react";

const BASE = 842;
const MIN = 600;
const MAX = 1000;
/** 점수를 올리는 행동과 예상 점수. 몇 초마다 차례로 시험해 봐요. */
const WHATIF = [
  { id: "use", label: "카드 사용률 낮추기", gain: 9 },
  { id: "late", label: "연체 없이 유지", gain: 4 },
  { id: "ask", label: "대출 조회 줄이기", gain: 6 },
] as const;
const GRADES = ["var(--status-negative)", "var(--status-warning)", "var(--series-3)", "var(--series-2)", "var(--status-positive)"];

const CX = 80;
const CY = 76;
const R = 62;
/** 반원 위의 위치(0 에서 1)를 좌표로 */
function pt(t: number): [number, number] {
  const rad = (1 - t) * Math.PI;
  return [CX + Math.cos(rad) * R, CY - Math.sin(rad) * R];
}
/** t0 에서 t1 까지의 호 */
function arc(t0: number, t1: number): string {
  const from = pt(t0);
  const to = pt(t1);
  return "M" + from[0].toFixed(1) + " " + from[1].toFixed(1) + " A" + R + " " + R + " 0 0 1 " + to[0].toFixed(1) + " " + to[1].toFixed(1);
}

/** 자산 · 1x1. 점수가 다섯 등급 반원 위에 놓이고, 행동 하나를 시험할 때마다 바늘이 올라갔다 내려와요. 행동을 눌러 고를 수 있어요. */
export function CreditScoreWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState(0);
  const [held, setHeld] = useState(false);

  useTicker(
    () => {
      if (held) return;
      setPhase((v) => {
        if (v === 1) setI((k) => (k + 1) % WHATIF.length);
        return (v + 1) % 2;
      });
    },
    1900,
    { ref },
  );

  const w = WHATIF[i];
  const score = BASE + (phase === 0 ? w.gain : 0);
  const t = (score - MIN) / (MAX - MIN);
  const [nx, ny] = pt(t);
  const seg = 1 / GRADES.length;

  return (
    <Widget size="small" index={index} label="신용점수">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader icon={<ShieldCheckmark20Filled />} tint="var(--status-positive)" title="신용점수" subtitle="상위 8%" />
        <div className="relative mt-1">
          <svg viewBox="0 0 160 84" className="h-[84px] w-full" role="img" aria-label={`신용점수 ${score}점`}>
            {GRADES.map((c, k) => (
              <motion.path key={c} d={arc(k * seg + 0.012, (k + 1) * seg - 0.012)} fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" opacity={0.85} {...presets.draw(k)} />
            ))}
            <motion.g initial={false} animate={{ x: nx, y: ny }} transition={m.spring.settle}>
              <circle r="7" fill="var(--widget-surface)" stroke="var(--text-default)" strokeWidth="3" />
            </motion.g>
          </svg>
          <div className="absolute inset-x-0 bottom-0 leading-none text-center">
            <AnimatedNumber value={score} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" willChange />
          </div>
        </div>
        <div className="mt-auto flex h-11 items-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.button
              key={w.id}
              type="button"
              aria-pressed={held}
              aria-label={`${w.label}, 예상 ${w.gain}점 상승. 누르면 멈춰요`}
              onClick={() => setHeld((v) => !v)}
              {...presets.presence}
              className="flex min-w-0 flex-1 cursor-pointer flex-col text-left"
            >
              <span className="truncate text-xs text-secondary">{w.label}</span>
              <span className={cn("text-xs font-semibold tabular", phase === 0 ? "text-trend-up-text" : "text-tertiary")}>{phase === 0 ? `+${w.gain}점 예상` : "지금 점수"}</span>
            </motion.button>
          </AnimatePresence>
        </div>
      </div>
    </Widget>
  );
}
