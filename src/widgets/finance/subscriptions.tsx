import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useMotion } from "@/motion/tokens";
import { AnimatedNumber } from "@/motion/animated-number";
import { cn } from "@/ui/cn";
import { ArrowRepeatAll20Filled } from "@fluentui/react-icons";

/** 매달 나가는 구독. 결제일과 안 쓴 날수는 가짜 값이에요. */
const SUBS = [
  { id: "video", name: "영상 보기", amount: 17_000, day: 6, idle: 3, dot: "bg-series-1" },
  { id: "music", name: "음악 듣기", amount: 10_900, day: 15, idle: 64, dot: "bg-series-2" },
  { id: "cloud", name: "사진 보관", amount: 4_400, day: 24, idle: 128, dot: "bg-series-3" },
];
const STALE = 30;
const DAYS = 30;

/**
 * 소비 · 2x1. 달력 위를 하루씩 지나가는 선이 결제일을 만나면 그 구독 값이 합계에 쌓여요.
 * 구독을 끄면 결제일 점이 사라지고 합계가 줄어요. 안 쓴 지 오래된 것에는 표시가 붙어요.
 */
export function SubscriptionsWidget(props: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [day, setDay] = useState(8);
  const [on, setOn] = useState<string[]>(SUBS.map((s) => s.id));
  const [hit, setHit] = useState<string | null>(null);

  useTicker(
    () => {
      const next = day >= DAYS ? 1 : day + 1;
      setDay(next);
      setHit(SUBS.find((s) => s.day === next && on.includes(s.id))?.id ?? null);
    },
    900,
    { ref },
  );

  const active = SUBS.filter((s) => on.includes(s.id));
  const paid = active.filter((s) => s.day <= day).reduce((t, s) => t + s.amount, 0);
  const month = active.reduce((t, s) => t + s.amount, 0);
  const upcoming = active.find((s) => s.day > day);
  const toggle = (id: string) => setOn((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  return (
    <Widget size="medium" index={props.index} label="구독 정리">
      <WidgetHeader icon={<ArrowRepeatAll20Filled />} tint="series-3" title="구독 정리" subtitle={`이번 달 ${day}일`} />

      <div ref={ref} className="mt-2 flex min-h-0 flex-1 gap-4">
        <div className="flex w-[44%] min-w-0 flex-col justify-between whitespace-nowrap">
          <div>
            <div className="text-xs text-tertiary">지금까지 나간 돈</div>
            <span className="flex items-baseline gap-px">
              <AnimatedNumber value={paid} format={{ maximumFractionDigits: 0 }} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">원</span>
            </span>
            <div className="truncate text-xs text-tertiary tabular">{upcoming ? `${upcoming.name} ${upcoming.day - day}일 뒤` : "이번 달 결제 끝"}</div>
          </div>
          <div className="pb-2">
            <div className="relative h-1 rounded-full bg-line" aria-hidden>
              <motion.span className="absolute inset-y-0 left-0 rounded-full bg-accent" animate={{ width: `${(day / DAYS) * 100}%` }} transition={{ ease: "linear", duration: m.d3 * 2 }} />
              {SUBS.map((s) => (
                <AnimatePresence key={s.id}>
                  {on.includes(s.id) ? (
                    <motion.span key="d" {...presets.presence} className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-widget-surface", s.dot, hit === s.id && "scale-150")} style={{ left: `${(s.day / DAYS) * 100}%` }} />
                  ) : null}
                </AnimatePresence>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-xs text-tertiary tabular">
              <span>1일</span>
              <span>월 {month.toLocaleString("ko-KR")}원</span>
              <span>30일</span>
            </div>
          </div>
        </div>

        <ul aria-label="구독 목록" className="m-0 flex flex-1 min-w-0 list-none flex-col p-0">
          {SUBS.map((s) => {
            const live = on.includes(s.id);
            const stale = s.idle > STALE;
            return (
              <li key={s.id}>
                <motion.button type="button" role="switch" aria-checked={live} aria-label={`${s.name} 구독`} onClick={() => toggle(s.id)} {...presets.press} className="flex h-11 w-full cursor-pointer items-center gap-2 rounded-lg text-left">
                  <span className={cn("size-2 shrink-0 rounded-full transition-opacity duration-mid", s.dot, !live && "opacity-30")} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm font-medium transition-colors duration-mid", live ? "text-heading" : "text-tertiary line-through")}>{s.name}</span>
                    {stale && live ? <span className="block truncate text-xs text-status-warning">{s.idle}일째 안 썼어요</span> : null}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-secondary tabular">{s.amount.toLocaleString("ko-KR")}</span>
                  <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors duration-mid", live ? "bg-accent" : "bg-line-strong")} aria-hidden>
                    <motion.span className="absolute top-1 size-3 rounded-full bg-widget-surface" animate={{ left: live ? 20 : 4 }} transition={m.spring.settle} />
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>
    </Widget>
  );
}
