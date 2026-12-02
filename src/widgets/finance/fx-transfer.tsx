import { ArrowSwap16Regular, ArrowSwap20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AnimatedNumber, type AnimatedNumberProps } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT2 } from "@/format";
import { cn } from "@/ui/kit/lib/utils";
import { Segmented } from "@/ui/kit/ui/segmented";

type Cur = "KRW" | "USD";
const SIGN: Record<Cur, string> = { KRW: "₩", USD: "$" };

const AMOUNTS = { "50만": 500_000, "100만": 1_000_000, "500만": 5_000_000 } as const;
type AmountKey = keyof typeof AMOUNTS;
const FEE = 0.0042;
/** 견적 환율을 붙잡아 두는 초. 지나면 새 환율로 바뀌어요. */
const LOCK = 20;
const POINTS = 24;

/** 최근 24시간 달러당 원화 (가짜), 오래된 것부터 */
const SEED = Array.from({ length: POINTS }, (_, i) => +(1384.2 + Math.sin(i * 0.55) * 2.4 + i * 0.12).toFixed(2));

const SW = 84;
const SH = 22;
function spark(vals: number[]) {
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  return vals.map((v, i) => `${i ? "L" : "M"}${((i / (vals.length - 1)) * SW).toFixed(1)} ${(SH - ((v - lo) / (hi - lo || 1)) * SH).toFixed(1)}`).join(" ");
}

const R = 6;
const C = 2 * Math.PI * R;

/** 송금 · 2x1. 해외송금 견적이에요. 환율은 20초 동안 고정되고, 바꾸기를 누르면 보내는 통화가 뒤집혀요. */
export function FxTransferWidget({ index }: { index?: number }) {
  const delay = 0.3 + (index ?? 0) * 0.06;
  const [amountKey, setAmountKey] = useState<AmountKey>("100만");
  const [from, setFrom] = useState<Cur>("KRW");
  const [turns, setTurns] = useState(0);
  const [rates, setRates] = useState(SEED);
  const [left, setLeft] = useState(LOCK);

  useEffect(() => {
    const t = window.setInterval(() => setLeft((s) => (s <= 1 ? LOCK : s - 1)), 1000);
    return () => window.clearInterval(t);
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (left !== LOCK) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const step = (Math.random() - 0.45) * 1.8;
    setRates((rs) => [...rs.slice(1), +(rs[rs.length - 1] + step).toFixed(2)]);
  }, [left]);

  const to: Cur = from === "KRW" ? "USD" : "KRW";
  const rate = rates[rates.length - 1];
  const change = (rates[rates.length - 1] - rates[0]) / rates[0];
  const up = change >= 0;

  const krw = AMOUNTS[amountKey];
  const feeKrw = krw * FEE;
  const send = from === "KRW" ? krw : krw / rate;
  const receive = from === "KRW" ? (krw - feeKrw) / rate : krw - feeKrw;
  const fee = from === "KRW" ? feeKrw : feeKrw / rate;
  const d = spark(rates);

  const fmt = (c: Cur): AnimatedNumberProps["format"] => (c === "KRW" ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const unit = (c: Cur) => (c === "KRW" ? { suffix: "원" } : { prefix: "$" });

  const swap = () => {
    setFrom(to);
    setTurns((n) => n + 1);
  };

  return (
    <Widget size="medium" index={index} label="해외송금 견적">
      <WidgetHeader
        icon={<ArrowSwap20Filled />}
        tint="series-2"
        title="해외송금"
        subtitle="중간 환율, 숨은 수수료 없음"
        extra={<Segmented size="small" value={amountKey} onChange={(v) => setAmountKey(v as AmountKey)} options={Object.keys(AMOUNTS)} />}
      />

      <div className="mt-3 flex items-center gap-2">
        <Side label="보내는 금액" cur={from} value={send} format={fmt(from)} unit={unit(from)} delay={delay} />
        <motion.button
          type="button"
          onClick={swap}
          aria-label={`${to === "USD" ? "달러" : "원화"}로 보내기`}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-[16px] text-heading ring-1 ring-inset ring-line-strong"
          animate={{ rotate: turns * 180 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
        >
          <ArrowSwap16Regular />
        </motion.button>
        <Side label="받는 금액" cur={to} value={receive} format={fmt(to)} unit={unit(to)} delay={delay + 0.1} right />
      </div>

      <div className="mt-auto flex items-center gap-2">
        <span className="relative size-4 shrink-0" title="환율 고정 시간">
          <svg viewBox="0 0 16 16" className="size-full -rotate-90" aria-hidden>
            <circle cx="8" cy="8" r={R} fill="none" strokeWidth="2.5" stroke="var(--line-default)" />
            <motion.circle
              cx="8"
              cy="8"
              r={R}
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              stroke="var(--series-2)"
              strokeDasharray={C}
              initial={false}
              animate={{ strokeDashoffset: C * (1 - left / LOCK) }}
              transition={left === LOCK ? { duration: 0.3 } : { duration: 1, ease: "linear" }}
            />
          </svg>
        </span>
        <div className="whitespace-nowrap text-[12px] text-secondary tabular">
          1달러 ={" "}
          <AnimatedNumber value={rate} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} className="font-semibold text-heading" />
          원
        </div>
        <svg viewBox={`0 0 ${SW} ${SH}`} className="h-[22px] min-w-0 flex-1" preserveAspectRatio="none" aria-hidden>
          <motion.path
            d={d}
            initial={{ d, opacity: 0 }}
            animate={{ d, opacity: 1 }}
            transition={{ d: { duration: 0.5 }, opacity: { duration: 0.8, delay: delay + 0.3 } }}
            fill="none"
            stroke={up ? "var(--trend-up)" : "var(--trend-down)"}
            strokeWidth={1.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 text-[12px] font-semibold", up ? "bg-trend-up-soft text-trend-up-text" : "bg-trend-down-soft text-trend-down-text")}>
          <AnimatedNumber value={change} format={PCT2} />
        </span>
      </div>
      <div className="mt-1.5 flex justify-between whitespace-nowrap text-[12px] text-tertiary tabular">
        <span>
          수수료 <AnimatedNumber value={fee} format={fmt(from)} {...unit(from)} className="font-medium text-secondary" /> · 오늘 도착
        </span>
        <span>환율 고정 {left}초</span>
      </div>
    </Widget>
  );
}

function Side({
  label,
  cur,
  value,
  format,
  unit,
  delay,
  right,
}: {
  label: string;
  cur: Cur;
  value: number;
  format: AnimatedNumberProps["format"];
  unit: { suffix?: string; prefix?: string };
  delay: number;
  right?: boolean;
}) {
  return (
    <motion.div
      className={cn("min-w-0 flex-1 leading-none", right && "text-right")}
      initial={{ opacity: 0, x: right ? 10 : -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 26, delay }}
    >
      <div className="text-[12px] text-tertiary">{label}</div>
      <div className={cn("mt-1.5 flex items-center gap-1.5", right && "flex-row-reverse")}>
        <motion.span
          key={cur}
          className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-on"
          initial={{ scale: 0.4, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
        >
          {SIGN[cur]}
        </motion.span>
        <AnimatedNumber value={value} format={format} {...unit} className="truncate text-[length:calc(20px*var(--num-fit,1))] font-semibold tracking-tight text-heading" />
      </div>
    </motion.div>
  );
}
