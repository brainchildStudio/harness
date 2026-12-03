import { useRef, useState } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { cn } from "@/ui/cn";
import { krw } from "@/format";
import { linePath } from "./_spark";
import { Wallet20Filled, Eye16Regular, EyeOff16Regular } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { AnimatePresence, motion } from "motion/react";

const EVENTS = [
  { label: "새벽 커피", amt: -4_800 },
  { label: "용돈 입금", amt: 50_000 },
  { label: "지하철", amt: -1_550 },
  { label: "점심 우동", amt: -9_000 },
  { label: "중고 판매", amt: 32_000 },
  { label: "편의점", amt: -6_300 },
];
const DAYS_LEFT = 12;

/** 자산 · 1x1. 잔액이 입출금이 생길 때마다 굴러가고, 바닥의 선이 한 칸씩 이어져요. 눌러서 가릴 수 있어요. */
export function AccountBalanceWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [bal, setBal] = useState(1_284_500);
  const [hist, setHist] = useState(() => [1_240_000, 1_262_000, 1_255_000, 1_270_000, 1_281_000, 1_284_500]);
  const [ev, setEv] = useState<{ n: number; label: string; amt: number } | null>(null);
  const n = useRef(0);

  useTicker(
    () => {
      const e = EVENTS[n.current % EVENTS.length];
      setBal((b) => {
        const next = b + e.amt;
        setHist((h) => [...h.slice(-11), next]);
        return next;
      });
      setEv({ n: n.current++, ...e });
    },
    3200,
    { ref },
  );

  const perDay = Math.floor(bal / DAYS_LEFT / 100) * 100;
  const { d, last } = linePath(hist, 140, 36, 4);

  return (
    <Widget size="small" index={index} label="통장 잔액">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<Wallet20Filled />}
          tint="var(--accent-default)"
          title="생활비 통장"
          subtitle={`월급까지 ${DAYS_LEFT}일`}
          extra={
            <motion.button type="button" aria-label={hidden ? "잔액 보이기" : "잔액 가리기"} aria-pressed={hidden} onClick={() => setHidden((v) => !v)} {...presets.press} className="hit-44 relative grid size-7 cursor-pointer place-items-center rounded-full text-secondary">
              {hidden ? <EyeOff16Regular /> : <Eye16Regular />}
            </motion.button>
          }
        />
        <div className="mt-2 flex items-baseline gap-px">
          {hidden ? <span className="num-sm text-heading tabular">••••••</span> : <AnimatedNumber value={bal} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" willChange />}
          <span className="text-xs font-semibold text-secondary">원</span>
        </div>
        <div className="text-xs text-secondary tabular">하루 {hidden ? "••••" : krw(perDay)}</div>

        <svg viewBox="0 0 140 36" className="mt-2 w-full overflow-visible" aria-hidden>
          <motion.path d={d} fill="none" stroke="var(--accent-default)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...presets.draw(0)} />
          <circle cx={last[0]} cy={last[1]} r="3" fill="var(--accent-default)" className={m.off ? undefined : "animate-pulse"} />
        </svg>

        <div className="mt-auto h-5 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {ev ? (
              <motion.div key={ev.n} {...presets.presence} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-secondary">{ev.label}</span>
                <span className={cn("shrink-0 font-semibold tabular", ev.amt > 0 ? "text-trend-up-text" : "text-trend-down-text")}>{hidden ? "•••" : `${ev.amt > 0 ? "+" : "-"}${Math.abs(ev.amt).toLocaleString("ko-KR")}`}</span>
              </motion.div>
            ) : (
              <motion.div key="wait" {...presets.presence} className="text-xs text-tertiary">
                입출금을 기다려요
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Widget>
  );
}
