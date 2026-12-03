import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { krw, PCT0 } from "@/format";
import { cn } from "@/ui/cn";
import { Checkmark12Filled, People20Filled } from "@fluentui/react-icons";

/** 내가 먼저 낸 모임 비용(원)과 함께한 사람. 이름은 가짜예요. */
const TOTAL = 186_000;
const OTHERS = ["지수", "민호", "서연", "하준"];
const SHARE = TOTAL / (OTHERS.length + 1);
const R = 40;

/**
 * 송금 · 2x1. 모임 비용을 나눠 받아요. 몇 초마다 한 명씩 입금이 도착해서 고리가 차오르고,
 * 사람을 누르면 직접 받은 것으로 표시해요. 모두 받으면 다음 모임으로 넘어가요.
 */
export function SplitBillWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [paid, setPaid] = useState<string[]>(["지수"]);
  const [last, setLast] = useState<string | null>("지수");
  const got = SHARE * paid.length;
  const need = SHARE * OTHERS.length;
  const done = paid.length === OTHERS.length;

  useTicker(
    () => {
      if (done) {
        setPaid([]);
        setLast(null);
        return;
      }
      const wait = OTHERS.filter((o) => !paid.includes(o));
      const who = wait[Math.floor(Math.random() * wait.length)];
      setPaid((c) => [...c, who]);
      setLast(who);
    },
    2800,
    { ref },
  );

  const toggle = (name: string) => {
    setPaid((c) => (c.includes(name) ? c.filter((x) => x !== name) : [...c, name]));
    setLast(name);
  };

  return (
    <Widget size="medium" index={props.index} label="나눠 내기">
      <WidgetHeader icon={<People20Filled />} tint="series-4" title="나눠 내기" subtitle={`저녁 모임 ${krw(TOTAL)}`} extra={<span className="text-xs font-semibold text-status-positive">{done ? "정산 끝" : "입금 기다리는 중"}</span>} />

      <div ref={ref} className="mt-2 flex min-h-0 flex-1 items-stretch gap-4">
        <div className="relative size-[104px] shrink-0 self-center">
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={`받을 돈 ${krw(need)} 중 ${krw(got)}`}>
            <circle cx="50" cy="50" r={R} fill="none" strokeWidth="9" className="stroke-line" />
            <motion.circle cx="50" cy="50" r={R} fill="none" strokeWidth="9" strokeLinecap="round" className={done ? "stroke-status-positive" : "stroke-accent"} initial={{ pathLength: 0 }} animate={{ pathLength: got / need }} transition={m.spring.settle} />
          </svg>
          <div className="absolute inset-0 grid place-items-center leading-tight text-center">
            <div>
              <AnimatedNumber value={got / need} format={PCT0} className="text-lg font-semibold text-heading" />
              <div className="text-xs text-tertiary">받았어요</div>
            </div>
          </div>
        </div>

        <div className="flex flex-1 min-w-0 flex-col justify-center gap-2">
          <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
            <span className="flex items-baseline gap-px">
              <AnimatedNumber value={got} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">원</span>
            </span>
            <span className="text-xs text-tertiary tabular">한 명에 {krw(SHARE)}</span>
          </div>
          <ul className="m-0 grid list-none grid-cols-2 gap-x-2 p-0">
            {OTHERS.map((name) => {
              const on = paid.includes(name);
              return (
                <li key={name}>
                  <motion.button type="button" aria-pressed={on} onClick={() => toggle(name)} {...presets.press} className={cn("flex h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left transition-colors duration-mid", on ? "bg-accent-soft text-accent-text" : "text-heading")}>
                    <span className={cn("relative grid size-5 shrink-0 place-items-center rounded-full text-xs", on ? "bg-accent text-accent-on" : "ring-1 ring-line-strong ring-inset")}>
                      <AnimatePresence initial={false}>
                        {on ? (
                          <motion.span key="c" {...presets.presence} className="grid place-items-center">
                            <Checkmark12Filled />
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                      {last === name && on ? <motion.span key={paid.length} aria-hidden className="absolute inset-0 rounded-full border-2 border-accent" initial={{ opacity: 0.8, scale: 1 }} animate={{ opacity: 0, scale: 2 }} transition={{ duration: m.d3 * 2 }} /> : null}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span>
                  </motion.button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Widget>
  );
}
