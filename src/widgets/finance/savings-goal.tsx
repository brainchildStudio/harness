import { Add16Filled, Checkmark16Filled, Savings20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { Button } from "@/ui/Button";
import { krwShort } from "@/format";

const GOAL = 4_500_000;
const START = 3_675_000;
const DEPOSIT = 125_000;

/* 저금통은 46x58 상자 안에 그려요: 뚜껑, 짧은 목, 둥근 몸통 */
const BODY = { x: 4, y: 14, w: 38, h: 42 };
const JAR = "M12 10 h22 v3 q8 1 8 9 v26 q0 8 -8 8 h-22 q-8 0 -8 -8 v-26 q0 -8 8 -9 z";

/** 목표 · 1x1. 저금통이 목표를 향해 차올라요. 입금을 누르면 동전이 떨어지고 합계가 올라가요. */
export function SavingsGoalWidget({ index }: { index?: number }) {
  const [saved, setSaved] = useState(START);
  const [drops, setDrops] = useState<number[]>([]);
  const delay = 0.3 + (index ?? 0) * 0.06;
  const clip = `jar-${useId().replace(/[^\w-]/g, "")}`;

  const pct = Math.min(1, saved / GOAL);
  const reached = saved >= GOAL;
  const level = BODY.y + BODY.h * (1 - pct);

  const add = () => {
    if (reached || drops.length) return;
    setDrops([Date.now()]);
  };

  useEffect(() => {
    if (!drops.length) return;
    const land = window.setTimeout(() => setSaved((s) => s + DEPOSIT), 480);
    const clear = window.setTimeout(() => setDrops([]), 1100);
    return () => {
      window.clearTimeout(land);
      window.clearTimeout(clear);
    };
  }, [drops]);

  return (
    <Widget
      size="small"
      index={index}
      label="목표 저축"
      glow={{ mode: "pulse", colors: ["var(--series-2)", "var(--series-1)", "var(--series-3)"], blur: 18, duration: 1.8 }}
      glowActive={reached}
    >
      <WidgetHeader icon={<Savings20Filled />} tint="series-2" title="여행 적금" subtitle={`목표 ${krwShort(GOAL)}원 · 6월 15일`} />

      <div className="mt-2 flex items-baseline gap-0.5">
        <AnimatedNumber value={saved} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" />
        <span className="text-[13px] font-semibold text-secondary">원</span>
      </div>

      <div className="mt-auto flex items-end gap-2">
        <div className="min-w-0 flex-1 whitespace-nowrap">
          <div className="text-[12px] leading-tight text-tertiary">
            <AnimatedNumber value={pct} format={{ style: "percent", maximumFractionDigits: 0 }} className="font-semibold text-series-2-text" /> 모았어요
          </div>
          <div className="mb-1.5 truncate text-[12px] leading-tight text-tertiary">{reached ? "목표를 채웠어요" : `${krwShort(GOAL - saved)}원 남음`}</div>
          <motion.div
            key={reached ? "done" : "add"}
            initial={reached ? { scale: 0.85 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 14 }}
          >
            <Button variant="weak" onClick={add} disabled={reached} icon={reached ? <Checkmark16Filled /> : <Add16Filled />} aria-label={reached ? "목표 달성" : `${krwShort(DEPOSIT)}원 입금`}>
              {reached ? "달성" : "입금"}
            </Button>
          </motion.div>
        </div>

        <div className="relative h-[58px] w-[46px] shrink-0">
          <AnimatePresence>
            {drops.map((id) => (
              <motion.span
                key={id}
                aria-hidden
                className="absolute left-1/2 top-0 z-10 -ml-[7px] grid size-[14px] place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#ffd60a_45%,#c99700)] text-[8px] font-bold text-black/60 shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                initial={{ y: -46, opacity: 0, rotate: 0 }}
                animate={{ y: [-46, level - 10, level - 14, level - 8], opacity: [0, 1, 1, 0], rotate: 220 }}
                transition={{ duration: 0.9, times: [0, 0.55, 0.75, 1], ease: "easeIn" }}
              >
                원
              </motion.span>
            ))}
          </AnimatePresence>

          <svg viewBox="0 0 46 58" className="size-full overflow-visible" aria-hidden>
            <defs>
              <clipPath id={clip}>
                <path d={JAR} />
              </clipPath>
            </defs>
            <rect x="11" y="4" width="24" height="6" rx="2" fill="var(--line-strong)" />
            <path d={JAR} fill="var(--accent-soft)" />
            <g clipPath={`url(#${clip})`}>
              <motion.g initial={{ y: BODY.y + BODY.h }} animate={{ y: level }} transition={{ type: "spring", stiffness: 70, damping: 15, delay }}>
                <rect x="0" y="0" width="46" height="60" fill="var(--series-2)" fillOpacity={0.85} />
                {[
                  [14, 12],
                  [24, 16],
                  [32, 10],
                  [19, 22],
                  [29, 26],
                ].map(([cx, cy]) => (
                  <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="4" ry="2" fill="#ffd60a" fillOpacity={0.75} />
                ))}
              </motion.g>
            </g>
            <path d={JAR} fill="none" strokeWidth="1.5" stroke="var(--line-strong)" />
          </svg>
        </div>
      </div>
    </Widget>
  );
}
