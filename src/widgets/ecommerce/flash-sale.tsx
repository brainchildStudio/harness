import { AlertOn16Filled, Alert16Regular, Flash16Filled } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget } from "@/motion/widget";
import { Tooltip } from "@/ui/kit/ui/tooltip";

/** Starts just over an hour out, so the last-hour glow kicks in a few seconds after load. */
const START_SECONDS = 60 * 60 + 9;
const STOCK = 600;
const TWO = { minimumIntegerDigits: 2 } as const;

/** E-commerce · small. A live countdown on a warm surface; the claimed bar fills and the glow wakes in the last hour. */
export function FlashSaleWidget({ index }: { index?: number }) {
  const [left, setLeft] = useState(START_SECONDS);
  const [claimed, setClaimed] = useState(408);
  const [remind, setRemind] = useState(false);
  const delay = 0.3 + (index ?? 0) * 0.06;

  useEffect(() => {
    const t = window.setInterval(() => {
      setLeft((s) => (s <= 1 ? START_SECONDS : s - 1));
    }, 1000);
    const c = window.setInterval(() => {
      setClaimed((n) => Math.min(STOCK - 18, n + 1 + Math.floor(Math.random() * 4)));
    }, 2600);
    return () => {
      window.clearInterval(t);
      window.clearInterval(c);
    };
  }, []);

  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  const lastHour = left < 3600;
  const share = claimed / STOCK;

  return (
    <Widget
      size="small"
      index={index}
      label="타임특가"
      pressable
      onPress={() => setRemind((r) => !r)}
      glow={{ mode: "pulse", colors: ["var(--status-warning)", "var(--status-negative)", "var(--series-2)"], blur: 20, duration: 1.8 }}
      glowActive={lastHour}
      // ds-decor: 타임특가 면의 따뜻한 그라데이션, 상태색 토큰을 섞음
      surfaceClassName="bg-[linear-gradient(150deg,var(--series-2)_0%,var(--status-warning)_48%,var(--status-negative)_100%)] ring-canvas/15"
    >
      <Sheen />
      <div className="relative flex h-full flex-col text-canvas">
        <div className="flex items-center gap-2">
          <motion.span
            className="grid size-7 place-items-center rounded-full bg-canvas/20 text-[16px] backdrop-blur-sm"
            animate={{ rotate: [0, -10, 8, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
          >
            <Flash16Filled />
          </motion.span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[14px] font-semibold">타임특가</div>
            <div className="truncate text-[12px] text-canvas/75">무선 이어버드 40% 할인</div>
          </div>
          <span className="relative grid size-5 place-items-center text-[14px] text-canvas/90">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={remind ? "on" : "off"}
                initial={{ scale: 0.3, rotate: -40, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.3, opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 16 }}
                className="grid place-items-center"
              >
                {remind ? <AlertOn16Filled /> : <Alert16Regular />}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>

        <div className="mt-3 text-[12px] font-medium text-canvas/75">
          {remind ? "종료 10분 전에 알려 줘요" : lastHour ? "마지막 1시간, 남은 시간" : "남은 시간"}
        </div>
        <div className="flex items-baseline text-[28px] leading-none font-semibold tracking-tight tabular">
          <AnimatedNumber value={h} format={TWO} />
          <span className="px-px text-canvas/60">:</span>
          <AnimatedNumber value={m} format={TWO} />
          <span className="px-px text-canvas/60">:</span>
          <AnimatedNumber value={s} format={TWO} trend={-1} />
        </div>

        <div className="mt-auto">
          <div className="mb-1 flex justify-between text-[12px] font-medium">
            <span className="text-canvas/80">판매율</span>
            <AnimatedNumber value={share} format={{ style: "percent", maximumFractionDigits: 0 }} />
          </div>
          <Tooltip title={`${STOCK}개 중 ${claimed}개 판매, ${STOCK - claimed}개 남음`}>
            <div className="relative h-1.5 overflow-hidden rounded-full bg-heading/20">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full bg-canvas"
                initial={{ width: 0 }}
                animate={{ width: `${share * 100}%` }}
                transition={{ type: "spring", stiffness: 70, damping: 18, delay }}
              />
            </div>
          </Tooltip>
        </div>
      </div>
    </Widget>
  );
}

/** A soft highlight that sweeps across the surface now and then. */
function Sheen() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -right-8 -top-10 size-28 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--canvas)45%,transparent),transparent_65%)]" />
      <motion.div
        className="absolute -inset-y-6 w-16 rotate-12 bg-gradient-to-r from-transparent via-canvas/25 to-transparent"
        initial={{ x: -120 }}
        animate={{ x: 260 }}
        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 4.5, ease: "easeInOut" }}
      />
    </div>
  );
}
