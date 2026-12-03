import { Add16Filled, Subtract16Filled, Vault20Filled } from "@fluentui/react-icons";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { krwShort } from "@/format";

const AGE = 38;
const RETIRE = 65;
const RATE = 0.04 / 12;
const STEP = 50_000;
const MONTHS = (RETIRE - AGE) * 12;

/** 월 납입을 연 4% 로 굴린 은퇴 시점의 금액(원). 가짜 계산이에요. */
const future = (monthly: number) => monthly * ((Math.pow(1 + RATE, MONTHS) - 1) / RATE);

const btn = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-accent-soft text-accent-text disabled:cursor-default disabled:opacity-40";

/** 목표 · 1x1. 월 납입을 바꾸면 은퇴 나이에 쌓일 금액이 굴러가요. */
export function PensionGrowthWidget({ index }: { index?: number }) {
  const [monthly, setMonthly] = useState(400_000);

  return (
    <Widget size="small" index={index} label="연금 쌓기">
      <WidgetHeader icon={<Vault20Filled />} tint="series-6" title="연금 쌓기" subtitle={`${RETIRE}세에 받아요`} />

      <div className="mt-2 flex items-baseline gap-px whitespace-nowrap">
        <AnimatedNumber value={future(monthly) / 100_000_000} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} className="num-md text-heading" />
        <span className="text-sm font-semibold text-secondary">억</span>
      </div>

      <div className="mt-auto flex items-center justify-between gap-1">
        <button type="button" aria-label={`월 납입 ${krwShort(STEP)}원 줄이기`} disabled={monthly <= STEP} onClick={() => setMonthly((m) => m - STEP)} className={btn}>
          <Subtract16Filled />
        </button>
        <span className="flex flex-col items-center leading-tight whitespace-nowrap">
          <span className="text-xs text-tertiary">월 납입</span>
          <span className="text-sm font-semibold text-heading">
            <AnimatedNumber value={monthly / 10_000} format={{ maximumFractionDigits: 0 }} suffix="만원" />
          </span>
        </span>
        <button type="button" aria-label={`월 납입 ${krwShort(STEP)}원 늘리기`} disabled={monthly >= 1_000_000} onClick={() => setMonthly((m) => m + STEP)} className={btn}>
          <Add16Filled />
        </button>
      </div>
    </Widget>
  );
}
