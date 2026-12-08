import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { PCT0 } from "@/format";
import { cn } from "@/ui/cn";
import { ReceiptMoney20Filled } from "@fluentui/react-icons";

type Item = { name: string; limit: number; start: number; ring: string };

/** 공제 항목마다 한도(만원)와 처음 채운 금액(만원). 한도를 채우면 환급이 16.5% 만큼 늘어요. 가짜 값이에요. */
const ITEMS: Item[] = [
  { name: "신용카드", limit: 300, start: 210, ring: "stroke-series-1" },
  { name: "연금저축", limit: 600, start: 360, ring: "stroke-series-2" },
  { name: "의료비", limit: 200, start: 40, ring: "stroke-series-3" },
  { name: "기부금", limit: 100, start: 0, ring: "stroke-series-4" },
];
const BASE = 12;
const RATE = 0.165;
const R = 34;
const SLIPS = [5, 8, 12, 15, 20, 30];

/**
 * 목표 · 2x1. 영수증이 몇 초마다 한 장씩 도착해 항목 고리를 채우고, 예상 환급액이 굴러 올라가요.
 * 고리를 누르면 그 항목이 한도까지 채워져요. 모두 차면 처음부터 다시 시작해요.
 */
export function TaxRefundWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [got, setGot] = useState(ITEMS.map((i) => i.start));
  const [slip, setSlip] = useState({ n: 0, name: "의료비", amount: 12 });

  useTicker(
    () => {
      const open = ITEMS.flatMap((it, k) => (got[k] < it.limit ? [k] : []));
      if (!open.length) {
        setGot(ITEMS.map((i) => i.start));
        return;
      }
      const i = open[Math.floor(Math.random() * open.length)];
      const amount = Math.min(ITEMS[i].limit - got[i], SLIPS[Math.floor(Math.random() * SLIPS.length)]);
      setGot((c) => c.map((v, k) => (k === i ? v + amount : v)));
      setSlip((s) => ({ n: s.n + 1, name: ITEMS[i].name, amount }));
    },
    2200,
    { ref },
  );

  const refund = BASE + got.reduce((t, v) => t + v, 0) * RATE;

  return (
    <Widget size="medium" index={props.index} label="연말정산">
      <WidgetHeader icon={<ReceiptMoney20Filled />} tint="series-1" title="연말정산" subtitle="영수증이 들어오는 중" />

      <div ref={ref} className="mt-2 flex min-h-0 flex-1 items-center gap-4">
        <div className="flex w-[34%] min-w-0 flex-col whitespace-nowrap">
          <div className="text-xs text-tertiary">예상 환급액</div>
          <span className="flex items-baseline gap-px">
            <AnimatedNumber value={refund} format={{ maximumFractionDigits: 0 }} suffix="만" className="text-lg font-semibold text-heading" />
            <span className="text-xs font-semibold text-secondary">원</span>
          </span>
          <div className="mt-2 h-4 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={slip.n} {...presets.presence} className="truncate text-xs font-semibold text-status-positive tabular">
                {slip.name} +{slip.amount}만
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <ul className="m-0 grid min-w-0 flex-1 list-none grid-cols-4 gap-1 p-0">
          {ITEMS.map((it, i) => {
            const ratio = got[i] / it.limit;
            return (
              <li key={it.name}>
                <motion.button type="button" aria-label={`${it.name} 한도까지 채우기, 지금 ${Math.round(ratio * 100)}%`} onClick={() => setGot((c) => c.map((v, k) => (k === i ? it.limit : v)))} {...presets.press} className="flex w-full cursor-pointer flex-col items-center gap-1">
                  <span className="relative block size-16">
                    <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
                      <circle cx="50" cy="50" r={R} fill="none" strokeWidth="11" className="stroke-line" />
                      <motion.circle cx="50" cy="50" r={R} fill="none" strokeWidth="11" strokeLinecap="round" className={ratio >= 1 ? "stroke-status-positive" : it.ring} initial={{ pathLength: 0 }} animate={{ pathLength: ratio }} transition={m.spring.settle} />
                    </svg>
                    <span className="absolute inset-0 grid place-items-center">
                      <AnimatedNumber value={ratio} format={PCT0} className={cn("text-xs font-semibold", ratio >= 1 ? "text-status-positive" : "text-heading")} />
                    </span>
                  </span>
                  <span className="max-w-full truncate text-xs text-secondary">{it.name}</span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>
    </Widget>
  );
}
