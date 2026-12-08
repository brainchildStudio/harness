import { WidgetHeader, Widget } from "@/motion/widget";
import { cn } from "@/ui/cn";
import { useMotion } from "@/motion/tokens";
import { usePresets } from "@/motion/presets";
import { useTicker } from "@/motion/live";
import { AnimatedNumber } from "@/motion/animated-number";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowClockwise16Filled, Checkmark16Filled, Dismiss16Filled, Rocket20Filled } from "@fluentui/react-icons";

type WorkProps = { index?: number };

type St = "idle" | "run" | "ok" | "fail";
const STEPS = ["빌드", "테스트", "배포"] as const;

/** 한 걸음마다 세 단계의 상태와 걸린 시간(초), 안내 문구. 테스트가 한 번 실패하고 재시도해서 통과해요. 가짜 값이에요. */
const FRAMES: { s: [St, St, St]; sec: number; line: string; tag?: string }[] = [
  { s: ["run", "idle", "idle"], sec: 8, line: "코드를 묶고 있어요" },
  { s: ["ok", "run", "idle"], sec: 42, line: "테스트 112개를 돌려요" },
  { s: ["ok", "fail", "idle"], sec: 71, line: "테스트 1개가 실패했어요", tag: "실패" },
  { s: ["ok", "run", "idle"], sec: 79, line: "다시 돌리고 있어요", tag: "재시도 1회" },
  { s: ["ok", "ok", "run"], sec: 104, line: "서버에 올리는 중이에요", tag: "재시도 1회" },
  { s: ["ok", "ok", "ok"], sec: 128, line: "배포가 끝났어요", tag: "재시도 1회" },
  { s: ["ok", "ok", "ok"], sec: 128, line: "배포가 끝났어요", tag: "재시도 1회" },
];

const TONE: Record<St, string> = {
  idle: "bg-widget-surface text-tertiary ring-line-strong",
  run: "bg-accent-soft text-accent-text ring-accent",
  ok: "bg-status-positive text-white ring-status-positive dark:text-canvas",
  fail: "bg-status-negative text-white ring-status-negative dark:text-canvas",
};

/** 개발 · 2x1. 빌드, 테스트, 배포가 차례로 켜져요. 테스트가 실패하면 다시 돌려서 통과하고, 끝나면 처음부터 이어져요. */
export function DeployPipelineWidget({ index }: WorkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const m = useMotion();
  const [f, setF] = useState(0);
  const frame = FRAMES[f];

  useTicker(() => setF((v) => (v + 1) % FRAMES.length), 1400, { ref });

  return (
    <Widget size="medium" index={index} label="배포 파이프라인">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<Rocket20Filled />}
          tint="series-5"
          title="배포 파이프라인"
          subtitle="주문 서비스 · 3f9c2a1"
          extra={
            <motion.button type="button" {...p.press} onClick={() => setF(0)} className="flex h-11 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 text-xs font-semibold whitespace-nowrap text-accent-text">
              <ArrowClockwise16Filled />
              다시 실행
            </motion.button>
          }
        />

        <ol className="m-0 mt-2 flex list-none items-start p-0">
          {STEPS.map((name, i) => {
            const st = frame.s[i];
            return (
              <li key={name} className={cn("flex items-start", i < STEPS.length - 1 && "min-w-0 flex-1")}>
                <div className="flex w-14 shrink-0 flex-col items-center gap-1">
                  <motion.span layout className={cn("relative grid size-9 place-items-center rounded-full ring-2 ring-inset", TONE[st])} aria-label={`${name} ${st === "ok" ? "성공" : st === "fail" ? "실패" : st === "run" ? "진행 중" : "대기"}`}>
                    <AnimatePresence mode="wait" initial={false}>
                      {st === "ok" ? (
                        <motion.span key="ok" {...p.presence}>
                          <Checkmark16Filled />
                        </motion.span>
                      ) : st === "fail" ? (
                        <motion.span key="fail" {...p.presence}>
                          <Dismiss16Filled />
                        </motion.span>
                      ) : st === "run" ? (
                        <motion.span key="run" className="size-4 rounded-full border-2 border-accent border-t-transparent" animate={m.off ? undefined : { rotate: 360 }} transition={{ duration: m.d3 * 4, ease: "linear", repeat: Infinity }} />
                      ) : (
                        <motion.span key="idle" className="text-xs font-semibold" {...p.presence}>
                          {i + 1}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.span>
                  <span className={cn("text-xs font-semibold", st === "idle" ? "text-tertiary" : "text-heading")}>{name}</span>
                </div>
                {i < STEPS.length - 1 ? (
                  <svg className="mt-4 h-1 min-w-0 flex-1" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden>
                    <line x1="0" y1="1" x2="100" y2="1" className="stroke-line-strong" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                    <motion.line x1="0" y1="1" x2="100" y2="1" className="stroke-status-positive" strokeWidth={2} vectorEffect="non-scaling-stroke" initial={false} animate={{ pathLength: frame.s[i] === "ok" ? 1 : 0 }} transition={{ duration: m.d3, ease: m.ease }} />
                  </svg>
                ) : null}
              </li>
            );
          })}
        </ol>

        <div className="mt-auto flex items-center justify-between gap-2 whitespace-nowrap">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={f} {...p.presence} className="flex min-w-0 items-center gap-2 text-xs text-secondary">
              <span className="truncate">{frame.line}</span>
              {frame.tag ? <span className={cn("shrink-0 font-semibold", frame.s.includes("fail") ? "text-status-negative" : "text-status-warning")}>{frame.tag}</span> : null}
            </motion.span>
          </AnimatePresence>
          <span className="flex shrink-0 items-baseline gap-px text-xs text-tertiary">
            <AnimatedNumber value={frame.sec} className="text-sm font-semibold text-heading" />초
          </span>
        </div>
      </div>
    </Widget>
  );
}
