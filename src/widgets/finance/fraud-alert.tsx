import { useRef, useState } from "react";
import { AnimatedNumber, useMotion, usePresets, useTicker, Widget, WidgetHeader } from "./_shared";
import { cn } from "@/ui/cn";
import { ShieldError20Filled } from "@fluentui/react-icons";
import type { Props } from "./_props";
import { AnimatePresence, motion } from "motion/react";

const CASES = [
  { shop: "해외 온라인몰", place: "새벽 3:12", amount: 389_000 },
  { shop: "낯선 주유소", place: "부산 · 2:47", amount: 96_000 },
  { shop: "게임 아이템", place: "해외 · 4:05", amount: 220_000 },
];
const WAIT = 12;
type Verdict = "wait" | "mine" | "blocked" | "held";

/** 카드 · 1x1. 낯선 결제가 도착하면 열두 초 안에 답을 기다려요. 시간이 줄어드는 띠가 보이고, 답이 없으면 임시 보류해요. 잠시 뒤 다음 건이 와요. */
export function FraudAlertWidget({ index }: Props) {
  const m = useMotion();
  const presets = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  const [v, setV] = useState<Verdict>("wait");
  const [sec, setSec] = useState(WAIT);
  const [, setRest] = useState(0);
  const c = CASES[k % CASES.length];

  useTicker(
    () => {
      if (v === "wait") {
        if (sec <= 1) setV("held");
        setSec((s) => Math.max(s - 1, 0));
        return;
      }
      setRest((r) => {
        if (r >= 3) {
          setK((x) => x + 1);
          setV("wait");
          setSec(WAIT);
          return 0;
        }
        return r + 1;
      });
    },
    1000,
    { ref },
  );

  const danger = v === "wait";
  const line = v === "mine" ? "내가 쓴 것으로 확인했어요" : v === "blocked" ? "카드를 잠시 막았어요" : v === "held" ? "답이 없어 보류했어요" : c.place;

  return (
    <Widget size="small" index={index} label="이상 거래" glowActive={danger} glow={{ blur: 24, duration: 6, colors: ["var(--status-negative)", "var(--status-warning)"] }}>
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader icon={<ShieldError20Filled />} tint={danger ? "var(--status-negative)" : v === "mine" ? "var(--status-positive)" : "var(--series-4)"} title="이상 거래" subtitle={<span className="tabular">{danger ? `${sec}초 안에 확인` : "처리했어요"}</span>} />
        <div className="mt-2 truncate text-xs font-semibold text-heading">{c.shop}</div>
        <div className="flex items-baseline gap-px">
          <AnimatedNumber value={c.amount} format={{ maximumFractionDigits: 0 }} className={cn("text-lg font-semibold", danger ? "text-status-negative" : "text-heading")} />
          <span className="text-xs font-semibold text-secondary">원</span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-sunken" aria-hidden>
          <motion.div className="h-full rounded-full bg-status-negative" animate={{ width: `${(danger ? sec / WAIT : 0) * 100}%` }} transition={{ duration: m.off ? 0 : 1, ease: "linear" }} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {danger ? (
            <motion.div key="ask" {...presets.presence} className="mt-auto flex gap-2">
              <motion.button type="button" onClick={() => setV("mine")} {...presets.press} className="h-11 min-w-0 flex-1 cursor-pointer rounded-[var(--button-radius)] bg-accent-soft px-1 text-xs font-semibold whitespace-nowrap text-accent-text">
                내가 씀
              </motion.button>
              <motion.button type="button" onClick={() => setV("blocked")} {...presets.press} className="h-11 min-w-0 flex-1 cursor-pointer rounded-[var(--button-radius)] bg-[var(--button-bg)] px-1 text-xs font-semibold whitespace-nowrap text-[var(--button-fg)]">
                막기
              </motion.button>
            </motion.div>
          ) : (
            <motion.div key={v} {...presets.presence} className="mt-auto flex h-11 items-center text-xs text-secondary">
              <span className="truncate">{line}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Widget>
  );
}
