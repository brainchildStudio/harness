import { AnimatePresence, motion } from "motion/react";
// 모션 도구
import { useRef, useState } from "react";
// 상태와 갱신
import { AnimatedNumber } from "@/motion/animated-number";
// 굴러가는 숫자
import { jitter, useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { cn } from "@/ui/cn";
import { Airplane20Filled } from "@fluentui/react-icons";
// 위젯 틀
import { Widget, WidgetHeader } from "@/motion/widget";
// 값은 모두 지어낸 것이에요.

/** 가상 항공편. 출발까지 남은 초에서 시작해요. */
const LEFT_START = 2 * 3600 + 41 * 60 + 8;
const GATES = ["B12", "B12", "B14", "B14", "C03", "B12"];
const ZEROPAD = { minimumIntegerDigits: 2 } satisfies Intl.NumberFormatOptions;
const YEN = { maximumFractionDigits: 2, minimumFractionDigits: 2 } as const;
const YEN_BASE = 912.4;

/** 탑승구 글자 하나. 바뀌면 판이 넘어가듯 돌아요. */
function Flap({ ch }: { ch: string }) {
  const m = useMotion();
  return (
    <span className="relative grid h-11 w-8 place-items-center overflow-hidden rounded-lg bg-accent-soft" style={{ perspective: 200 }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={ch}
          className="text-[22px] font-bold text-accent-text tabular"
          initial={m.off ? false : { rotateX: -80, opacity: 0.2 }}
          exit={{ rotateX: 80, opacity: 0.2 }}
          animate={{ opacity: 1, rotateX: 0 }}
          transition={m.spring.settle}
        >
          {ch}
        </motion.span>
      </AnimatePresence>
      <span aria-hidden className="absolute top-1/2 right-0 left-0 h-px bg-widget-surface" />
    </span>
  );
}

/** 여행 · 2x1. 후쿠오카행 출발 보드. 남은 시간이 줄고, 환율이 흔들리고, 탑승구 판이 넘어가요. */
export function FlightBoardWidget({ index = 0 }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const [left, setLeft] = useState(LEFT_START);
  const [yen, setYen] = useState(YEN_BASE);
  const [gateAt, setGateAt] = useState(0);
  const gate = GATES[gateAt];
  const changed = gate !== GATES[0];

  useTicker(() => setLeft((s) => Math.max(0, s - 1)), 1000, { ref });
  useTicker(() => setYen((v) => Math.round(jitter(v, 0.002) * 100) / 100), 1800, { ref });
  useTicker(() => setGateAt((g) => (g + 1) % GATES.length), 5200, { ref });

  const rest = left % 3600;
  const h = Math.floor(left / 3600);
  const mi = Math.floor(rest / 60);
  const s = rest % 60;
  const diff = yen - YEN_BASE;

  return (
    <Widget size="medium" index={index} label="또쿠오카 출발 보드">
      <WidgetHeader icon={<Airplane20Filled />} tint="series-2" title="또쿠오카 출발 보드" subtitle="TT 731 · 인천 → 후쿠오카" />
      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col justify-between">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
          <div className="min-w-0">
            <div className="text-xs text-tertiary">출발까지</div>
            <div className="flex items-baseline text-[22px] font-bold text-heading" aria-live="off">
              <AnimatedNumber value={h} format={ZEROPAD} willChange />
              <span className="text-tertiary">:</span>
              <AnimatedNumber value={mi} format={ZEROPAD} willChange />
              <span className="text-tertiary">:</span>
              <AnimatedNumber value={s} format={ZEROPAD} willChange />
            </div>
            <div className="mt-1 flex items-baseline gap-1 whitespace-nowrap text-xs">
              <span className="text-tertiary">100엔</span>
              <AnimatedNumber value={yen} format={YEN} className="font-semibold text-heading" />
              <span className="text-tertiary">원</span>
              <span className={cn("font-semibold tabular", diff >= 0 ? "text-trend-up-text" : "text-trend-down-text")}>{diff >= 0 ? "▲" : "▼"}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-tertiary">탑승구</div>
            <div className="mt-1 flex gap-1" role="img" aria-label={`탑승구 ${gate}`}>
              {gate.split("").map((c, i) => (
                <Flap key={i} ch={c} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-heading">ICN</span>
          <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="h-5 min-w-0 flex-1" aria-hidden>
            <motion.path d="M2 17 Q100 -12 198 17" fill="none" className="stroke-series-2" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" {...p.sweep(1)} />
          </svg>
          <span className="text-xs font-semibold text-heading">FUK</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={changed ? "c" : "n"}
              {...p.presence}
              className={cn("shrink-0 rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap", changed ? "bg-widget-surface text-heading ring-1 ring-status-warning ring-inset" : "bg-accent-soft text-accent-text")}
            >
              {changed ? "탑승구 변경" : "정시 출발"}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </Widget>
  );
}
