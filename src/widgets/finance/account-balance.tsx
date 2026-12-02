import { Money20Filled, Eye20Filled, EyeOff20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { krw } from "@/format";

const BALANCE = 3_284_500;
/** 월급일까지 남은 날. 눈금 하나가 하루예요. */
const DAYS_LEFT = 28;
const DAYS = 30;

/** 자산 · 1x1. 잔액을 하루에 쓸 수 있는 돈으로 나누고, 남은 날을 눈금 줄로 보여 줘요. */
export function AccountBalanceWidget({ index }: { index?: number }) {
  const [hidden, setHidden] = useState(false);
  const perDay = Math.floor(BALANCE / DAYS_LEFT / 100) * 100;

  return (
    <Widget size="small" index={index} label="생활비 통장">
      <WidgetHeader
        icon={<Money20Filled />}
        tint="series-1"
        title="생활비 통장"
        subtitle="끝자리 1002"
        extra={
          <button
            type="button"
            aria-pressed={hidden}
            aria-label={hidden ? "잔액 보이기" : "잔액 가리기"}
            onClick={() => setHidden((h) => !h)}
            className="hit-44 relative -mr-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-base text-secondary"
          >
            {hidden ? <EyeOff20Filled /> : <Eye20Filled />}
          </button>
        }
      />

      <div className="mt-auto">
        <div className="text-xs text-tertiary">쓸 수 있는 돈</div>
        <div className="mt-1 flex items-baseline gap-1 whitespace-nowrap">
          {hidden ? (
            <span className="num-sm text-heading" aria-label="가려진 잔액">
              ••••••
            </span>
          ) : (
            <AnimatedNumber value={BALANCE} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" />
          )}
          <span className="text-sm font-semibold text-secondary">원</span>
        </div>
        <div className="mt-1 text-xs text-secondary tabular">{hidden ? "하루 ••••원" : `하루 ${krw(perDay)}`}</div>

        <div className="mt-3 flex h-4 gap-px" role="img" aria-label={`월급일까지 ${DAYS_LEFT}일 남음`}>
          {Array.from({ length: DAYS }, (_, i) => (
            <motion.span
              key={i}
              className="h-full flex-1 origin-bottom rounded-full"
              style={{ background: i < DAYS - DAYS_LEFT ? "var(--line-strong)" : "var(--accent-default)" }}
              initial={{ scaleY: 0.2, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ delay: 0.35 + i * 0.012, type: "spring", stiffness: 380, damping: 24 }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-xs text-tertiary">
          <span>오늘</span>
          <span>월급일 {DAYS_LEFT}일 뒤</span>
        </div>
      </div>
    </Widget>
  );
}
