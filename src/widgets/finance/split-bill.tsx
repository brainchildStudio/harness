import { Checkmark12Filled, People20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { krw } from "@/format";
import { Segment } from "@/ui/Segment";
import { cn } from "@/ui/kit/lib/utils";

/** 내가 먼저 낸 모임 비용(원)과 함께한 사람. 이름은 가짜예요. */
const TOTAL = 186_000;
const NAMES = ["나", "지수", "민호", "서연", "하준"];
const COUNTS = ["3명", "4명", "5명"] as const;
type Count = (typeof COUNTS)[number];

/**
 * 송금 · 2x1. 모임 비용을 사람 수로 나눠요. 받은 사람을 하나씩 누르면 받은 돈이 굴러 올라가고 막대가 차올라요.
 * 사람 수를 바꾸면 한 명 몫이 다시 계산돼요.
 */
export function SplitBillWidget({ index }: { index?: number }) {
  const [count, setCount] = useState<Count>("4명");
  const [paid, setPaid] = useState<string[]>([]);
  const n = Number.parseInt(count, 10);
  const people = NAMES.slice(0, n);
  const share = TOTAL / n;
  const others = people.slice(1);
  const got = share * others.filter((p) => paid.includes(p)).length;
  const need = share * others.length;
  const left = need - got;

  const toggle = (name: string) => setPaid((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));
  const resize = (c: Count) => {
    setCount(c);
    setPaid([]);
  };

  return (
    <Widget size="medium" index={index} label="나눠 내기">
      <WidgetHeader
        icon={<People20Filled />}
        tint="series-4"
        title="나눠 내기"
        subtitle={`저녁 모임 ${krw(TOTAL)}`}
        extra={<Segment label="사람 수" options={COUNTS} value={count} onChange={resize} />}
      />

      <div className="mt-2 flex min-h-0 flex-1 gap-3">
        <div className="flex w-[42%] min-w-0 flex-col whitespace-nowrap">
          <div className="text-xs text-tertiary">받은 돈</div>
          <span className="flex items-baseline gap-px">
            <AnimatedNumber value={got} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
            <span className="text-xs font-semibold text-secondary">원</span>
          </span>
          <div className="mt-1 text-xs text-tertiary tabular">한 명에 {krw(share)}</div>
          <div className="mt-auto">
            <div className="h-2 overflow-hidden rounded-full bg-line" role="img" aria-label={`받을 돈 ${krw(need)} 중 ${krw(got)}`}>
              <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(got / need) * 100}%` }} transition={{ type: "spring", stiffness: 180, damping: 24 }} />
            </div>
            <div className={cn("mt-1 text-xs font-semibold tabular", left === 0 ? "text-status-positive" : "text-secondary")}>{left === 0 ? "정산 끝" : `${krw(left)} 남음`}</div>
          </div>
        </div>

        <ul className="m-0 grid min-w-0 flex-1 list-none grid-cols-2 content-start gap-x-2 p-0">
          {others.map((name) => {
            const on = paid.includes(name);
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(name)}
                  className={cn("flex h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left transition-colors duration-mid", on ? "bg-accent-soft text-accent-text" : "text-heading")}
                >
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-full text-xs", on ? "bg-accent text-accent-on" : "ring-1 ring-line-strong ring-inset")}>{on ? <Checkmark12Filled /> : null}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Widget>
  );
}
