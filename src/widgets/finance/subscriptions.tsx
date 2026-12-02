import { ArrowRepeatAll20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { krwShort } from "@/format";
import { cn } from "@/ui/kit/lib/utils";

/** 매달 나가는 구독. 마지막으로 쓴 날로부터 한 달이 넘으면 안 쓴 것으로 표시해요. 가짜 값이에요. */
const SUBS = [
  { id: "video", name: "영상 보기", amount: 17_000, idle: 3 },
  { id: "music", name: "음악 듣기", amount: 10_900, idle: 64 },
  { id: "cloud", name: "사진 보관", amount: 4_400, idle: 128 },
];
const STALE = 30;

/**
 * 소비 · 2x1. 구독을 켜고 끌 수 있어요. 오래 안 쓴 구독에는 경고 표시가 붙고,
 * 끄면 매달 나가는 돈과 1년에 아끼는 돈이 굴러서 바뀌어요.
 */
export function SubscriptionsWidget({ index }: { index?: number }) {
  const [off, setOff] = useState<string[]>([]);
  const total = SUBS.filter((s) => !off.includes(s.id)).reduce((n, s) => n + s.amount, 0);
  const saved = SUBS.filter((s) => off.includes(s.id)).reduce((n, s) => n + s.amount, 0);
  const idle = SUBS.filter((s) => s.idle > STALE && !off.includes(s.id)).length;

  const toggle = (id: string) => setOff((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Widget size="medium" index={index} label="구독 정리">
      <WidgetHeader icon={<ArrowRepeatAll20Filled />} tint="series-1" title="구독 정리" subtitle={idle > 0 ? `안 쓴 구독 ${idle}개` : "정리할 구독 없음"} />

      <div className="mt-2 flex min-h-0 flex-1 gap-3">
        <div className="flex w-[38%] min-w-0 flex-col whitespace-nowrap">
          <div className="text-xs text-tertiary">매달 나가는 돈</div>
          <span className="flex items-baseline gap-px">
            <AnimatedNumber value={total} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
            <span className="text-xs font-semibold text-secondary">원</span>
          </span>
          <div className="mt-auto text-xs text-tertiary">
            끄면 1년에
            <div className={cn("flex items-baseline gap-px text-sm font-semibold", saved > 0 ? "text-status-positive" : "text-secondary")}>
              <AnimatedNumber value={saved * 12} format={{ maximumFractionDigits: 0 }} prefix={saved > 0 ? "+" : ""} />
              <span className="text-xs">원</span>
            </div>
          </div>
        </div>

        <ul className="m-0 flex min-w-0 flex-1 list-none flex-col p-0">
          {SUBS.map((s) => {
            const on = !off.includes(s.id);
            const stale = s.idle > STALE;
            return (
              <li key={s.id} className="border-b border-line last:border-b-0">
                <button type="button" role="switch" aria-checked={on} aria-label={`${s.name} 구독`} onClick={() => toggle(s.id)} className="flex h-11 w-full cursor-pointer items-center gap-2 text-left">
                  <span className={cn("min-w-0 flex-1 transition-opacity duration-mid", !on && "opacity-50")}>
                    <span className={cn("block truncate text-sm font-medium text-heading", !on && "line-through")}>{s.name}</span>
                    <span className={cn("block truncate text-xs tabular", stale && on ? "font-semibold text-status-warning" : "text-tertiary")}>
                      {s.idle <= 7 ? "이번 주 사용" : `${s.idle}일 안 씀`} · {krwShort(s.amount)}원
                    </span>
                  </span>
                  <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors duration-mid", on ? "bg-accent" : "bg-line-strong")}>
                    <motion.span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-accent-on" animate={{ x: on ? 16 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 32 }} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Widget>
  );
}
