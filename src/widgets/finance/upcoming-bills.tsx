import { useRef, useState } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { Button } from "@/ui/Button";
import { cn } from "@/ui/cn";
import { krw } from "@/format";
import { CalendarClock20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { AnimatePresence, motion } from "motion/react";

// 아래 납부 목록은 모두 지어낸 값이에요.

/** 납부 한 건 */
type Bill = { id: string; amount: number; name: string; inMs: number };
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** 지금부터 납부일까지 남은 시간. 가짜 값이에요. */
const BILLS: Bill[] = [
  { id: "rent", name: "월세", amount: 650_000, inMs: 3 * DAY + 5 * HOUR },
  { id: "phone", name: "휴대폰", amount: 58_900, inMs: 7 * DAY + 2 * HOUR },
  { id: "power", name: "전기요금", amount: 41_300, inMs: 12 * DAY + 9 * HOUR },
  { id: "net", name: "인터넷", amount: 33_000, inMs: 18 * DAY + 1 * HOUR },
  { id: "ins", name: "보험료", amount: 112_000, inMs: 26 * DAY + 6 * HOUR },
];
const SPAN = 30 * DAY;

/** 시간 조각 하나. 굴러가는 두 자리 숫자예요. */
function Unit({ v, unit, pad = true }: { v: number; unit: string; pad?: boolean }) {
  return (
    <span className="flex items-baseline gap-px">
      <AnimatedNumber value={v} format={{ minimumIntegerDigits: pad ? 2 : 1 }} className="num-sm text-heading" willChange />
      <span className="text-xs text-tertiary">{unit}</span>
    </span>
  );
}

/** 지출 · 2x1. 가장 가까운 납부일까지 시간이 초 단위로 줄어들고, 아래 타임라인의 점을 누르면 그 납부로 바뀌어요. */
export function UpcomingBillsWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [paid, setPaid] = useState<Set<string>>(new Set());
  const [elapsed, setElapsed] = useState(0);
  const open = BILLS.filter((b) => !paid.has(b.id));
  const [pick, setPick] = useState(BILLS[0].id);
  const cur = open.find((b) => b.id === pick) ?? open[0];

  useTicker(() => setElapsed((e) => e + 1000), 1000, { ref });

  const left = cur ? Math.max(cur.inMs - elapsed, 0) : 0;
  const days = Math.floor(left / DAY);
  const hh = Math.floor((left % DAY) / HOUR);
  const mm = Math.floor((left % HOUR) / 60_000);
  const ss = Math.floor((left % 60_000) / 1000);

  const pay = () => {
    if (cur === undefined) return;
    const next = open.find((b) => b.id !== cur.id);
    setPaid((s) => new Set(s).add(cur.id));
    if (next) setPick(next.id);
  };

  return (
    <Widget size="medium" index={index} label="납부 예정">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader icon={<CalendarClock20Filled />} tint="var(--series-3)" title="납부 예정" subtitle={open.length ? `${open.length}건 남았어요` : "모두 냈어요"} />

        <div className="mt-2 flex h-11 items-center gap-3">
          <AnimatePresence mode="wait" initial={false}>
            {cur ? (
              <motion.div key={cur.id} {...presets.presence} className="flex min-w-0 flex-1 items-center gap-3">
                <div className="min-w-0 flex-1 shrink-0">
                  <div className="truncate text-sm font-semibold text-heading">{cur.name}</div>
                  <div className="text-xs whitespace-nowrap text-secondary tabular">{krw(cur.amount)}</div>
                </div>
                <div className="flex gap-1" aria-label={`납부까지 ${days}일 ${hh}시간 ${mm}분 ${ss}초`}>
                  <Unit v={days} unit="일" pad={false} />
                  <Unit v={hh} unit="시" />
                  <Unit v={mm} unit="분" />
                  <Unit v={ss} unit="초" />
                </div>
              </motion.div>
            ) : (
              <motion.div key="done" {...presets.presence} className="flex-1 text-sm text-secondary">
                이번 달 납부를 모두 마쳤어요
              </motion.div>
            )}
          </AnimatePresence>
          <Button variant="weak" onClick={pay} disabled={!cur}>
            납부
          </Button>
        </div>

        {/* 30일 타임라인. 점 위치가 남은 날이고, 지난 시간만큼 점이 왼쪽으로 가까워져요. */}
        <div className="relative mt-auto h-11">
          <div className="absolute inset-x-0 top-5 h-0.5 rounded-full bg-line" aria-hidden />
          <div className="absolute top-5 left-0 h-0.5 rounded-full bg-accent" style={{ width: `${Math.min((elapsed / SPAN) * 100, 100)}%` }} aria-hidden />
          <motion.div className="absolute top-4 size-2 rounded-full bg-accent" style={{ left: `${Math.min((elapsed / SPAN) * 100, 100)}%` }} aria-hidden animate={m.off ? undefined : { scale: [1, 1.6, 1] }} transition={{ duration: m.d3 * 4, repeat: Infinity }} />
          {BILLS.map((b, i) => {
            const x = Math.max(b.inMs / SPAN, 0) * 100;
            const done = paid.has(b.id);
            const on = cur?.id === b.id;
            return (
              <motion.button
                key={b.id}
                type="button"
                aria-label={`${b.name} ${krw(b.amount)}`}
                aria-pressed={on}
                disabled={done}
                onClick={() => setPick(b.id)}
                {...presets.enter(i)}
                className="hit-44 absolute top-3 grid size-4 -translate-x-1/2 cursor-pointer place-items-center"
                style={{ left: `${x}%` }}
              >
                <span className={cn("block rounded-full ring-2 ring-widget-surface transition-all duration-mid", on ? "size-4 bg-series-3" : done ? "size-2 bg-status-positive" : "size-2 bg-line-strong")} />
              </motion.button>
            );
          })}
        </div>
        <span className="sr-only">남은 시간은 매초 줄어요</span>
      </div>
    </Widget>
  );
}
