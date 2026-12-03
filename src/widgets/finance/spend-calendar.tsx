import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { CalendarDay20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { AnimatePresence, motion } from "motion/react";

const TODAY = 18;
const FIRST = 3;
const DAYS = 30;
const SEED = [12, 34, 8, 56, 22, 70, 18, 9, 41, 63, 15, 27, 88, 6, 30, 52, 19, 24];
const BASE = Array.from({ length: DAYS }, (_, i) => (i + 1 < TODAY ? SEED[i % SEED.length] * 1_000 : 0));
const MAXV = 90_000;

/** 지출 · 1x1. 날짜마다 방울 하나, 많이 쓴 날일수록 커요. 오늘 방울은 결제가 들어올 때마다 부풀어요. 훑거나 화살표로 날을 골라요. */
export function SpendCalendarWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState(23_400);
  const [sel, setSel] = useState<number | null>(null);

  useTicker(() => setToday((v) => v + 1_500 + Math.round(Math.random() * 8) * 1_000), 2000, { ref });

  const val = (d: number) => (d === TODAY ? today : d > TODAY ? 0 : BASE[d - 1]);
  const day = sel ?? TODAY;

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const box = grid.current!.getBoundingClientRect();
    const col = Math.min(6, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * 7)));
    const row = Math.min(4, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * 5)));
    const d = row * 7 + col - FIRST + 1;
    if (d >= 1 && d <= TODAY) setSel(d);
  };
  const key = (e: KeyboardEvent) => {
    const MOVE: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const step = MOVE[e.key] ?? 0;
    if (!step) return;
    e.preventDefault();
    setSel(Math.min(TODAY, Math.max(1, day + step)));
  };

  return (
    <Widget size="small" index={index} label="하루 소비">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader icon={<CalendarDay20Filled />} tint="var(--series-3)" title="하루 소비" subtitle={
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={day} {...presets.presence} className="block tabular">
                {day}일{day === TODAY ? " 오늘" : ""}
              </motion.span>
            </AnimatePresence>
          } extra={<AnimatedNumber value={val(day)} format={{ maximumFractionDigits: 0 }} className="text-xs font-semibold text-heading" />} />
        <div
          ref={grid}
          role="slider"
          tabIndex={0}
          aria-label="날짜별 소비 고르기"
          aria-valuemin={1}
          aria-valuemax={TODAY}
          aria-valuenow={day}
          aria-valuetext={`${day}일 ${val(day).toLocaleString("ko-KR")}원`}
          onPointerDown={pick}
          onPointerMove={(e) => e.buttons || e.pointerType === "mouse" ? pick(e) : undefined}
          onPointerLeave={() => setSel(null)}
          onKeyDown={key}
          onBlur={() => setSel(null)}
          className="mt-2 grid flex-1 cursor-crosshair grid-cols-7 grid-rows-5 touch-none rounded-[var(--radius)] outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {Array.from({ length: 35 }, (_, c) => {
            const d = c - FIRST + 1;
            if (d < 1 || d > DAYS) return <span key={c} />;
            const v = val(d);
            const size = d > TODAY ? 3 : 4 + Math.sqrt(v / MAXV) * 14;
            return (
              <span key={c} className="grid place-items-center">
                <motion.span
                  {...presets.enter(Math.floor(c / 7))}
                  animate={{ width: size, height: size, opacity: d > TODAY ? 0.35 : 1 }}
                  transition={m.spring.settle}
                  className="rounded-full"
                  style={{ background: d === day ? "var(--accent-default)" : d === TODAY ? "var(--series-3)" : "var(--series-2)", outline: d === TODAY ? "2px solid var(--series-3)" : undefined, outlineOffset: 2 }}
                />
              </span>
            );
          })}
        </div>
        <span className="sr-only">오늘 금액은 결제가 들어올 때마다 늘어요</span>
      </div>
    </Widget>
  );
}
