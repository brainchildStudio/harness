import { WidgetHeader, Widget } from "@/motion/widget";
import { cn } from "@/ui/cn";
import { Badge, type BadgeTone } from "@/ui/Badge";
import { useMotion } from "@/motion/tokens";
import { usePresets } from "@/motion/presets";
import { useTicker } from "@/motion/live";
import { AnimatedNumber } from "@/motion/animated-number";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Headset20Filled } from "@fluentui/react-icons";

type WorkProps = { index?: number };

type Ticket = { id: number; who: string; subject: string; wait: number; tone: BadgeTone; tag: string };

/** 새로 들어오는 문의. 가짜예요. */
const POOL: Omit<Ticket, "id" | "wait">[] = [
  { who: "하나", subject: "결제가 두 번 됐어요", tone: "down", tag: "긴급" },
  { who: "도윤", subject: "초대 메일이 안 와요", tone: "accent", tag: "일반" },
  { who: "서연", subject: "세금계산서 재발행", tone: "outline", tag: "문의" },
  { who: "민재", subject: "로그인이 계속 풀려요", tone: "warning", tag: "중요" },
  { who: "지안", subject: "팀원 권한 변경", tone: "outline", tag: "문의" },
  { who: "유나", subject: "내보내기가 멈췄어요", tone: "warning", tag: "중요" },
];
const SEED: Ticket[] = [
  { id: 1, ...POOL[1], wait: 6 },
  { id: 2, ...POOL[0], wait: 3 },
  { id: 3, ...POOL[2], wait: 1 },
];
const MAX = 4;
const GOAL = 5;

/** 고객 · 2x2. 새 문의가 맨 위로 들어오고 응답 시간 게이지가 움직여요. 문의를 누르면 처리됨으로 빠져요. */
export function InquiryQueueWidget({ index }: WorkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const m = useMotion();
  const [list, setList] = useState(SEED);
  const [handled, setHandled] = useState(41);
  const [n, setN] = useState(0);

  useTicker(
    () => {
      setList((cur) => {
        const aged = cur.map((t) => ({ ...t, wait: t.wait + 1 }));
        const next = { id: 100 + n, ...POOL[n % POOL.length], wait: 0 };
        const full = aged.length >= MAX;
        if (full) setHandled((h) => h + 1);
        return [next, ...(full ? aged.slice(0, -1) : aged)];
      });
      setN((v) => v + 1);
    },
    3200,
    { ref },
  );

  const resolve = (id: number) => {
    setList((cur) => cur.filter((t) => t.id !== id));
    setHandled((h) => h + 1);
  };

  const avg = 2.4 + list.reduce((s, t) => s + t.wait, 0) / Math.max(1, list.length) * 0.35 + list.length * 0.3;
  const ratio = Math.min(1, avg / 8);
  const tone = avg <= GOAL * 0.7 ? "stroke-status-positive" : avg <= GOAL ? "stroke-status-warning" : "stroke-status-negative";
  const textTone = avg <= GOAL * 0.7 ? "text-status-positive" : avg <= GOAL ? "text-status-warning" : "text-status-negative";

  return (
    <Widget size="large" index={index} label="문의 대기열">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <WidgetHeader
          icon={<Headset20Filled />}
          tint="series-3"
          title="문의 대기열"
          subtitle="고객 지원 · 오늘"
          extra={
            <span className="flex items-baseline gap-px whitespace-nowrap">
              <AnimatedNumber value={handled} className="text-lg font-semibold text-heading" />
              <span className="text-xs font-semibold text-secondary">건 처리</span>
            </span>
          }
        />

        <div className="mt-2 flex items-center gap-3">
          <div className="relative w-[44%] max-w-48 shrink-0" role="img" aria-label={`평균 응답 시간 ${avg.toFixed(1)}분, 목표 ${GOAL}분`}>
            <svg viewBox="0 0 100 56" className="w-full overflow-visible" aria-hidden>
              <path d="M10 50 A40 40 0 0 1 90 50" fill="none" className="stroke-line-strong" strokeWidth={8} strokeLinecap="round" />
              <motion.path d="M10 50 A40 40 0 0 1 90 50" fill="none" className={tone} strokeWidth={8} strokeLinecap="round" initial={m.off ? false : { pathLength: 0 }} animate={{ pathLength: ratio }} transition={m.spring.settle} />
            </svg>
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center leading-tight whitespace-nowrap">
              <span className="flex items-baseline gap-px">
                <AnimatedNumber value={avg} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} className={cn("num-sm", textTone)} />
                <span className="text-xs font-semibold text-secondary">분</span>
              </span>
            </div>
          </div>
          <div className="min-w-0 text-xs leading-snug text-secondary">
            <div className="font-semibold text-heading">평균 응답 시간</div>
            <div>목표 {GOAL}분 이내예요</div>
          </div>
        </div>

        <ul className="m-0 mt-3 flex min-h-0 flex-1 list-none flex-col overflow-hidden p-0">
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((t) => (
              <motion.li key={t.id} layout="position" {...p.presence} className="border-b border-line last:border-b-0">
                <motion.button type="button" {...p.press} onClick={() => resolve(t.id)} aria-label={`${t.subject}, ${t.who}, ${t.wait}분 대기. 눌러서 처리됨으로 옮기기`} className="flex h-11 w-full cursor-pointer items-center gap-2 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-heading">{t.subject}</span>
                    <span className="block truncate text-xs text-tertiary tabular">
                      {t.who} · {t.wait === 0 ? "방금" : `${t.wait}분 전`}
                    </span>
                  </span>
                  <Badge tone={t.tone}>{t.tag}</Badge>
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </Widget>
  );
}
