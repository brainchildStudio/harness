import { CalendarLtr20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

/** 11월 1일(일)부터 오늘 12월 2일(수)까지 하루 카드 사용액(원) */
const SPEND = [
  0, 42_000, 18_000, 96_000, 34_000, 128_000, 212_000,
  64_000, 0, 27_000, 51_000, 140_000, 88_000, 176_000,
  0, 36_000, 22_000, 0, 74_000, 305_000, 96_000,
  58_000, 412_000, 31_000, 19_000, 66_000, 142_000, 188_000,
  0, 47_000, 23_000, 61_000,
];
/** 일요일부터 시작하는 5주. 마지막 세 칸은 아직 오지 않은 날이에요. */
const CELLS = 35;
const FIRST = new Date(2026, 10, 1);
const TOTAL = SPEND.reduce((s, v) => s + v, 0);
const NO_SPEND = SPEND.filter((v) => v === 0).length;
const TODAY = SPEND.length - 1;

const dayLabel = (i: number) => new Date(FIRST.getFullYear(), FIRST.getMonth(), FIRST.getDate() + i).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });

/** 많이 쓴 날일수록 짙은 색. 안 쓴 날은 다른 계열로 구분해요. */
function tone(v: number | undefined) {
  if (v === undefined) return "bg-line";
  if (v === 0) return "bg-series-2/25";
  if (v < 50_000) return "bg-series-3/20";
  if (v < 100_000) return "bg-series-3/40";
  if (v < 200_000) return "bg-series-3/65";
  return "bg-series-3";
}

/** 소비 · 1x1. 5주치 소비 히트맵이 톡톡 켜져요. 날짜에 올리거나 누르면 위에 그날 금액이 나와요. */
export function SpendCalendarWidget({ index }: { index?: number }) {
  const delay = 0.3 + (index ?? 0) * 0.06;
  const [sel, setSel] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), (delay + 1) * 1000);
    return () => window.clearTimeout(t);
  }, [delay]);
  const value = sel === null ? TOTAL : SPEND[sel];
  const label = sel === null ? "최근 한 달" : sel === TODAY ? "오늘까지" : dayLabel(sel);

  return (
    <Widget size="small" index={index} label="하루 소비 달력">
      <WidgetHeader icon={<CalendarLtr20Filled />} tint="series-3" title="하루 소비" subtitle={`안 쓴 날 ${NO_SPEND}일`} />

      <div className="mt-1.5 flex h-[26px] items-baseline justify-between gap-2 whitespace-nowrap">
        <span className="flex items-baseline gap-px">
          <AnimatedNumber value={value} format={{ maximumFractionDigits: 0 }} className="text-[18px] leading-none font-semibold tracking-tight text-heading" />
          <span className="text-[11px] font-semibold text-secondary">원</span>
        </span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={label}
            className={cn("min-w-0 truncate text-[12px]", sel !== null && SPEND[sel] === 0 ? "font-semibold text-series-2-text" : "text-tertiary")}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            {sel !== null && SPEND[sel] === 0 ? "안 쓴 날" : label}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="mt-auto grid grid-cols-7 gap-[3px]" onMouseLeave={() => setSel(null)}>
        {Array.from({ length: CELLS }, (_, i) => {
          const v = SPEND[i];
          const future = v === undefined;
          const row = Math.floor(i / 7);
          const col = i % 7;
          return (
            <motion.button
              key={i}
              type="button"
              disabled={future}
              aria-label={future ? `${dayLabel(i)}: 아직 오지 않은 날` : `${dayLabel(i)}: ${v.toLocaleString("ko-KR")}원`}
              onMouseEnter={() => !future && setSel(i)}
              onFocus={() => !future && setSel(i)}
              onClick={() => !future && setSel((s) => (s === i ? null : i))}
              className={cn("relative grid h-4 place-items-center rounded-[4px] outline-none", future ? "cursor-default" : "cursor-pointer", tone(v), i === TODAY && "ring-1 ring-inset ring-sel")}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: sel === i ? 1.18 : 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 24, delay: entered ? 0 : delay + (row + col) * 0.03 }}
            >
              {v === 0 ? <span className="size-1 rounded-full bg-series-2" /> : null}
            </motion.button>
          );
        })}
      </div>
    </Widget>
  );
}
