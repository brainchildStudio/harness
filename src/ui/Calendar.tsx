import { CalendarLtr20Regular, ChevronLeft20Regular, ChevronRight20Regular } from "@fluentui/react-icons";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useCallback, useId, useRef, useState, type KeyboardEvent } from "react";
import { useMotion } from "@/motion";
import { FloatPanel } from "./FloatPanel";

export type DateRange = { from: Date | null; to: Date | null };

/** 달을 넘길 때 옆으로 밀려 들어오고 나가요. dir 이 1 이면 다음 달 */
const slide: Variants = {
  in: (dir: number) => ({ opacity: 0, x: dir * 24 }),
  shown: { opacity: 1, x: 0 },
  out: (dir: number) => ({ opacity: 0, x: dir * -24 }),
};

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 날짜 비교용 숫자(20261203). 시각은 버려요 */
export const dayKey = (d: Date) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && dayKey(a) === dayKey(b);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const dayDiff = (a: Date, b: Date) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 86_400_000);
/** `2026.12.03 (목)` */
export const fmtDay = (d: Date) => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} (${DAYS[d.getDay()]})`;
/** `12월 3일` */
export const fmtShort = (d: Date) => `${d.getMonth() + 1}월 ${d.getDate()}일`;

/** 범위 고르기 규칙: 처음 누르면 시작, 두 번째는 끝(앞이면 서로 바꿈), 세 번째는 다시 시작 */
export function nextRange(r: DateRange, d: Date): DateRange {
  if (!r.from || r.to) return { from: d, to: null };
  return dayKey(d) < dayKey(r.from) ? { from: d, to: r.from } : { from: r.from, to: d };
}

/**
 * 한 달 달력. 날짜 계산은 Date 로 직접 해요(라이브러리 없음).
 * from 만 있으면 하루 선택, from 과 to 가 있으면 사이가 띠로 이어지는 범위 선택이에요.
 * 이전·다음 달 단추로 넘기고, 날짜 칸에서는 방향키로 옮겨요(좌우 하루, 상하 일주일).
 */
export function Calendar({
  from,
  to = null,
  onPick,
  min,
  max,
  label = "달력",
}: {
  from: Date | null;
  to?: Date | null;
  onPick: (d: Date) => void;
  min?: Date;
  max?: Date;
  label?: string;
}) {
  const m = useMotion();
  const gridId = useId();
  const grid = useRef<HTMLDivElement>(null);
  const today = new Date();
  const [shown, setShown] = useState(() => {
    const s = from ?? today;
    return new Date(s.getFullYear(), s.getMonth(), 1);
  });
  const [dir, setDir] = useState(1);
  const go = (n: number) => {
    setDir(n);
    setShown((s) => new Date(s.getFullYear(), s.getMonth() + n, 1));
  };
  const y = shown.getFullYear();
  const mo = shown.getMonth();
  const lead = shown.getDay();
  const count = new Date(y, mo + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: 42 }, (_, i) => (i >= lead && i < lead + count ? new Date(y, mo, i - lead + 1) : null));
  const lo = from && to ? from : null;
  const off = (d: Date) => (min && dayKey(d) < dayKey(min)) || (max && dayKey(d) > dayKey(max));

  const key = (e: KeyboardEvent) => {
    const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" ? -7 : e.key === "ArrowDown" ? 7 : 0;
    if (!step) return;
    const all = [...(grid.current?.querySelectorAll<HTMLButtonElement>("button[data-day]") ?? [])];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    all[Math.min(all.length - 1, Math.max(0, i + step))]?.focus();
  };

  return (
    <div className="h-cal" role="group" aria-label={label}>
      <div className="h-cal-head">
        <button type="button" aria-label="이전 달" className="h-cal-nav" onClick={() => go(-1)}>
          <ChevronLeft20Regular aria-hidden />
        </button>
        <div className="h-cal-title tabular" aria-live="polite">
          {y}년 {mo + 1}월
        </div>
        <button type="button" aria-label="다음 달" className="h-cal-nav" onClick={() => go(1)}>
          <ChevronRight20Regular aria-hidden />
        </button>
      </div>
      <div className="h-cal-week" aria-hidden>
        {DAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="h-cal-body">
        <AnimatePresence initial={false} mode="popLayout" custom={dir}>
          <motion.div
            key={`${y}-${mo}`}
            ref={grid}
            id={gridId}
            className="h-cal-grid"
            onKeyDown={key}
            custom={dir}
            variants={slide}
            initial={m.off ? false : "in"}
            animate="shown"
            exit="out"
            transition={m.off ? { duration: 0 } : { duration: m.d2, ease: m.ease }}
          >
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const isFrom = sameDay(d, from);
              const isTo = sameDay(d, to);
              const mid = !!lo && !!to && dayKey(d) > dayKey(lo) && dayKey(d) < dayKey(to);
              const pos = isFrom && isTo ? "only" : isFrom ? (to ? "start" : "only") : isTo ? "end" : mid ? "mid" : undefined;
              return (
                <button
                  key={i}
                  type="button"
                  data-day
                  data-pos={pos}
                  data-today={sameDay(d, today) ? "true" : undefined}
                  data-sun={d.getDay() === 0 ? "true" : undefined}
                  disabled={!!off(d)}
                  aria-pressed={isFrom || isTo || mid}
                  aria-label={`${y}년 ${mo + 1}월 ${d.getDate()}일 ${DAYS[d.getDay()]}요일`}
                  className="h-cal-day hit-44 relative"
                  onClick={() => onPick(d)}
                >
                  <span className="h-cal-num tabular">{d.getDate()}</span>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * 날짜 하나를 고르는 입력칸. 누르면 달력이 포털로 뜨고, 날짜를 고르면 닫혀요.
 * 달력을 여는 칸이라 aria-haspopup="dialog" 예요. Esc 로 닫아요.
 */
export function DatePicker({ value, onChange, label, placeholder = "날짜 선택", min }: { value: Date | null; onChange: (d: Date) => void; label: string; placeholder?: string; min?: Date }) {
  const uid = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${uid}-cal`}
        className="h-select hit-44 relative"
        data-variant="field"
        data-open={open ? "true" : "false"}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            setOpen(false);
          }
        }}
      >
        <span className="h-select-cap">{label}</span>
        <span className="h-select-value tabular" data-empty={value ? undefined : "true"}>
          <span className="truncate">{value ? fmtDay(value) : placeholder}</span>
        </span>
        <CalendarLtr20Regular className="h-select-chev" aria-hidden />
      </button>
      <FloatPanel anchor={btn} open={open} onClose={close} role="dialog" id={`${uid}-cal`} label={`${label} 달력`} wide={false} minWidth={296} maxHeight={360} className="h-pop-cal">
        <Calendar
          from={value}
          min={min}
          label={`${label} 달력`}
          onPick={(d) => {
            onChange(d);
            setOpen(false);
            btn.current?.focus();
          }}
        />
      </FloatPanel>
    </>
  );
}
