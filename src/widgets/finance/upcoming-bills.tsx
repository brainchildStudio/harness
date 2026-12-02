import { Receipt20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { krwShort } from "@/format";
import { cn } from "@/ui/kit/lib/utils";

/** 앞으로 3주의 납부 일정. 남은 날 순서예요. 가짜 값이에요. */
const BILLS = [
  { id: "phone", name: "휴대폰 요금", amount: 70_000, days: 2 },
  { id: "power", name: "전기·가스", amount: 110_000, days: 7 },
  { id: "card", name: "카드값", amount: 390_000, days: 13 },
  { id: "rent", name: "월세", amount: 1_650_000, days: 22 },
];

/** 납부 · 2x1. 가장 가까운 납부일을 D-day 로 크게 놓고, 뒤이은 일정은 오른쪽에 줄을 세워요. */
export function UpcomingBillsWidget({ index }: { index?: number }) {
  const [paid, setPaid] = useState<string[]>([]);
  const todo = BILLS.filter((b) => !paid.includes(b.id));
  const [next, ...later] = todo;
  const sum = todo.reduce((s, b) => s + b.amount, 0);

  return (
    <Widget size="medium" index={index} label="납부 예정">
      <WidgetHeader icon={<Receipt20Filled />} tint="series-3" title="납부 예정" subtitle={`앞으로 3주 · ${krwShort(sum)}원`} />

      <div className="mt-3 flex min-h-0 flex-1 gap-4">
        <div className="flex w-[45%] min-w-0 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {next ? (
              <motion.div
                key={next.id}
                className="flex min-h-0 flex-1 flex-col"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <AnimatedNumber value={next.days} prefix="D-" className="num-md text-heading" />
                <div className="mt-1 truncate text-sm text-secondary">{next.name}</div>
                <button
                  type="button"
                  onClick={() => setPaid((p) => [...p, next.id])}
                  className="mt-auto h-11 shrink-0 cursor-pointer rounded-[var(--button-radius)] bg-[var(--button-bg)] px-3 text-sm font-semibold whitespace-nowrap text-[var(--button-fg)] tabular"
                >
                  {krwShort(next.amount)}원 납부
                </button>
              </motion.div>
            ) : (
              <motion.div key="done" className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="text-lg font-bold text-heading">모두 납부</div>
                <div className="mt-1 text-sm text-secondary">3주 일정 끝</div>
                <button type="button" onClick={() => setPaid([])} className="mt-auto h-11 shrink-0 cursor-pointer rounded-[var(--button-radius)] bg-accent-soft px-3 text-sm font-semibold text-accent-text">
                  되돌리기
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ul className="m-0 flex min-w-0 flex-1 list-none flex-col justify-center gap-1 p-0">
          <AnimatePresence initial={false}>
            {later.map((b) => (
              <motion.li
                key={b.id}
                layout
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ type: "spring", stiffness: 340, damping: 30 }}
                className={cn("flex h-8 items-center gap-2 border-b border-line last:border-b-0")}
              >
                <span className="w-9 shrink-0 text-xs font-semibold text-accent-text tabular">D-{b.days}</span>
                <span className="min-w-0 flex-1 truncate text-xs text-heading">{b.name}</span>
                <span className="text-xs text-tertiary tabular">{krwShort(b.amount)}원</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </Widget>
  );
}
