import { Heart20Filled, Video20Filled } from "@fluentui/react-icons";
import { motion, AnimatePresence } from "motion/react";
import { WidgetHeader, Widget } from "@/motion/widget";
import { jitter, useTicker } from "@/motion/live";
import { AnimatedNumber, } from "@/motion/animated-number";
import { usePresets } from "@/motion/presets";
import { cn } from "@/ui/cn";
import { useState, useRef } from "react";

const STOCK = 120;
type Heart = { id: number; x: number };

/** 라이브 · 2x1. 시청자 수가 굴러가고 하트가 떠오르며 한정 수량이 줄어요. */
export function LiveShopWidget(props: { index?: number }) {
  const { index } = props;
  const ref = useRef<HTMLDivElement>(null);
  const presets = usePresets();
  const [viewers, setViewers] = useState(2_184);
  const [stock, setStock] = useState(47);
  const [hearts, setHearts] = useState<Heart[]>([]);
  const seq = useRef(0);
  const add = () => setHearts((h) => [...h.slice(-9), { id: ++seq.current, x: 10 + Math.random() * 70 }]);

  useTicker(() => setViewers((v) => Math.round(jitter(v, 0.012))), 1100, { ref });
  useTicker(add, 650, { ref });
  useTicker(() => setStock((s) => (s <= 3 ? STOCK : s - (Math.random() < 0.6 ? 1 : 2))), 2200, { ref });

  const low = stock <= 20;

  return (
    <Widget size="medium" index={index} label="라이브 방송">
      <div ref={ref} className="flex h-full min-h-0 flex-col">
        <WidgetHeader icon={<Video20Filled />} tint="series-6" title="라이브 방송" subtitle="봄볕 주방 · 머그 특가" />

        <div className="mt-2 flex flex-1 gap-3 min-h-0 items-stretch">
          <div className="relative w-[44%] shrink-0 overflow-hidden rounded-2xl bg-accent-soft">
            <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-status-negative px-2 py-1 text-xs font-semibold text-white">
              <span className="size-2 animate-pulse rounded-full bg-white" /> LIVE
            </span>
            <Video20Filled className="absolute top-1/2 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-accent-text opacity-40" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 top-0" aria-hidden>
              <AnimatePresence>
                {hearts.map((h) => (
                  <motion.span
                    key={h.id}
                    className="absolute bottom-1 text-status-negative"
                    style={{ left: `${h.x}%` }}
                    initial={{ y: 0, opacity: 0, scale: 0.6 }}
                    animate={{ y: -90, opacity: [0, 1, 1, 0], scale: [0.6, 1.1, 1, 0.9], x: [0, 8, -6, 4] }}
                    transition={{ duration: 2.4, ease: "easeOut" }}
                    onAnimationComplete={() => setHearts((cur) => cur.filter((c) => c.id !== h.id))}
                  >
                    <Heart20Filled />
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <motion.div className="flex min-w-0 flex-1 flex-col justify-between" variants={presets.reveal.parent} initial={presets.reveal.initial} animate={presets.reveal.animate}>
            <motion.div variants={presets.reveal.child}>
              <div className="text-xs text-tertiary">지금 보는 사람</div>
              <AnimatedNumber value={viewers} format={{ maximumFractionDigits: 0 }} className="num-md text-heading" willChange />
            </motion.div>
            <motion.div variants={presets.reveal.child}>
              <div className="flex items-baseline justify-between text-xs">
                <span className={cn("font-semibold", low ? "text-status-negative" : "text-secondary")}>{low ? "품절 임박" : "한정 수량"}</span>
                <span className="text-tertiary tabular">
                  <AnimatedNumber value={stock} className="font-semibold text-heading" /> / {STOCK}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-line" role="img" aria-label={`남은 수량 ${stock}개`}>
                <motion.div className={cn("h-full rounded-full", low ? "bg-status-negative" : "bg-accent")} animate={{ width: `${(stock / STOCK) * 100}%` }} transition={{ type: "spring", damping: 22, stiffness: 140 }} />
              </div>
            </motion.div>
            <motion.button type="button" aria-label="하트 보내기" onClick={add} className="flex h-11 w-full cursor-pointer items-center justify-center gap-1 rounded-[var(--button-radius)] bg-accent-soft text-sm font-semibold text-accent-text" {...presets.press}>
              <Heart20Filled className="size-4" /> 하트
            </motion.button>
          </motion.div>
        </div>
      </div>
    </Widget>
  );
}
