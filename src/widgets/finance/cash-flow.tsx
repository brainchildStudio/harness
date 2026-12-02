import { DataBarVertical20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT0, krw } from "@/format";
import { cn } from "@/ui/kit/lib/utils";

/** 월별 들어온 돈과 나간 돈(원). 마지막 달은 오늘까지의 합계예요. 가짜 값이에요. */
const MONTHS = [
  { m: "8월", label: "8월", inflow: 3_240_000, outflow: 2_710_000 },
  { m: "9월", label: "9월", inflow: 3_590_000, outflow: 2_810_000 },
  { m: "10월", label: "10월", inflow: 3_240_000, outflow: 3_530_000 },
  { m: "11월", label: "11월", inflow: 3_240_000, outflow: 2_568_000 },
  { m: "12월", label: "12월 오늘까지", inflow: 1_620_000, outflow: 945_000 },
];
const SCALE = 3_600_000;

/**
 * 자산 · 2x1. 한 축을 가운데 두고 들어온 돈은 위로, 나간 돈은 아래로 세워요.
 * 달을 훑거나 누르면 그 달의 순입금과 저축률이 굴러가요. 나간 돈이 더 많았던 달은 점으로 알려요.
 */
export function CashFlowWidget({ index }: { index?: number }) {
  const [pinned, setPinned] = useState(MONTHS.length - 1);
  const [hover, setHover] = useState<number | null>(null);
  const sel = hover ?? pinned;
  const cur = MONTHS[sel];
  const net = cur.inflow - cur.outflow;
  const rate = Math.max(0, net / cur.inflow);

  return (
    <Widget size="medium" index={index} label="현금 흐름">
      <WidgetHeader icon={<DataBarVertical20Filled />} tint="series-2" title="현금 흐름" subtitle="입출금 통장 · 최근 5개월" />

      <div className="mt-2 flex min-h-0 flex-1 gap-3">
        <div className="flex w-[38%] min-w-0 flex-col whitespace-nowrap">
          <div className="text-xs text-tertiary">{cur.label} 순입금</div>
          <AnimatedNumber
            value={net}
            format={{ maximumFractionDigits: 0, signDisplay: "always" }}
            suffix="원"
            className={cn("text-lg font-semibold", net >= 0 ? "text-status-positive" : "text-status-negative")}
          />
          <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0 text-xs text-tertiary">
            <li className="flex items-center gap-2">
              <span className="size-2 shrink-0 rounded-full bg-series-2" />
              입금
              <AnimatedNumber value={cur.inflow / 10_000} format={{ maximumFractionDigits: 0 }} suffix="만" className="ml-auto font-semibold text-secondary" />
            </li>
            <li className="flex items-center gap-2">
              <span className="size-2 shrink-0 rounded-full bg-series-3" />
              출금
              <AnimatedNumber value={cur.outflow / 10_000} format={{ maximumFractionDigits: 0 }} suffix="만" className="ml-auto font-semibold text-secondary" />
            </li>
          </ul>
          <div className="mt-auto text-xs text-tertiary">
            소득의 <AnimatedNumber value={rate} format={PCT0} className="font-semibold text-secondary" /> 저축
          </div>
        </div>

        <div className="flex min-w-0 flex-1 justify-between" onMouseLeave={() => setHover(null)}>
          {MONTHS.map((x, i) => {
            const on = i === sel;
            return (
              <button
                key={x.m}
                type="button"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onClick={() => setPinned(i)}
                aria-pressed={i === pinned}
                aria-label={`${x.label}: 입금 ${krw(x.inflow)}, 출금 ${krw(x.outflow)}`}
                className={cn("relative flex h-full w-11 cursor-pointer flex-col items-center rounded-lg outline-none transition-colors duration-mid", on && "bg-accent-soft")}
              >
                <span className="flex min-h-0 w-full flex-1 items-end justify-center pt-1">
                  <motion.span
                    className="w-3 rounded-t-md bg-series-2"
                    initial={{ height: 0 }}
                    animate={{ height: `${(x.inflow / SCALE) * 100}%`, opacity: on ? 1 : 0.45 }}
                    transition={{ height: { type: "spring", stiffness: 160, damping: 20, delay: 0.3 + i * 0.05 }, opacity: { duration: 0.2 } }}
                  />
                </span>
                <span className="h-px w-full shrink-0 bg-line-strong" />
                <span className="flex min-h-0 w-full flex-1 items-start justify-center pb-1">
                  <motion.span
                    className="w-3 rounded-b-md bg-series-3"
                    initial={{ height: 0 }}
                    animate={{ height: `${(x.outflow / SCALE) * 100}%`, opacity: on ? 1 : 0.45 }}
                    transition={{ height: { type: "spring", stiffness: 160, damping: 20, delay: 0.45 + i * 0.05 }, opacity: { duration: 0.2 } }}
                  />
                </span>
                <span className={cn("pb-1 text-xs leading-none", on ? "font-semibold text-accent-text" : "text-tertiary")}>{x.m}</span>
                {x.outflow > x.inflow ? <span className="absolute top-1 right-1 size-1 rounded-full bg-status-negative" aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </Widget>
  );
}
