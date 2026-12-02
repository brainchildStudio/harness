import { Gauge20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

const SCORE = 912;
/** 등급 다섯 계단. 막대 높이는 계단 순서를 따라 올라가요. */
const STEPS = [
  { name: "관리", min: 0 },
  { name: "보통", min: 600 },
  { name: "양호", min: 700 },
  { name: "우수", min: 800 },
  { name: "최우수", min: 900 },
];
const NOW = STEPS.reduce((n, s, i) => (SCORE >= s.min ? i : n), 0);

/** 점수에 영향을 준 요인. 값은 가짜예요. */
const FACTORS = [
  { label: "상환 이력", value: 0.98 },
  { label: "카드 이용률", value: 0.12 },
  { label: "새 대출 조회", value: 0.04 },
];

/** 자산 · 1x1. 점수가 어느 등급 계단에 서 있는지 보여 줘요. 계단을 누르면 요인으로 바뀌어요. */
export function CreditScoreWidget({ index }: { index?: number }) {
  const [view, setView] = useState<"steps" | "factors">("steps");

  return (
    <Widget size="small" index={index} label="신용점수">
      <WidgetHeader icon={<Gauge20Filled />} tint="series-4" title="신용점수" subtitle="12월 1일 갱신" />

      <div className="mt-2 flex items-baseline justify-between gap-1">
        <AnimatedNumber value={SCORE} className="num-md text-heading" />
        <span className="text-xs font-semibold text-status-positive tabular">+14점</span>
      </div>

      <button
        type="button"
        onClick={() => setView((v) => (v === "steps" ? "factors" : "steps"))}
        aria-label={view === "steps" ? "점수에 영향을 준 요인 보기" : "등급 계단 보기"}
        className="mt-auto flex min-h-11 w-full cursor-pointer flex-col justify-end text-left"
      >
        <AnimatePresence mode="wait" initial={false}>
          {view === "steps" ? (
            <motion.div key="steps" className="w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <div className="flex h-12 items-end gap-1">
                {STEPS.map((s, i) => (
                  <motion.span
                    key={s.name}
                    className={cn("flex-1 origin-bottom rounded-t-md", i === NOW ? "bg-accent" : i < NOW ? "bg-line-strong" : "bg-line")}
                    style={{ height: `${28 + i * 18}%` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.3 + i * 0.07, type: "spring", stiffness: 300, damping: 22 }}
                  />
                ))}
              </div>
              <div className="mt-1 text-xs font-semibold text-accent-text">{STEPS[NOW].name} · 눌러서 요인</div>
            </motion.div>
          ) : (
            <motion.div key="factors" className="flex w-full flex-col gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              {FACTORS.map((f) => (
                <div key={f.label} className="flex items-center gap-2 text-xs">
                  <span className="w-16 shrink-0 truncate text-secondary">{f.label}</span>
                  <span className="h-1 min-w-0 flex-1 rounded-full bg-line" aria-hidden>
                    <motion.span className="block h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${f.value * 100}%` }} transition={{ type: "spring", stiffness: 180, damping: 24 }} />
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </Widget>
  );
}
