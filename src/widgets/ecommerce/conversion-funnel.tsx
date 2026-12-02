import { DataFunnel20Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";

const STEPS = [
  { label: "방문자", short: "방문", count: 84_320 },
  { label: "상품 조회", short: "조회", count: 51_460 },
  { label: "장바구니 담기", short: "장바구니", count: 12_870 },
  { label: "결제 진입", short: "결제", count: 6_240 },
  { label: "결제 완료", short: "완료", count: 2_712 },
] as const;
const TOP = STEPS[0].count;
const LAST = STEPS.length - 1;

/** E-commerce · medium. Funnel bars fill step by step; hover a step to read its count up top. */
export function ConversionFunnelWidget({ index }: { index?: number }) {
  const [active, setActive] = useState<number>(LAST);
  // Only a hovered step dims the others; at rest every bar is at full strength.
  const [hovered, setHovered] = useState<number | null>(null);
  const delay = 0.3 + (index ?? 0) * 0.06;
  const step = STEPS[active];
  const ofTop = step.count / TOP;
  const ofPrev = active === 0 ? 1 : step.count / STEPS[active - 1].count;

  return (
    <Widget size="medium" index={index} label="구매 전환 단계">
      <WidgetHeader
        icon={<DataFunnel20Filled />}
        tint="var(--accent-default)"
        title="구매 전환"
        subtitle="최근 7일, 웹과 앱"
      />

      <div className="mt-3 flex min-h-0 flex-1 gap-3">
        <div className="flex w-[100px] shrink-0 flex-col whitespace-nowrap">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={step.label}
              initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={{ duration: 0.2 }}
              className="truncate text-[12px] font-medium text-accent-text"
            >
              {step.label}
            </motion.div>
          </AnimatePresence>
          <AnimatedNumber
            value={step.count}
            className="mt-1 text-[28px] leading-none font-semibold tracking-tight text-heading"
          />
          <div className="mt-auto text-[12px] leading-tight text-tertiary">
            <AnimatedNumber
              value={ofTop}
              format={{ style: "percent", maximumFractionDigits: 1, minimumFractionDigits: 1 }}
              className="font-semibold text-secondary"
            />{" "}
            방문자 대비
          </div>
          <div className="text-[12px] leading-tight text-tertiary">
            <AnimatedNumber
              value={ofPrev}
              format={{ style: "percent", maximumFractionDigits: 0 }}
              className="font-semibold text-secondary"
            />{" "}
            {active === 0 ? "기준" : "이전 단계 대비"}
          </div>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col justify-between" onMouseLeave={() => {
            setActive(LAST);
            setHovered(null);
          }}>
          {STEPS.map((s, i) => {
            const width = Math.max(0.035, s.count / TOP);
            const drop = i === 0 ? 0 : 1 - s.count / STEPS[i - 1].count;
            const on = i === active;
            return (
              <li
                key={s.label}
                onMouseEnter={() => {
                  setActive(i);
                  setHovered(i);
                }}
                onFocus={() => {
                  setActive(i);
                  setHovered(i);
                }}
                onBlur={() => setHovered(null)}
                tabIndex={0}
                className="flex h-[15px] cursor-default items-center gap-2 outline-none"
              >
                <span
                  className={cn(
                    "w-[50px] shrink-0 truncate text-[12px] transition-colors duration-200",
                    on ? "font-semibold text-heading" : "text-tertiary",
                  )}
                >
                  {s.short}
                </span>
                <span className="relative h-full flex-1 overflow-hidden rounded-[5px] bg-fill-quaternary">
                  <motion.span
                    className="absolute inset-y-0 left-0 origin-left rounded-[5px] bg-accent"
                    style={{ width: `${width * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1, opacity: hovered === null || hovered === i ? 1 : 0.38 }}
                    transition={{
                      scaleX: { type: "spring", stiffness: 140, damping: 20, delay: delay + i * 0.16 },
                      opacity: { duration: 0.2 },
                    }}
                  />
                </span>
                <motion.span
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: delay + i * 0.16 + 0.2 }}
                  className={cn(
                    "w-10 shrink-0 text-right text-[12px] font-medium tabular",
                    i === 0 ? "text-tertiary" : on ? "text-status-negative" : "text-tertiary",
                  )}
                >
                  {i === 0 ? "100%" : `-${Math.round(drop * 100)}%`}
                </motion.span>
              </li>
            );
          })}
        </ul>
      </div>
    </Widget>
  );
}
