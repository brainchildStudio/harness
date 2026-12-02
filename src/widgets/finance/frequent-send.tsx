import { Send20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

/** 최근 보낸 사람. 이름은 가짜예요. */
const PEOPLE = [
  { id: "jisu", name: "지수", color: "var(--series-1)" },
  { id: "minho", name: "민호", color: "var(--series-2)" },
  { id: "seoyeon", name: "서연", color: "var(--series-3)" },
  { id: "hajun", name: "하준", color: "var(--series-4)" },
];
const CHIPS = [10_000, 50_000, 100_000];
const chipLabel = (n: number) => `${n / 10_000}만`;

/**
 * 송금 · 1x1. 자주 보낸 사람을 누르면 금액 칩이 나와요.
 * 칩을 누를 때마다 금액이 더해지고, 같은 사람을 다시 누르면 접혀요.
 */
export function FrequentSendWidget({ index }: { index?: number }) {
  const [who, setWho] = useState<string | null>(null);
  const [amount, setAmount] = useState(0);
  const person = PEOPLE.find((p) => p.id === who);

  const pick = (id: string) => {
    setAmount(0);
    setWho((cur) => (cur === id ? null : id));
  };

  return (
    <Widget size="small" index={index} label="자주 보내는 사람">
      <WidgetHeader icon={<Send20Filled />} tint="series-1" title="자주 보내는 사람" subtitle="최근 한 달" />

      <div className="mt-3 flex justify-between" role="group" aria-label="받는 사람">
        {PEOPLE.map((p) => {
          const on = p.id === who;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              aria-label={`${p.name}에게 송금`}
              onClick={() => pick(p.id)}
              className={cn("hit-44 relative grid size-8 cursor-pointer place-items-center rounded-full text-xs font-semibold text-white transition-opacity duration-mid dark:text-canvas", on && "ring-2 ring-accent ring-offset-2 ring-offset-widget-surface", who && !on && "opacity-40")}
              style={{ background: p.color }}
            >
              {p.name.slice(0, 1)}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-1 whitespace-nowrap">
        {person ? (
          <>
            <span className="flex items-baseline gap-px">
              <AnimatedNumber value={amount} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">원</span>
            </span>
            <span className="min-w-0 truncate text-xs text-tertiary">{person.name}에게</span>
          </>
        ) : (
          <span className="text-xs text-tertiary">받을 사람을 눌러요</span>
        )}
      </div>

      <div className="mt-auto h-11">
        <AnimatePresence initial={false}>
          {person ? (
            <motion.div key="chips" className="flex gap-1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ type: "spring", stiffness: 380, damping: 30 }}>
              {CHIPS.map((c) => (
                <button key={c} type="button" onClick={() => setAmount((a) => a + c)} className="h-11 min-w-0 flex-1 cursor-pointer rounded-[var(--button-radius)] bg-accent-soft text-xs font-semibold text-accent-text tabular">
                  +{chipLabel(c)}
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </Widget>
  );
}
