import { useRef, useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber } from "@/motion/animated-number";
import { jitter, useLiveSeries, useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { cn } from "@/ui/cn";
import { smoothPath, toPoints } from "./curve";
import { Flash20Filled, Home20Filled, Lightbulb20Filled } from "@fluentui/react-icons";
import { Widget, WidgetHeader } from "@/motion/widget";

type Room = { id: string; on: boolean; name: string; watt: number; temp: number };

/** 방마다 조명 전력(W)과 현재 온도. 가짜 값이에요. */
const START: Room[] = [
  { id: "living", name: "거실", temp: 22.4, watt: 64, on: true },
  { id: "bed", name: "침실", temp: 21.1, watt: 28, on: false },
  { id: "kitchen", name: "주방", temp: 23.0, watt: 42, on: true },
  { id: "study", name: "서재", temp: 22.0, watt: 36, on: false },
];
const BASE = 210;

const draw = (rooms: Room[]) => BASE + rooms.reduce((s, r) => s + (r.on ? r.watt : 0), 0);

/** 일상 · 2x2. 방마다 조명과 온도를 타일로 놓았어요. 누르면 켜고 꺼지고, 전력 사용량이 실시간으로 바뀌어요. */
export function SmartHomeWidget({ index: slot }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const presets = usePresets();
  const [rooms, setRooms] = useState(START);
  const latest = useRef(rooms);
  latest.current = rooms;

  const watts = useLiveSeries(() => Array.from({ length: 24 }, () => jitter(draw(START), 0.04)), (s) => [...s.slice(1), jitter(draw(latest.current), 0.04)], 1200, { ref });
  const now = watts[watts.length - 1];
  const anyOn = rooms.some((r) => r.on);
  const pts = toPoints(watts, 160, 44, 100, 420, 4);

  useTicker(() => setRooms((rs) => rs.map((r) => ({ ...r, temp: Math.round(jitter(r.temp, 0.006) * 10) / 10 }))), 2400, { ref });

  const toggle = (id: string) => setRooms((rs) => rs.map((r) => (r.id === id ? { ...r, on: !r.on } : r)));

  return (
    <Widget size="large" index={slot} label="스마트홈">
      <WidgetHeader
        icon={<Home20Filled />}
        tint="series-4"
        title="스마트홈"
        subtitle="방 4개 · 조명과 온도"
        extra={
          <button
            type="button"
            onClick={() => setRooms((rs) => rs.map((r) => ({ ...r, on: !anyOn })))}
            className="hit-44 relative h-7 shrink-0 cursor-pointer rounded-full px-3 text-xs font-semibold whitespace-nowrap text-accent-text ring-1 ring-line ring-inset"
          >
            {anyOn ? "전체 끄기" : "전체 켜기"}
          </button>
        }
      />

      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <div className="whitespace-nowrap">
            <div className="flex items-center gap-1 text-xs text-tertiary">
              <Flash20Filled className="size-4 text-series-3" /> 지금 전력
            </div>
            <div className="flex items-baseline gap-1 text-heading">
              <AnimatedNumber value={now} format={{ maximumFractionDigits: 0 }} className="num-md" />
              <span className="text-sm font-semibold text-secondary">W</span>
            </div>
          </div>
          <svg viewBox="0 0 160 44" className="h-11 w-[160px] max-w-[55%]" aria-hidden>
            <motion.path d={smoothPath(pts)} fill="none" strokeWidth={2.5} strokeLinecap="round" className="stroke-series-3" {...presets.draw(0)} />
          </svg>
        </div>

        <motion.ul className="m-0 grid min-h-0 flex-1 list-none grid-cols-2 gap-2 p-0" variants={presets.reveal.parent} initial={presets.reveal.initial} animate={presets.reveal.animate}>
          {rooms.map((r) => (
            <motion.li key={r.id} variants={presets.reveal.child} className="min-h-0">
              <motion.button
                type="button"
                aria-pressed={r.on}
                aria-label={`${r.name} 조명 ${r.on ? "끄기" : "켜기"}`}
                onClick={() => toggle(r.id)}
                className={cn("flex size-full min-h-11 cursor-pointer flex-col justify-between rounded-2xl p-3 text-left ring-1 ring-inset transition-colors duration-mid", r.on ? "bg-accent-soft ring-accent" : "ring-line")}
                {...presets.press}
              >
                <span className="flex items-center justify-between gap-1">
                  <span className={cn("text-sm font-semibold", r.on ? "text-accent-text" : "text-heading")}>{r.name}</span>
                  <Lightbulb20Filled className={r.on ? "text-accent" : "text-line-strong"} />
                </span>
                <span>
                  <AnimatedNumber value={r.temp} format={{ maximumFractionDigits: 1, minimumFractionDigits: 1 }} suffix="°" className="num-sm text-heading" />
                  <span className="mt-1 block text-xs text-secondary">{r.on ? `켜짐 · ${r.watt}W` : "꺼짐"}</span>
                </span>
              </motion.button>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </Widget>
  );
}
