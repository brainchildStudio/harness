import { ShieldError20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

const AMOUNT = 389_000;
const MONTH_SPEND = 1_284_000;

type Status = "alert" | "mine" | "blocked";

const COPY: Record<Status, { sub: string; label: string; line: string }> = {
  alert: { sub: "해외 온라인몰 · 새벽 3:12", label: "승인 대기", line: "처음 보는 곳이에요" },
  mine: { sub: "내가 쓴 것으로 확인", label: "이번 달 카드 사용", line: "다음부터 알림을 줄여요" },
  blocked: { sub: "카드를 잠시 막았어요", label: "막은 결제", line: "새 카드는 앱에서 신청해요" },
};

/**
 * 카드 · 1x1. 낯선 결제 한 건을 알려요. 「내가 쓴 것」이나 「막기」를 고르면
 * 머리줄과 숫자가 바뀌고, 「다시 보기」로 처음 상태로 돌아가요.
 */
export function FraudAlertWidget({ index }: { index?: number }) {
  const [status, setStatus] = useState<Status>("alert");
  const [shown, setShown] = useState(0);
  useEffect(() => setShown(status === "mine" ? MONTH_SPEND + AMOUNT : AMOUNT), [status]);
  const copy = COPY[status];
  const danger = status === "alert";

  return (
    <Widget size="small" index={index} label="이상 거래" glowActive={danger} glow={{ blur: 24, duration: 6, colors: ["var(--status-negative)", "var(--status-warning)"] }}>
      <WidgetHeader icon={<ShieldError20Filled />} tint={danger ? "var(--status-negative)" : status === "mine" ? "var(--status-positive)" : "var(--series-4)"} title="이상 거래" subtitle={copy.sub} />

      <div className="mt-3 text-xs text-tertiary">{copy.label}</div>
      <div className="flex items-baseline gap-px">
        <AnimatedNumber value={shown} format={{ maximumFractionDigits: 0 }} className={cn("text-lg font-semibold", danger ? "text-status-negative" : "text-heading")} />
        <span className="text-xs font-semibold text-secondary">원</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {danger ? (
          <motion.div key="ask" className="mt-auto flex gap-2" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}>
            <button type="button" onClick={() => setStatus("mine")} className="h-11 min-w-0 flex-1 cursor-pointer rounded-[var(--button-radius)] bg-accent-soft px-1 text-xs font-semibold whitespace-nowrap text-accent-text">
              내가 쓴 것
            </button>
            <button type="button" onClick={() => setStatus("blocked")} className="h-11 min-w-0 flex-1 cursor-pointer rounded-[var(--button-radius)] bg-[var(--button-bg)] px-1 text-xs font-semibold whitespace-nowrap text-[var(--button-fg)]">
              막기
            </button>
          </motion.div>
        ) : (
          <motion.div key="done" className="mt-auto flex flex-col" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}>
            <span className="truncate text-xs text-secondary">{copy.line}</span>
            <button type="button" onClick={() => setStatus("alert")} className="h-11 cursor-pointer text-left text-xs font-semibold text-accent-text">
              다시 보기
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Widget>
  );
}
