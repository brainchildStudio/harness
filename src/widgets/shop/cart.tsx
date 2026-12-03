import { Add20Filled, Cart20Filled, Checkmark20Filled, Subtract20Filled, VehicleTruckProfile20Filled } from "@fluentui/react-icons";
import { motion, AnimatePresence } from "motion/react";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useTicker } from "@/motion/live";
import { AnimatedNumber, } from "@/motion/animated-number";
import { usePresets } from "@/motion/presets";
import { krw } from "@/format";
import { cn } from "@/ui/cn";
import { useState, useRef } from "react";

type Line = { id: string; name: string; note: string; price: number; qty: number; tint: string };

/** 가상 상품 셋. */
const START: Line[] = [
  { id: "granola", name: "귀리 꿀 그래놀라", note: "500g", price: 6_900, qty: 1, tint: "var(--series-3)" },
  { id: "soap", name: "올리브 핸드워시", note: "300ml 2입", price: 12_500, qty: 1, tint: "var(--series-2)" },
  { id: "towel", name: "린넨 키친타월", note: "6롤", price: 4_800, qty: 1, tint: "var(--series-5)" },
];
const FREE_AT = 30_000;
const FEE = 3_000;
const SALE_SECONDS = 15 * 60;

const two = (n: number) => (n < 10 ? `0${n}` : `${n}`);
const mmss = (s: number) => `${two(Math.trunc(s / 60))}:${two(s % 60)}`;

/** 장바구니 · 2x2. 수량을 바꾸면 합계가 굴러가고, 무료 배송 막대가 차올라요. 넘으면 배송비 줄이 사라지고 달성 표시가 떠요. */
export function CartWidget(props: { index?: number }) {
  const { index } = props;
  const ref = useRef<HTMLDivElement>(null);
  const presets = usePresets();
  const [lines, setLines] = useState(START);
  const [left, setLeft] = useState(SALE_SECONDS - 412);
  useTicker(() => setLeft((s) => (s <= 1 ? SALE_SECONDS : s - 1)), 1000, { ref });

  const sub = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const free = sub >= FREE_AT;
  const fee = free ? 0 : FEE;
  const ratio = Math.min(1, sub / FREE_AT);
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const bump = (id: string, d: number) => setLines((cur) => cur.map((l) => (l.id === id ? { ...l, qty: Math.min(9, Math.max(1, l.qty + d)) } : l)));

  return (
    <Widget size="large" index={index} label="장바구니">
      <div ref={ref} className="flex h-full min-h-0 flex-col">
        <WidgetHeader
          icon={<Cart20Filled />}
          tint="series-2"
          title="장바구니"
          subtitle={`${count}개 담았어요`}
          extra={<span className="rounded-full bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-text tabular">특가 {mmss(left)}</span>}
        />

        <motion.ul className="mt-3 flex flex-col gap-2" variants={presets.reveal.parent} initial={presets.reveal.initial} animate={presets.reveal.animate}>
          {lines.map((l) => (
            <motion.li key={l.id} variants={presets.reveal.child} className="flex items-center gap-3 rounded-2xl ring-1 ring-line ring-inset p-2">
              <span className="grid size-11 shrink-0 rounded-xl place-items-center text-white dark:text-canvas" style={{ background: l.tint }} aria-hidden>
                <Cart20Filled />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-sm font-semibold text-heading">{l.name}</p>
                <div className="truncate text-xs text-tertiary tabular">
                  {l.note} · {krw(l.price)}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <motion.button type="button" aria-label={`${l.name} 수량 줄이기`} onClick={() => bump(l.id, -1)} className="grid size-11 cursor-pointer place-items-center rounded-full text-secondary ring-1 ring-line ring-inset" {...presets.press}>
                  <Subtract20Filled />
                </motion.button>
                <AnimatedNumber value={l.qty} className="w-5 text-center text-sm font-semibold text-heading" />
                <motion.button type="button" aria-label={`${l.name} 수량 늘리기`} onClick={() => bump(l.id, 1)} className="grid size-11 cursor-pointer place-items-center rounded-full bg-accent-soft text-accent-text" {...presets.press}>
                  <Add20Filled />
                </motion.button>
              </div>
            </motion.li>
          ))}
        </motion.ul>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <AnimatePresence mode="wait" initial={false}>
              {free ? (
                <motion.span key="done" className="flex items-center gap-1 font-semibold text-status-positive" {...presets.presence}>
                  <Checkmark20Filled className="size-4" /> 무료 배송 달성
                </motion.span>
              ) : (
                <motion.span key="left" className="text-secondary" {...presets.presence}>
                  무료 배송까지 <AnimatedNumber value={FREE_AT - sub} format={{ maximumFractionDigits: 0 }} className="font-semibold text-heading" />원
                </motion.span>
              )}
            </AnimatePresence>
            <span className="text-tertiary tabular">{krw(FREE_AT)}부터</span>
          </div>
          <div className="relative mt-2 h-3 rounded-full bg-line" role="img" aria-label={`무료 배송 기준의 ${Math.round(ratio * 100)}퍼센트`}>
            <motion.div className={cn("h-full rounded-full", free ? "bg-status-positive" : "bg-accent")} animate={{ width: `${ratio * 100}%` }} transition={{ type: "spring", stiffness: 150, damping: 22 }} />
            <motion.span className="absolute top-1/2 grid size-6 -translate-y-1/2 -translate-x-1/2 place-items-center rounded-full bg-widget-surface text-xs ring-1 ring-line-strong ring-inset" animate={{ left: `${Math.max(4, ratio * 100)}%` }} transition={{ type: "spring", stiffness: 150, damping: 18 }} aria-hidden>
              <VehicleTruckProfile20Filled className={cn("size-4", free ? "text-status-positive" : "text-accent-text")} />
            </motion.span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-3">
            <div className="text-xs leading-snug text-tertiary">
              <div>
                상품 <span className="tabular">{krw(sub)}</span>
              </div>
              <AnimatePresence initial={false}>
                {free ? null : (
                  <motion.div key="fee" {...presets.presence}>
                    배송비 <span className="tabular">{krw(fee)}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="text-right">
              <div className="text-xs text-tertiary">결제 예정</div>
              <div className="flex items-baseline justify-end gap-px">
                <AnimatedNumber value={sub + fee} format={{ maximumFractionDigits: 0 }} className="num-md text-heading" />
                <span className="text-sm font-semibold text-secondary">원</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Widget>
  );
}
