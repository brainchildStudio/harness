import { useRef, useState } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { cn } from "@/ui/cn";
import { krw } from "@/format";
import { Wallet20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { AnimatePresence, motion } from "motion/react";

const CATS = {
  food: { label: "식비", color: "var(--series-1)" },
  move: { label: "교통", color: "var(--series-2)" },
  shop: { label: "쇼핑", color: "var(--series-4)" },
  fun: { label: "여가", color: "var(--series-3)" },
} as const;
type Cat = keyof typeof CATS;
const KEYS = Object.keys(CATS) as Cat[];
const LIMIT = 1_200_000;

type Pay = { id: number; cat: Cat; shop: string; amount: number; at: string };

/** 가짜 가게와 금액. 새 결제가 이 목록을 돌며 도착해요. */
const INCOMING: Omit<Pay, "id" | "at">[] = [
  { cat: "food", shop: "골목 국밥", amount: 9_500 },
  { cat: "move", shop: "한결 택시", amount: 14_200 },
  { cat: "shop", shop: "초록 마트", amount: 38_600 },
  { cat: "fun", shop: "달빛 영화관", amount: 28_000 },
  { cat: "food", shop: "새벽 커피", amount: 4_800 },
  { cat: "shop", shop: "온새미 서점", amount: 21_000 },
  { cat: "move", shop: "버스 충전", amount: 20_000 },
];

const START: Pay[] = [
  { id: -4, cat: "food", shop: "아침 김밥", amount: 4_500, at: "08:12" },
  { id: -3, cat: "move", shop: "지하철", amount: 1_550, at: "08:40" },
  { id: -2, cat: "shop", shop: "푸른 약국", amount: 12_300, at: "12:05" },
  { id: -1, cat: "food", shop: "점심 우동", amount: 9_000, at: "12:48" },
];
const BASE: Record<Cat, number> = { food: 276_000, move: 84_000, shop: 402_000, fun: 118_000 };

/** n 번째 결제가 도착한 시각. 13시 10분에서 7분씩 흘러요. */
function clock(n: number) {
  const total = 790 + n * 7;
  const two = (v: number) => (v < 10 ? "0" : "") + v;
  return two(Math.floor(total / 60) % 24) + ":" + two(total % 60);
}

const R = 52;
const CIRC = Math.PI * R * 2;

/**
 * 카드 · 2x2. 한도를 한 바퀴로 둔 고리와 방금 도착한 결제 목록이에요.
 * 몇 초마다 새 결제가 들어와 고리의 호가 자라고 합계가 굴러가요. 범례를 누르면 그 항목이 빠져요.
 */
export function SpendingWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [pays, setPays] = useState(START);
  const [sums, setSums] = useState(BASE);
  const [off, setOff] = useState<Set<Cat>>(new Set());
  const n = useRef(0);

  useTicker(
    () => {
      const next = INCOMING[n.current % INCOMING.length];
      const id = n.current++;
      setPays((cur) => [{ ...next, id, at: clock(id) }, ...cur].slice(0, 4));
      setSums((cur) => ({ ...cur, [next.cat]: cur[next.cat] + next.amount }));
    },
    2600,
    { ref },
  );

  const total = KEYS.reduce((s, k) => s + (off.has(k) ? 0 : sums[k]), 0);
  const scale = Math.max(LIMIT, total);
  let acc = 0;
  const arcs = KEYS.filter((k) => !off.has(k)).map((k) => {
    const len = (sums[k] / scale) * CIRC;
    const arc = { k, len, at: acc };
    acc += len;
    return arc;
  });
  const left = LIMIT - total;
  const toggle = (k: Cat) => {
    const next = new Set(off);
    if (!next.delete(k) && next.size < KEYS.length - 1) next.add(k);
    setOff(next);
  };

  return (
    <Widget size="large" index={index} label="카드 사용액" glow={{ blur: 28, duration: 8, colors: ["var(--series-1)", "var(--series-2)", "var(--series-3)"] }}>
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<Wallet20Filled />}
          tint="var(--accent-default)"
          title="체크카드"
          subtitle="끝자리 4821"
          extra={
            <span className="flex items-center gap-1 text-xs font-semibold text-status-positive">
              <span className="size-2 animate-pulse rounded-full bg-status-positive" aria-hidden />
              실시간
            </span>
          }
        />

        <div className="mt-2 flex items-center gap-4 pt-1">
          <svg viewBox="0 0 128 128" className="size-32 shrink-0 -rotate-90" role="img" aria-label={`한도 ${krw(LIMIT)} 중 ${krw(total)} 사용`}>
            <circle cx="64" cy="64" r={R} fill="none" stroke="var(--line-default)" strokeWidth="12" />
            {arcs.map((a) => (
              <motion.circle
                key={a.k}
                cx="64"
                cy="64"
                r={R}
                fill="none"
                stroke={CATS[a.k].color}
                strokeWidth="12"
                initial={m.off ? false : { strokeDasharray: `0 ${CIRC}`, strokeDashoffset: 0 }}
                animate={{ strokeDasharray: `${Math.max(a.len - 3, 0)} ${CIRC}`, strokeDashoffset: -a.at }}
                transition={m.spring.settle}
              />
            ))}
          </svg>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-tertiary">이번 달 쓴 돈</div>
            <div className="flex items-baseline gap-px">
              <AnimatedNumber value={total} format={{ maximumFractionDigits: 0 }} className="num-md text-heading" willChange />
              <span className="text-sm font-semibold text-secondary">원</span>
            </div>
            <div className={cn("mt-1 text-xs font-semibold tabular", left >= 0 ? "text-secondary" : "text-status-negative")}>
              {left >= 0 ? `한도까지 ${krw(left)} 남았어요` : `한도를 ${krw(-left)} 넘었어요`}
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap gap-x-1">
          {KEYS.map((k) => (
            <motion.button
              key={k}
              type="button"
              aria-pressed={!off.has(k)}
              onClick={() => toggle(k)}
              {...presets.press}
              className={cn("hit-44 relative flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-xs font-semibold ring-1 ring-line ring-inset", off.has(k) ? "text-tertiary line-through" : "text-heading")}
            >
              <span className="size-2 rounded-full" style={{ background: off.has(k) ? "var(--line-strong)" : CATS[k].color }} aria-hidden />
              {CATS[k].label}
            </motion.button>
          ))}
        </div>

        <ul className="m-0 mt-auto flex list-none flex-col p-0" aria-live="off">
          <AnimatePresence initial={false}>
            {pays.map((x, i) => (
              <motion.li
                key={x.id}
                layout
                initial={m.off ? false : { opacity: 0, y: -16 }}
                animate={{ opacity: 1 - i * 0.12, y: 0 }}
                exit={{ opacity: 0 }}
                transition={m.spring.enter}
                className="flex h-11 items-center gap-3 border-b border-line last:border-b-0"
              >
                <span className="size-2 shrink-0 rounded-full" style={{ background: CATS[x.cat].color }} aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-heading">{x.shop}</span>
                <span className="text-xs text-tertiary tabular">{i === 0 ? "방금" : x.at}</span>
                <span className="w-20 text-right text-sm font-semibold text-heading tabular">-{x.amount.toLocaleString("ko-KR")}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </Widget>
  );
}
