/* ds-allow-file copy/haeyo: 아카샤 문장은 합쇼체예요 */
import { AnimatePresence, motion } from "motion/react";
// 모션 도구
import { useRef, useState } from "react";
// 상태와 갱신
import { AnimatedNumber } from "@/motion/animated-number";
// 굴러가는 숫자
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { Sparkle20Filled } from "@fluentui/react-icons";
// 위젯 틀
import { Widget, WidgetHeader } from "@/motion/widget";
// 값은 모두 지어낸 것이에요.

/** 오늘의 별 세 장. 장마다 별자리, 한 줄(합쇼체), 행운 지수가 달라요. */
const CARDS = [
  { sign: "양자리", line: "오늘은 먼저 건넨 한마디가 하루의 결을 바꿉니다.", luck: 91 },
  { sign: "게자리", line: "서두르지 않고 쉬어 가는 쪽이 길합니다.", luck: 78 },
  { sign: "천칭자리", line: "작은 약속 하나를 지키면 저녁이 가벼워집니다.", luck: 85 },
] as const;

/** 궤도 셋. 반지름, 도는 방향과 빠르기, 별 위치(도)를 담아요. */
const ORBITS = [
  { rx: 160, ry: 58, speed: 5, stars: [30, 210], tone: "fill-series-2" },
  { rx: 114, ry: 40, speed: -8, stars: [120], tone: "fill-series-4" },
  { rx: 68, ry: 22, speed: 12, stars: [300, 60], tone: "fill-series-3" },
] as const;

const at = (rx: number, ry: number, deg: number) => [200 + rx * Math.cos((deg * Math.PI) / 180), 65 + ry * Math.sin((deg * Math.PI) / 180)] as const;
const ring = (rx: number, ry: number) => `M${200 - rx} 65 A${rx} ${ry} 0 1 0 ${200 + rx} 65 A${rx} ${ry} 0 1 0 ${200 - rx} 65`;

/** 별 모양 하나. 카드 무늬로 써요. */
function StarMark({ cls }: { cls?: string }) {
  const d = "M12 2 L14.4 9.2 L22 9.6 L16 14.2 L18.2 21.6 L12 17.4 L5.8 21.6 L8 14.2 L2 9.6 L9.6 9.2 Z";
  return (
    <svg viewBox="0 0 24 24" className={cls} aria-hidden>
      <path d={d} className="fill-accent" />
    </svg>
  );
}

/** 운세 · 2x2. 별자리 궤도에서 별이 돌아요. 카드를 누르면 뒤집혀 오늘의 한 줄이 나와요. */
export function StarCardWidget({ index = 0 }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const m = useMotion();
  const [open, setOpen] = useState<number>();
  const [tick, setTick] = useState(0);
  useTicker(() => setTick((t) => t + 1), 1000, { ref });
  const card = open === undefined ? null : CARDS[open];

  return (
    <Widget size="large" index={index} label="아카샤 오늘의 별">
      <WidgetHeader icon={<Sparkle20Filled />} tint="series-4" title="아카샤 오늘의 별" subtitle="카드 한 장을 골라 주세요" />
      <div ref={ref} className="mt-2 flex min-h-0 flex-1 flex-col gap-3">
        <svg viewBox="0 0 400 130" className="min-h-0 w-full flex-1" role="img" aria-label="별자리 궤도에서 별이 돌고 있어요">
          {ORBITS.map((o, i) => (
            <motion.path key={o.rx} d={ring(o.rx, o.ry)} fill="none" className="stroke-line-strong" strokeWidth={1} {...p.draw(i)} />
          ))}
          <circle cx={200} cy={65} r={7} className="fill-accent" />
          {ORBITS.map((o) => (
            <motion.g key={o.rx} style={{ transformOrigin: "200px 65px" }} animate={{ rotate: tick * o.speed }} transition={{ ease: "linear", duration: m.off ? 0 : 1 }}>
              {o.stars.map((deg) => {
                const [x, y] = at(o.rx, o.ry, deg);
                return <circle key={deg} cx={x} cy={y} r={5} className={o.tone} />;
              })}
            </motion.g>
          ))}
        </svg>

        <div className="grid grid-cols-3 gap-3">
          {CARDS.map((c, i) => {
            const on = open === i;
            return (
              <motion.button
                key={c.sign}
                type="button"
                aria-pressed={on}
                aria-label={on ? `${c.sign} 카드, 다시 덮기` : `${i + 1}번 카드 뒤집기`}
                onClick={() => setOpen(on ? undefined : i)}
                className="relative h-24 cursor-pointer"
                style={{ perspective: 600 }}
                {...p.tactile}
              >
                <motion.span className="absolute inset-0 block" style={{ transformStyle: "preserve-3d" }} animate={{ rotateY: on ? 180 : 0 }} transition={m.spring.settle}>
                  <span className="absolute inset-0 grid place-items-center rounded-2xl bg-accent-soft ring-1 ring-widget-ring ring-inset" style={{ backfaceVisibility: "hidden" }}>
                    <StarMark cls="size-8" />
                  </span>
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl bg-widget-surface ring-2 ring-accent ring-inset" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                    <StarMark cls="size-4" />
                    <span className="text-sm font-semibold text-heading">{c.sign}</span>
                  </span>
                </motion.span>
              </motion.button>
            );
          })}
        </div>

        <div className="relative min-h-16" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {card ? (
              <motion.div key={card.sign} {...p.presence} className="flex items-start justify-between gap-3">
                <p className="m-0 min-w-0 flex-1 text-base font-semibold text-heading">{card.line}</p>
                <div className="shrink-0 text-right">
                  <AnimatedNumber value={card.luck} className="num-md text-accent-text" />
                  <div className="text-xs text-tertiary">행운 지수</div>
                </div>
              </motion.div>
            ) : (
              <motion.p key="hint" {...p.presence} className="m-0 text-sm text-secondary">
                별이 한 바퀴 돌 때마다 카드가 기다립니다. 마음이 가는 카드를 눌러 주세요.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Widget>
  );
}
