import { useRef, useState } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { cn } from "@/ui/cn";
import { PCT0 } from "@/format";
import { ArrowSwap20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { AnimatePresence, motion } from "motion/react";

type Month = { label: string; inc: number; out: number };
/** 만원 단위 가짜 값. 마지막 달이 지금 진행 중이라 실시간으로 자라요. */
const HIST: Month[] = [
  { label: "6월", inc: 412, out: 338 },
  { label: "7월", inc: 405, out: 366 },
  { label: "8월", inc: 452, out: 301 },
  { label: "9월", inc: 410, out: 392 },
  { label: "10월", inc: 428, out: 344 },
  { label: "11월", inc: 296, out: 188 },
];
const EVENTS = [
  { label: "부수입", inc: 12, out: 0 },
  { label: "장보기", inc: 0, out: 7 },
  { label: "교통비", inc: 0, out: 3 },
  { label: "환급", inc: 5, out: 0 },
  { label: "외식", inc: 0, out: 9 },
  { label: "배달", inc: 0, out: 2 },
];
const HALF = 32;
const SCALE = 460;

/** 자산 · 2x1. 들어온 돈은 위로, 나간 돈은 아래로 한 축에 세워요. 이번 달 기둥이 새 입출금마다 자라고 순입금과 저축률이 굴러가요. 달을 눌러 비교해요. */
export function CashFlowWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [months, setMonths] = useState(HIST);
  const [pick, setPick] = useState(5);
  const [ev, setEv] = useState<{ n: number; label: string; amt: number } | null>(null);
  const n = useRef(0);

  useTicker(
    () => {
      const e = EVENTS[n.current % EVENTS.length];
      setMonths((cur) => cur.map((x, i) => (i === cur.length - 1 ? { ...x, inc: x.inc + e.inc, out: x.out + e.out } : x)));
      setEv({ n: n.current++, label: e.label, amt: e.inc ? e.inc : -e.out });
    },
    2400,
    { ref },
  );

  const cur = months[pick];
  const net = cur.inc - cur.out;
  const rate = cur.inc ? net / cur.inc : 0;

  return (
    <Widget size="medium" index={index} label="현금 흐름">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<ArrowSwap20Filled />}
          tint="var(--series-2)"
          title="현금 흐름"
          subtitle={cur.label}
          extra={
            <AnimatePresence mode="wait" initial={false}>
              {ev ? (
                <motion.span key={ev.n} {...presets.presence} className={cn("text-xs font-semibold tabular", ev.amt > 0 ? "text-trend-up-text" : "text-trend-down-text")}>
                  {ev.label} {ev.amt > 0 ? "+" : "-"}
                  {Math.abs(ev.amt)}만
                </motion.span>
              ) : <span />}
            </AnimatePresence>
          }
        />
        <div className="mt-1 flex items-baseline gap-4 pt-1">
          <div className="flex items-baseline gap-px">
            <AnimatedNumber value={net} format={{ maximumFractionDigits: 0, signDisplay: "always" }} className={cn("num-sm", net >= 0 ? "text-trend-up-text" : "text-trend-down-text")} willChange />
            <span className="text-xs font-semibold text-secondary">만원</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-tertiary">저축률</span>
            <AnimatedNumber value={rate} format={PCT0} className="text-sm font-semibold text-heading" />
          </div>
        </div>

        <div className="relative mt-auto grid h-16 grid-cols-6 gap-1">
          <div className="pointer-events-none absolute inset-x-0 top-8 h-px bg-line-strong" aria-hidden />
          {months.map((x, i) => (
            <motion.button
              key={x.label}
              type="button"
              aria-pressed={pick === i}
              aria-label={`${x.label} 들어온 돈 ${x.inc}만원, 나간 돈 ${x.out}만원`}
              onClick={() => setPick(i)}
              {...presets.enter(i)}
              className={cn("relative cursor-pointer rounded-[var(--radius)] transition-colors duration-mid", pick === i ? "bg-accent-soft" : "bg-transparent")}
            >
              <motion.span className="absolute bottom-8 left-1/2 w-3 -translate-x-1/2 rounded-t-full bg-series-2" animate={{ height: (x.inc / SCALE) * HALF }} transition={m.spring.settle} />
              <motion.span className="absolute top-8 left-1/2 w-3 -translate-x-1/2 rounded-b-full bg-series-3" animate={{ height: (x.out / SCALE) * HALF }} transition={m.spring.settle} />
              <span className="absolute inset-x-0 bottom-0 text-center text-xs text-tertiary">{i === months.length - 1 ? <span className="inline-block size-1 animate-pulse rounded-full bg-status-positive align-middle" aria-hidden /> : null}</span>
            </motion.button>
          ))}
        </div>
        <div className="grid grid-cols-6 gap-1 text-center text-xs text-tertiary">
          {months.map((x) => (
            <span key={x.label}>{x.label}</span>
          ))}
        </div>
      </div>
    </Widget>
  );
}
