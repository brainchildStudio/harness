import { Box20Filled, Checkmark20Filled, VehicleTruckProfile20Filled } from "@fluentui/react-icons";
import { motion, AnimatePresence } from "motion/react";
import { WidgetHeader, Widget } from "@/motion/widget";
import { useTicker } from "@/motion/live";
import { AnimatedNumber, } from "@/motion/animated-number";
import { usePresets } from "@/motion/presets";
import { cn } from "@/ui/cn";
import { useState, useRef } from "react";

/** 배송 단계. at 는 전체 길 중 위치(0~1), place 는 가상 지점이에요. */
const STOPS = [
  { name: "접수", place: "한솔 물류", at: 0 },
  { name: "집하", place: "서부 허브", at: 1 / 3 },
  { name: "배송 출발", place: "동네 지점", at: 2 / 3 },
  { name: "도착", place: "우리 집 앞", at: 1 },
];
const TOTAL_MIN = 96;
const STEP = 0.012;

/** 배송 · 2x1. 택배가 다음 지점으로 움직이고 도착 예상 시간이 줄어요. 「다음 지점」을 누르면 바로 건너가요. */
export function DeliveryTrackWidget(props: { index?: number }) {
  const { index } = props;
  const ref = useRef<HTMLDivElement>(null);
  const presets = usePresets();
  const [pos, setPos] = useState(0.41);
  const [rest, setRest] = useState(0);
  useTicker(
    () => {
      if (pos >= 1) {
        // 도착한 채 잠깐 머물고 새 택배로 넘어가요
        if (rest >= 4) {
          setPos(0.04);
          setRest(0);
        } else setRest(rest + 1);
      } else setPos(Math.min(1, pos + STEP));
    },
    900,
    { ref },
  );

  const stage = STOPS.reduce((a, s, i) => (pos >= s.at ? i : a), 0);
  const eta = Math.ceil((1 - pos) * TOTAL_MIN);
  const done = pos >= 1;
  const skip = () => setPos((v) => STOPS.find((s) => s.at > v + 0.001)?.at ?? 0.04);

  return (
    <Widget size="medium" index={index} label="배송 추적">
      <div ref={ref} className="flex h-full min-h-0 flex-col">
        <WidgetHeader icon={<Box20Filled />} tint="series-4" title="배송 추적" subtitle="밀짚 머그 세트 · 송장 4821 ···" />

        <div className="mt-2 flex items-end justify-between gap-3">
          <div>
            <div className="text-xs text-tertiary">{done ? "배송 완료" : "도착까지"}</div>
            <div className="flex items-baseline gap-px">
              {done ? (
                <span className="num-md text-status-positive">도착했어요</span>
              ) : (
                <>
                  <AnimatedNumber value={Math.floor(eta / 60)} className="num-md text-heading" />
                  <span className="mr-1 text-sm font-semibold text-secondary">시간</span>
                  <AnimatedNumber value={eta % 60} className="num-md text-heading" />
                  <span className="text-sm font-semibold text-secondary">분</span>
                </>
              )}
            </div>
          </div>
          <motion.button type="button" onClick={skip} className="h-11 shrink-0 cursor-pointer rounded-[var(--button-radius)] bg-accent-soft px-4 text-sm font-semibold text-accent-text" {...presets.press}>
            다음 지점
          </motion.button>
        </div>

        <div className="relative mt-auto h-[60px]" role="img" aria-label={`${STOPS[stage].name} 단계, 도착까지 ${eta}분`}>
          <div className="absolute inset-x-8 top-3 h-1 -translate-y-1/2 rounded-full bg-line">
            <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${pos * 100}%` }} transition={{ type: "tween", duration: 0.9, ease: "linear" }} />
          </div>
          <motion.ol className="absolute inset-0" variants={presets.reveal.parent} initial={presets.reveal.initial} animate={presets.reveal.animate}>
            {STOPS.map((s, i) => {
              const reached = i <= stage;
              return (
                <motion.li key={s.name} variants={presets.reveal.child} className="absolute top-0 flex w-16 -translate-x-1/2 flex-col items-center text-center" style={{ left: `calc(32px + (100% - 64px) * ${s.at})` }}>
                  {reached ? (
                    <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-on">
                      <Checkmark20Filled className="size-4" />
                    </span>
                  ) : (
                    <span className="size-6 rounded-full bg-widget-surface ring-2 ring-line-strong ring-inset" />
                  )}
                  <span className={cn("mt-1 text-xs font-semibold whitespace-nowrap", reached ? "text-heading" : "text-tertiary")}>{s.name}</span>
                  <AnimatePresence initial={false}>
                    {i === stage ? (
                      <motion.span key="p" className="text-xs whitespace-nowrap text-tertiary" {...presets.presence}>
                        {s.place}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </motion.ol>
          <div className="absolute inset-x-8 top-3 h-0">
            <motion.span className="absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-heading text-canvas ring-4 ring-widget-surface" animate={{ left: `${pos * 100}%` }} transition={{ type: "tween", duration: 0.9, ease: "linear" }} aria-hidden>
              <VehicleTruckProfile20Filled className="size-4" />
            </motion.span>
          </div>
        </div>
      </div>
    </Widget>
  );
}
