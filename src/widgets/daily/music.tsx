import { useRef, useState } from "react";
import { motion } from "motion/react";
import { AnimatedNumber } from "@/motion/animated-number";
import { useTicker } from "@/motion/live";
import { usePresets } from "@/motion/presets";
import { useMotion } from "@/motion/tokens";
import { cn } from "@/ui/cn";
import { MusicNote220Filled, Next16Filled, Pause16Filled, Play16Filled } from "@fluentui/react-icons";
import { Widget, WidgetHeader } from "@/motion/widget";

type Track = { id: string; title: string; artist: string; sec: number };

/** 지어낸 곡 목록이에요. */
const TRACKS: Track[] = [
  { id: "t1", title: "새벽 정류장", artist: "하늬", sec: 212 },
  { id: "t2", title: "모래시계 안의 파도", artist: "모래시계", sec: 187 },
  { id: "t3", title: "네온 골목", artist: "푸른 소음", sec: 241 },
  { id: "t4", title: "오월의 끝", artist: "하늬", sec: 198 },
];
const BARS = 16;
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

/** 미디어 · 2x2. 재생 중인 곡의 진행 막대와 음량 막대가 움직여요. 다음 곡을 누르면 목록이 자리를 바꿔요. */
export function MusicWidget({ index: slot }: { index?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const m = useMotion();
  const presets = usePresets();
  const [queue, setQueue] = useState(TRACKS);
  const [sec, setSec] = useState(74);
  const [playing, setPlaying] = useState(true);
  const [levels, setLevels] = useState(() => Array.from({ length: BARS }, (_, i) => 0.3 + 0.5 * Math.abs(Math.sin(i))));
  const cur = queue[0];

  const next = () => {
    setQueue((q) => [...q.slice(1), q[0]]);
    setSec(0);
  };

  useTicker(
    () => {
      setSec((s) => s + 1);
      if (sec + 1 >= cur.sec) next();
    },
    1000,
    { ref, paused: !playing },
  );
  useTicker(() => setLevels((l) => l.map((v, i) => Math.min(1, Math.max(0.12, v + (Math.random() - 0.5) * 0.7 + (i % 5 === 0 ? 0.05 : 0))))), 240, { ref, paused: !playing });

  const ratio = Math.min(1, sec / cur.sec);

  return (
    <Widget size="large" index={slot} label="음악">
      <WidgetHeader icon={<MusicNote220Filled />} tint="series-5" title="음악" subtitle="재생 목록 · 4곡" />

      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex items-center gap-3">
          <motion.div
            aria-hidden
            className="grid size-[72px] shrink-0 place-items-center rounded-full bg-series-5"
            animate={playing && !m.off ? { rotate: 360 } : undefined}
            transition={{ duration: m.d3 * 40, repeat: Infinity, ease: "linear" }}
          >
            <span className="grid size-6 place-items-center rounded-full bg-widget-surface">
              <span className="size-2 rounded-full bg-series-5" />
            </span>
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-semibold text-heading">{cur.title}</div>
            <div className="truncate text-sm text-secondary">{cur.artist}</div>
          </div>
          <div className="flex shrink-0 gap-1">
            <motion.button type="button" aria-label={playing ? "일시정지" : "재생"} onClick={() => setPlaying((v) => !v)} className="grid size-11 cursor-pointer place-items-center rounded-full bg-accent text-accent-on" {...presets.press}>
              {playing ? <Pause16Filled /> : <Play16Filled />}
            </motion.button>
            <motion.button type="button" aria-label="다음 곡" onClick={next} className="grid size-11 cursor-pointer place-items-center rounded-full bg-accent-soft text-accent-text" {...presets.press}>
              <Next16Filled />
            </motion.button>
          </div>
        </div>

        <div>
          <div role="progressbar" aria-label="재생 위치" aria-valuemin={0} aria-valuemax={cur.sec} aria-valuenow={Math.floor(sec)} className="h-1 overflow-hidden rounded-full bg-line">
            <motion.div className="h-full origin-left rounded-full bg-series-5" animate={{ width: `${ratio * 100}%` }} transition={{ duration: m.d2, ease: "linear" }} />
          </div>
          <div className="mt-1 flex justify-between text-xs text-tertiary tabular">
            <span className="flex items-baseline">
              <AnimatedNumber value={Math.floor(sec / 60)} />:<AnimatedNumber value={sec % 60} format={{ minimumIntegerDigits: 2, useGrouping: false }} />
            </span>
            <span>{mmss(cur.sec)}</span>
          </div>
        </div>

        <div className="flex h-8 items-end gap-1" role="img" aria-label="음량">
          {levels.map((v, i) => (
            <motion.span key={i} className="min-w-0 flex-1 rounded-full bg-series-5 opacity-70" animate={{ height: `${v * 100}%` }} transition={{ duration: m.d2, ease: m.ease }} />
          ))}
        </div>

        <ul className="m-0 flex min-h-0 flex-1 list-none flex-col justify-end gap-1 p-0">
          {queue.map((t, i) => (
            <motion.li key={t.id} {...presets.reorder} className={cn("flex h-8 items-center gap-2 rounded-lg px-2 text-sm", i === 0 ? "bg-accent-soft font-semibold text-accent-text" : "text-secondary")}>
              <span className="w-4 text-xs tabular">{i === 0 ? "▶" : i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{t.title}</span>
              <span className="text-xs text-tertiary tabular">{mmss(t.sec)}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </Widget>
  );
}
