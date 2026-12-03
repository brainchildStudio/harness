import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { jitter, useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { WidgetHeader, Widget } from "@/motion/widget";
import { AnimatedNumber } from "@/motion/animated-number";
import { krw } from "@/format";
import { cn } from "@/ui/cn";
import { Send20Filled } from "@fluentui/react-icons";

/** 최근 보낸 사람. 이름은 가짜예요. */
const PEOPLE = [
  { id: "jisu", name: "지수", color: "var(--series-1)" },
  { id: "minho", name: "민호", color: "var(--series-2)" },
  { id: "seoyeon", name: "서연", color: "var(--series-3)" },
  { id: "hajun", name: "하준", color: "var(--series-4)" },
];
const CHIPS = [10_000, 50_000, 100_000];
const INCOMING = [12_000, 20_000, 33_000, 45_000, 8_000];

type Move = { key: number; who: string; dir: "in" | "out"; amount: number };

/**
 * 송금 · 1x1. 아바타 줄 아래로 송금이 실시간으로 도착해요.
 * 사람을 누르면 금액 칩이 나오고, 칩을 누르면 바로 보내져요.
 */
export function FrequentSendWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [who, setWho] = useState<string | null>(null);
  const [sent, setSent] = useState<Record<string, number>>({ jisu: 180_000, minho: 90_000, seoyeon: 240_000, hajun: 60_000 });
  const [moves, setMoves] = useState<Move[]>([{ key: 0, who: "minho", dir: "in", amount: 20_000 }]);
  const [pulse, setPulse] = useState({ id: "minho", n: 0 });
  const n = useRef(1);

  const push = (id: string, dir: Move["dir"], amount: number) => {
    setMoves((cur) => [{ key: n.current++, who: id, dir, amount }, ...cur].slice(0, 2));
    setPulse((c) => ({ id, n: c.n + 1 }));
  };

  useTicker(
    () => {
      const id = PEOPLE[Math.floor(Math.random() * PEOPLE.length)].id;
      push(id, "in", Math.round(jitter(INCOMING[Math.floor(Math.random() * INCOMING.length)], 0.1) / 1000) * 1000);
    },
    2600,
    { ref },
  );

  const person = PEOPLE.find((x) => x.id === who);
  const send = (amount: number) => {
    if (!person) return;
    setSent((s) => ({ ...s, [person.id]: s[person.id] + amount }));
    push(person.id, "out", amount);
  };
  const name = (id: string) => PEOPLE.find((x) => x.id === id)?.name ?? "";

  return (
    <Widget size="small" index={props.index} label="자주 보내는 사람">
      <WidgetHeader icon={<Send20Filled />} tint="series-1" title="자주 보내는 사람" subtitle="실시간 송금" />

      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col">
        <div className="flex justify-between" role="group" aria-label="받는 사람">
          {PEOPLE.map((x) => {
            const on = x.id === who;
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={on}
                aria-label={`${x.name}에게 송금`}
                onClick={() => setWho((c) => (c === x.id ? null : x.id))}
                className={cn("hit-44 relative grid size-8 cursor-pointer place-items-center rounded-full text-xs font-semibold text-white dark:text-canvas", on && "ring-2 ring-accent ring-offset-2 ring-offset-widget-surface")}
                style={{ background: x.color }}
              >
                {pulse.id === x.id && pulse.n > 0 ? <motion.span key={pulse.n} aria-hidden className="absolute inset-0 rounded-full border-2" style={{ borderColor: x.color }} initial={{ opacity: 0.6, scale: 1 }} animate={{ opacity: 0, scale: 1.7 }} transition={{ duration: m.d3 * 2 }} /> : null}
                {x.name.slice(0, 1)}
              </button>
            );
          })}
        </div>

        <div className="mt-2 min-h-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {person ? (
              <motion.div key="send" className="flex h-full flex-col justify-between" {...presets.presence}>
                <div className="flex items-baseline justify-between gap-1 whitespace-nowrap">
                  <span className="text-xs text-tertiary">{person.name}에게 이번 달</span>
                  <span className="flex items-baseline gap-px">
                    <AnimatedNumber value={sent[person.id]} format={{ maximumFractionDigits: 0 }} className="text-sm font-semibold text-heading" />
                    <span className="text-xs text-secondary">원</span>
                  </span>
                </div>
                <div className="flex gap-1">
                  {CHIPS.map((c) => (
                    <motion.button key={c} type="button" aria-label={`${person.name}에게 ${krw(c)} 보내기`} onClick={() => send(c)} {...presets.press} className="h-11 min-w-0 flex-1 cursor-pointer rounded-[var(--button-radius)] bg-accent-soft text-xs font-semibold text-accent-text tabular">
                      {c / 10_000}만
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.ul key="feed" className="m-0 flex list-none flex-col gap-1 p-0" {...presets.presence} aria-live="polite">
                <AnimatePresence initial={false} mode="popLayout">
                  {moves.map((mv) => (
                    <motion.li key={mv.key} layout {...presets.enter(0)} exit={{ opacity: 0 }} className="flex items-center justify-between gap-1 whitespace-nowrap text-xs">
                      <span className="flex min-w-0 items-center gap-1 text-secondary">
                        <span className={cn("size-1 rounded-full", mv.dir === "in" ? "bg-trend-up" : "bg-trend-down")} aria-hidden />
                        <span className="truncate">{name(mv.who)} {mv.dir === "in" ? "받음" : "보냄"}</span>
                      </span>
                      <span className={cn("font-semibold tabular", mv.dir === "in" ? "text-trend-up-text" : "text-trend-down-text")}>
                        {mv.dir === "in" ? "+" : "-"}
                        {mv.amount.toLocaleString("ko-KR")}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Widget>
  );
}
