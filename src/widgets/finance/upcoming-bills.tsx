import { Checkmark16Filled, Flash20Filled, Home20Filled, Phone20Filled, Receipt20Filled, VehicleCar20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentType, useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { Button } from "@/ui/Button";
import { krwShort } from "@/format";
import { cn } from "@/ui/kit/lib/utils";
import { Tooltip } from "@/ui/kit/ui/tooltip";

type Bill = {
  id: string;
  name: string;
  payee: string;
  day: number;
  date: string;
  weekday: string;
  amount: number;
  Glyph: ComponentType<{ className?: string }>;
  tint: string;
};

/** 오늘(12월 2일, 수)에서 각 납부일까지 남은 날. 띠는 22일을 담아요. */
const SPAN = 22;
const BILLS: Bill[] = [
  { id: "mobile", name: "휴대폰 요금", payee: "누리모바일", day: 2, date: "12/4", weekday: "금", amount: 65_000, Glyph: Phone20Filled, tint: "var(--series-1)" },
  { id: "power", name: "전기요금", payee: "한빛전력", day: 7, date: "12/9", weekday: "수", amount: 112_480, Glyph: Flash20Filled, tint: "var(--series-3)" },
  { id: "car", name: "자동차 할부", payee: "바다캐피탈", day: 13, date: "12/15", weekday: "화", amount: 389_000, Glyph: VehicleCar20Filled, tint: "var(--series-4)" },
  { id: "rent", name: "월세", payee: "단풍빌라", day: 22, date: "12/24", weekday: "목", amount: 1_650_000, Glyph: Home20Filled, tint: "var(--series-5)" },
];
/** 남은 날을 띠 위 위치로 바꿔요. 양 끝 글자 자리를 남겨 둬요. */
const X = (day: number) => 5 + (day / SPAN) * 89;
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** 소비 · 2x1. 3주치 납부 일정이 띠에 놓여요. 납부를 누르면 가장 가까운 것이 처리되고 합계가 내려가요. */
export function UpcomingBillsWidget({ index }: { index?: number }) {
  const [paid, setPaid] = useState<Set<string>>(new Set());
  const [justPaid, setJustPaid] = useState<string | null>(null);
  const delay = 0.3 + (index ?? 0) * 0.06;

  const next = BILLS.find((b) => !paid.has(b.id));
  const total = BILLS.reduce((s, b) => s + (paid.has(b.id) ? 0 : b.amount), 0);
  const due = next ? next.day : SPAN;

  const pay = () => {
    if (!next || justPaid) return;
    setJustPaid(next.id);
    setPaid((p) => new Set(p).add(next.id));
  };
  useEffect(() => {
    if (!justPaid) return;
    const t = window.setTimeout(() => setJustPaid(null), 1400);
    return () => window.clearTimeout(t);
  }, [justPaid]);
  const shownBill = justPaid ? BILLS.find((b) => b.id === justPaid) : next;

  return (
    <Widget size="medium" index={index} label="납부 예정">
      <WidgetHeader icon={<Receipt20Filled />} tint="series-3" title="납부 예정" subtitle="앞으로 3주 · 생활비 통장" />

      <div className="mt-2 flex items-center gap-3">
        <div className="flex min-w-0 flex-1 items-baseline gap-0.5 leading-none">
          <AnimatedNumber value={total} format={{ maximumFractionDigits: 0 }} trend={-1} className="num-sm text-heading" />
          <span className="text-[13px] font-semibold text-secondary">원</span>
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          {shownBill ? (
            <motion.div
              key={shownBill.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="flex shrink-0 items-center gap-2"
            >
              <div className="text-right leading-tight whitespace-nowrap">
                <div className="text-[12px] font-medium text-heading">{shownBill.name}</div>
                <div className="text-[12px] text-tertiary">{justPaid ? "방금 납부했어요" : `${shownBill.weekday}요일 · ${shownBill.day}일 뒤`}</div>
              </div>
              <motion.div
                key={justPaid ? "paid" : "pay"}
                initial={justPaid ? { scale: 0.8 } : false}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 520, damping: 14 }}
              >
                <Button variant={justPaid ? "weak" : "primary"} onClick={pay} aria-pressed={!!justPaid} disabled={!!justPaid} icon={justPaid ? <Checkmark16Filled /> : undefined}>
                  {justPaid ? "납부 완료" : `${krwShort(shownBill.amount)}원 납부`}
                </Button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="clear"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[12px] font-semibold text-accent-text"
            >
              <Checkmark16Filled /> 모두 납부했어요
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 띠: 위에 아이콘, 가운데 선, 아래에 날짜 */}
      <div className="relative mt-auto h-[60px]">
        <div className="absolute inset-x-0 top-[26px] h-1 rounded-full bg-line" />
        <motion.div
          className="absolute top-[26px] h-1 rounded-full bg-accent"
          style={{ left: `${X(0)}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${X(due) - X(0)}%` }}
          transition={{ type: "spring", stiffness: 70, damping: 18, delay }}
        />
        <div className="absolute top-[8px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${X(0)}%` }}>
          <span className="mb-0.5 text-[10px] leading-[12px] font-semibold text-accent-text">오늘</span>
          <span className="h-[12px] w-0.5 rounded-full bg-accent" />
        </div>

        {BILLS.map((b, i) => {
          const isPaid = paid.has(b.id);
          const isNext = next?.id === b.id;
          return (
            <Tooltip key={b.id} title={`${b.name} · ${b.payee} · ${won(b.amount)}`}>
              <motion.div
                className="absolute top-0 flex -translate-x-1/2 cursor-default flex-col items-center"
                style={{ left: `${X(b.day)}%` }}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 22, delay: delay + 0.3 + i * 0.12 }}
              >
                <motion.span
                  className={cn("relative grid size-[22px] place-items-center rounded-full text-[12px] text-white dark:text-canvas", isPaid && "bg-status-positive")}
                  style={isPaid ? undefined : { background: b.tint }}
                  animate={isPaid ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                  whileHover={{ scale: 1.15 }}
                  transition={{ type: "spring", stiffness: 500, damping: 14 }}
                >
                  {isNext ? (
                    <motion.span
                      className="absolute inset-0 rounded-full"
                      style={{ background: b.tint }}
                      animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                    />
                  ) : null}
                  <span className="relative grid place-items-center">{isPaid ? <Checkmark16Filled className="text-[12px]" /> : <b.Glyph className="text-[12px]" />}</span>
                </motion.span>
                <span className={cn("mt-0.5 size-2 rounded-full ring-2 ring-[var(--widget-surface)]", isPaid ? "bg-status-positive" : "bg-heading")} />
                <span className="mt-0.5 text-[11px] leading-tight font-medium whitespace-nowrap text-secondary tabular">{b.date}</span>
                <span className={cn("text-[11px] leading-tight whitespace-nowrap tabular transition-colors duration-300", isPaid ? "text-tertiary line-through" : "text-tertiary")}>{krwShort(b.amount)}</span>
              </motion.div>
            </Tooltip>
          );
        })}
      </div>
    </Widget>
  );
}
