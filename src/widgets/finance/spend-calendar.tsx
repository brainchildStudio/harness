import { CalendarLtr20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { type KeyboardEvent, type PointerEvent, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

/** 11월 1일(일)부터 오늘 12월 2일(수)까지 하루 카드 사용액(원). 가짜 값이에요. */
const SPEND = [
  0, 42_000, 18_000, 96_000, 34_000, 128_000, 212_000,
  64_000, 0, 27_000, 51_000, 140_000, 88_000, 176_000,
  0, 36_000, 22_000, 0, 74_000, 305_000, 96_000,
  58_000, 412_000, 31_000, 19_000, 66_000, 142_000, 188_000,
  0, 47_000, 23_000, 61_000,
];
/** 일요일부터 시작하는 5주. 마지막 세 칸은 아직 오지 않은 날이에요. */
const CELLS = 35;
const COLS = 7;
const ROWS = 5;
const FIRST = new Date(2026, 10, 1);
const TODAY = SPEND.length - 1;
const TOTAL = SPEND.reduce((s, v) => s + v, 0);
const NO_SPEND = SPEND.filter((v) => v === 0).length;
const MAX = Math.max(...SPEND);

const dayLabel = (i: number) => new Date(FIRST.getFullYear(), FIRST.getMonth(), FIRST.getDate() + i).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
/** 방울 지름(px). 면적이 금액에 비례하도록 제곱근으로 잡아요. */
const bubble = (v: number) => 4 + 12 * Math.sqrt(v / MAX);

/** 소비 · 1x1. 날짜마다 방울 하나, 많이 쓴 날일수록 커요. 훑거나 방향키로 옮기면 그날 금액이 나와요. */
export function SpendCalendarWidget({ index }: { index?: number }) {
  const [sel, setSel] = useState<number | null>(null);
  const value = sel === null ? TOTAL : SPEND[sel];
  const caption = sel === null ? "최근 한 달" : sel === TODAY ? "오늘까지" : SPEND[sel] === 0 ? "안 쓴 날" : dayLabel(sel);

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const col = Math.min(COLS - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * COLS)));
    const row = Math.min(ROWS - 1, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * ROWS)));
    const i = row * COLS + col;
    setSel(i <= TODAY ? i : TODAY);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" ? COLS : e.key === "ArrowUp" ? -COLS : 0;
    if (e.key === "Escape") setSel(null);
    if (!step) return;
    e.preventDefault();
    setSel((s) => Math.min(TODAY, Math.max(0, (s ?? TODAY) + step)));
  };

  return (
    <Widget size="small" index={index} label="하루 소비 달력">
      <WidgetHeader icon={<CalendarLtr20Filled />} tint="series-3" title="하루 소비" subtitle={`안 쓴 날 ${NO_SPEND}일`} />

      <div className="mt-2 flex items-baseline justify-between gap-1 whitespace-nowrap">
        <span className="flex items-baseline gap-px">
          <AnimatedNumber value={value} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
          <span className="text-xs font-semibold text-secondary">원</span>
        </span>
        <span className={cn("min-w-0 truncate text-xs", sel !== null && SPEND[sel] === 0 ? "font-semibold text-series-2-text" : "text-tertiary")}>{caption}</span>
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label="날짜별 소비"
        aria-valuemin={0}
        aria-valuemax={TODAY}
        aria-valuenow={sel ?? TODAY}
        aria-valuetext={sel === null ? `최근 한 달 ${TOTAL.toLocaleString("ko-KR")}원` : `${dayLabel(sel)} ${SPEND[sel].toLocaleString("ko-KR")}원`}
        onPointerDown={pick}
        onPointerMove={(e) => e.buttons > 0 || e.pointerType === "mouse" ? pick(e) : undefined}
        onPointerLeave={(e) => e.pointerType === "mouse" && setSel(null)}
        onBlur={() => setSel(null)}
        onKeyDown={onKey}
        className="mt-1 grid min-h-11 flex-1 cursor-crosshair touch-none grid-cols-7 grid-rows-5 rounded-lg outline-none"
      >
        {Array.from({ length: CELLS }, (_, i) => {
          const v = SPEND[i];
          const future = v === undefined;
          const on = sel === i;
          return (
            <div key={i} className="grid place-items-center">
              <motion.span
                aria-hidden
                className={cn("block rounded-full", future ? "bg-line" : v === 0 ? "bg-transparent ring-1 ring-series-2 ring-inset" : "bg-series-3", on && "ring-2 ring-sel")}
                style={{ width: future ? 4 : v === 0 ? 8 : bubble(v), height: future ? 4 : v === 0 ? 8 : bubble(v) }}
                initial={{ scale: 0 }}
                animate={{ scale: on ? 1.25 : 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 22, delay: on || sel !== null ? 0 : 0.3 + (Math.floor(i / COLS) + (i % COLS)) * 0.03 }}
              />
            </div>
          );
        })}
      </div>
    </Widget>
  );
}
