import { AnimatePresence, motion } from "motion/react";
// 모션 도구
import { useRef, useState } from "react";
// 상태와 갱신
import { AnimatedNumber } from "@/motion/animated-number";
// 굴러가는 숫자
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { cn } from "@/ui/cn";
import { Book20Filled, Fire20Filled } from "@fluentui/react-icons";
// 위젯 틀
import { Widget, WidgetHeader } from "@/motion/widget";
// 값은 모두 지어낸 것이에요.

const KANA = [
  ["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"],
  ["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"],
] as const;
const TIME = 60;
type Result = "right" | "wrong" | null;

/** 정답 하나와 오답 셋을 섞어 네 칸으로. 카드 번호에서 정해서 렌더마다 흔들리지 않아요. */
const choices = (n: number) => {
  const right = KANA[n % KANA.length][1];
  const wrong = [1, 3, 7].map((k) => KANA[(n + k) % KANA.length][1]);
  const all = [...wrong];
  all.splice(n % 4, 0, right);
  return all;
};

/** 학습 · 2x1. 히라가나 카드가 넘어가요. 고르면 맞음과 틀림이 갈리고 연속 정답이 굴러가요. 시간 막대가 줄어요. */
export function KanaQuizWidget({ index = 0 }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const { press } = p;
  const m = useMotion();
  const [n, setN] = useState(0);
  const [time, setTime] = useState(TIME);
  const [streak, setStreak] = useState(7);
  const [result, setResult] = useState<Result>(null);
  const [picked, setPicked] = useState<string>();
  const [glyph, answer] = KANA[n % KANA.length];

  const next = () => {
    setN((v) => v + 1);
    setTime(TIME);
    setPicked(undefined);
    setResult(null);
  };
  const settle = (r: Exclude<Result, null>, c: string | null) => {
    setPicked(c ?? undefined);
    setResult(r);
    setStreak((s) => (r === "right" ? s + 1 : 0));
  };

  useTicker(() => {
    if (result) return next();
    if (time <= 1) return settle("wrong", null);
    setTime((t) => t - 1);
  }, result ? 1100 : 100, { ref });

  const pick = (c: string) => {
    if (result) return;
    settle(c === answer ? "right" : "wrong", c);
  };

  return (
    <Widget size="medium" index={index} label="멘치 가나 퀴즈">
      <WidgetHeader
        icon={<Book20Filled />}
        tint="series-6"
        title="멘치 가나 퀴즈"
        subtitle="읽는 소리를 골라 주세요"
        extra={
          <span className="flex items-center gap-1 text-sm font-semibold text-heading">
            <Fire20Filled className="text-series-3" />
            <AnimatedNumber value={streak} />
            <span className="text-xs text-tertiary">연속</span>
          </span>
        }
      />
      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col gap-2">
        <div className="grid min-h-0 flex-1 grid-cols-[96px_minmax(0,1fr)] gap-3">
          <div className="relative">
            <span aria-hidden className="absolute inset-0 rotate-6 rounded-2xl bg-series-6/20" />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={n}
                className={cn(
                  "absolute inset-0 grid place-items-center rounded-2xl bg-widget-surface ring-2 ring-inset",
                  result === "right" ? "ring-status-positive" : result === "wrong" ? "ring-status-negative" : "ring-series-6",
                )}
                initial={m.off ? false : { x: 40, rotate: 8, opacity: 0 }}
                animate={{ x: 0, rotate: 0, opacity: 1 }}
                exit={{ x: -40, rotate: -8, opacity: 0 }}
                transition={m.spring.enter}
              >
                <span lang="ja" className="text-[36px] leading-none font-bold text-heading">{glyph}</span>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {choices(n).map((c) => {
              const mark = result && (c === answer ? "right" : c === picked ? "wrong" : null);
              return (
                <motion.button
                  key={c}
                  type="button"
                  disabled={result !== null}
                  onClick={() => pick(c)}
                  className={cn(
                    "h-11 cursor-pointer rounded-xl text-base font-semibold tabular ring-1 ring-inset transition-colors duration-mid",
                    mark === "right" ? "bg-widget-surface text-heading ring-2 ring-status-positive" : mark === "wrong" ? "bg-widget-surface text-heading ring-2 ring-status-negative" : "bg-widget-surface text-heading ring-line-strong",
                  )}
                  {...press}
                >
                  {mark === "right" ? "○ " : mark === "wrong" ? "✕ " : ""}{c}
                </motion.button>
              );
            })}
          </div>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label="남은 시간" aria-valuemin={0} aria-valuemax={TIME} aria-valuenow={time}>
          <motion.div className={cn("h-full rounded-full", time < 20 ? "bg-trend-down" : "bg-series-6")} animate={{ width: `${(time / TIME) * 100}%` }} transition={{ ease: "linear", duration: m.off ? 0 : 0.1 }} />
        </div>
      </div>
    </Widget>
  );
}
