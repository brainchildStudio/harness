import { ArrowUp16Filled, Eye16Regular, EyeOff16Regular } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget } from "@/motion/widget";

const BALANCE = 3_284_500;

/** 자산 · 1x1. 작은 카드가 미끄러져 들어오고 잔액이 굴러 올라가요. 누르면 잔액이 점으로 가려져요. */
export function AccountBalanceWidget({ index }: { index?: number }) {
  const [hidden, setHidden] = useState(false);
  const [shown, setShown] = useState(0);
  const delay = 0.3 + (index ?? 0) * 0.06;

  useEffect(() => {
    const t = window.setTimeout(() => setShown(BALANCE), (delay + 0.25) * 1000);
    return () => window.clearTimeout(t);
  }, [delay]);

  return (
    <Widget size="small" index={index} label="입출금 통장 잔액" pressable onPress={() => setHidden((h) => !h)}>
      <div className="flex items-start justify-between">
        <MiniCard hidden={hidden} delay={delay} />
        <span
          className="grid size-7 place-items-center rounded-full text-[16px] text-secondary ring-1 ring-inset ring-line-strong"
          aria-label={hidden ? "잔액 보기" : "잔액 가리기"}
          role="img"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={hidden ? "off" : "on"}
              initial={{ opacity: 0, scale: 0.5, rotate: -30 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
              className="grid place-items-center"
            >
              {hidden ? <EyeOff16Regular /> : <Eye16Regular />}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>

      <div className="mt-auto text-[12px] text-tertiary">생활비 통장</div>
      <div className="relative h-[34px]">
        <motion.div
          animate={{ filter: hidden ? "blur(8px)" : "blur(0px)", opacity: hidden ? 0 : 1 }}
          transition={{ duration: 0.35 }}
          className="absolute inset-0 flex items-baseline gap-0.5 whitespace-nowrap"
          aria-hidden={hidden}
        >
          <AnimatedNumber value={shown} format={{ maximumFractionDigits: 0 }} className="num-sm text-heading" />
          <span className="text-[14px] font-semibold text-secondary">원</span>
        </motion.div>
        <AnimatePresence>
          {hidden ? (
            <motion.div
              className="absolute inset-0 flex items-center gap-[5px]"
              initial="off"
              animate="on"
              exit="off"
              variants={{ on: { transition: { staggerChildren: 0.035 } }, off: {} }}
            >
              {Array.from({ length: 6 }, (_, i) => (
                <motion.span
                  key={i}
                  className="size-[9px] rounded-full bg-heading"
                  variants={{
                    off: { scale: 0, opacity: 0 },
                    on: { scale: 1, opacity: 1, transition: { type: "spring", stiffness: 600, damping: 20 } },
                  }}
                />
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      <div className="mt-1 flex items-center gap-1 whitespace-nowrap text-[12px] text-tertiary">
        <span className="inline-flex items-center gap-0.5 font-semibold text-trend-up-text">
          <ArrowUp16Filled className="text-[11px]" />
          {hidden ? "••••" : "124,000원"}
        </span>
        이번 달
      </div>
    </Widget>
  );
}

/** 기울어진 체크카드. 칩, 비접촉 표시, 끝 네 자리가 보여요. */
function MiniCard({ hidden, delay }: { hidden: boolean; delay: number }) {
  return (
    <motion.div
      className="relative h-[44px] w-[70px] overflow-hidden rounded-[calc(var(--radius-2)*0.6+3px)] text-accent-on shadow-[0_6px_14px_-6px_rgb(0_0_0/0.45)]"
      style={{ background: "linear-gradient(135deg, var(--accent-default) 0%, color-mix(in oklab, var(--accent-default) 55%, var(--series-2)) 100%)" }}
      initial={{ x: -30, rotate: -14, opacity: 0 }}
      animate={{ x: 0, rotate: -4, opacity: 1 }}
      whileHover={{ rotate: 0, scale: 1.04 }}
      transition={{ type: "spring", stiffness: 220, damping: 16, delay }}
      aria-hidden
    >
      <motion.span
        className="absolute -inset-y-2 w-6 rotate-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
        initial={{ x: -40 }}
        animate={{ x: 110 }}
        transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 5, ease: "easeInOut", delay: delay + 0.6 }}
      />
      <span className="absolute left-[7px] top-[8px] h-[9px] w-[12px] rounded-[2px] bg-[linear-gradient(135deg,#ffe8a3,#d4a843)]" />
      <svg viewBox="0 0 10 10" className="absolute right-[7px] top-[7px] size-[10px] opacity-80" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M3 2.5a4 4 0 0 1 0 5M5.5 1a6.5 6.5 0 0 1 0 8M8 0.2a8.5 8.5 0 0 1 0 9.6" />
      </svg>
      <span className="absolute bottom-[6px] left-[7px] text-[9px] font-semibold tracking-wider tabular">{hidden ? "•••• ••••" : "•••• 4821"}</span>
    </motion.div>
  );
}
