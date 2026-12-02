import { ArrowUp12Filled, Gauge20Filled } from "@fluentui/react-icons";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";

const MIN = 0;
const MAX = 1000;
const SCORE = 912;
const LAST = 898;

/** 점수 구간. 숫자 아래에 구간 이름이 붙어요. 글자색은 대비를 보정한 토큰을 써요. */
const BANDS = [
  { to: 599, label: "주의", color: "var(--status-negative)", text: "var(--status-negative)" },
  { to: 699, label: "보통", color: "var(--status-warning)", text: "var(--status-warning)" },
  { to: 799, label: "양호", color: "var(--series-3)", text: "var(--series-3-text)" },
  { to: 899, label: "우수", color: "var(--status-positive)", text: "var(--status-positive)" },
  { to: 1000, label: "최우수", color: "var(--accent-default)", text: "var(--accent-text)" },
] as const;
const band = BANDS.find((b) => SCORE <= b.to) ?? BANDS[BANDS.length - 1];

/** 점수를 움직인 요인, 두 번째 쪽 */
const FACTORS = [
  { label: "카드 이용률", value: "8%", tone: "var(--status-positive)", fill: 0.08, color: "var(--status-positive)" },
  { label: "제때 납부", value: "100%", tone: "var(--status-positive)", fill: 1, color: "var(--status-positive)" },
  { label: "거래 기간", value: "7년 4개월", tone: "var(--text-muted)", fill: 0.55, color: "var(--accent-default)" },
  { label: "신규 조회", value: "1회 · -6점", tone: "var(--status-warning)", fill: 0.2, color: "var(--status-warning)" },
] as const;

/* 게이지: 140x78 상자에 중심 (70, 70) 반원 */
const CX = 70;
const CY = 70;
const R = 58;
const frac = (s: number) => (s - MIN) / (MAX - MIN);
const point = (f: number, r = R) => {
  const a = Math.PI * (1 - f);
  return [CX + Math.cos(a) * r, CY - Math.sin(a) * r] as const;
};
const arc = (f0: number, f1: number) => {
  const [x0, y0] = point(f0);
  const [x1, y1] = point(f1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

/** 자산 · 1x1. 반원 게이지가 점수까지 쓸려 가요. 누르면 점수를 움직인 요인이 나와요. */
export function CreditScoreWidget({ index }: { index?: number }) {
  const [page, setPage] = useState(0);
  const delay = 0.3 + (index ?? 0) * 0.06;
  const [shown, setShown] = useState(MIN);

  const f = useMotionValue(0);
  const mx = useTransform(f, (v) => point(v)[0]);
  const my = useTransform(f, (v) => point(v)[1]);

  useEffect(() => {
    const controls = animate(f, frac(SCORE), { type: "spring", stiffness: 40, damping: 14, delay });
    const t = window.setTimeout(() => setShown(SCORE), delay * 1000);
    return () => {
      controls.stop();
      window.clearTimeout(t);
    };
  }, [f, delay]);

  return (
    <Widget size="small" index={index} label="신용점수" pressable onPress={() => setPage((p) => (p + 1) % 2)}>
      <WidgetHeader icon={<Gauge20Filled />} tint="series-4" title="신용점수" subtitle="12월 1일 갱신" />

      <div className="relative mt-1 min-h-0 flex-1">
        <AnimatePresence mode="popLayout" initial={false}>
          {page === 0 ? (
            <motion.div
              key="gauge"
              className="flex flex-col items-center"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            >
              <div className="relative h-[78px] w-[140px]">
                <svg viewBox="0 0 140 78" className="size-full overflow-visible" aria-hidden>
                  {BANDS.map((b, i) => {
                    const from = frac(i === 0 ? MIN : BANDS[i - 1].to + 1);
                    const to = frac(b.to);
                    return (
                      <motion.path
                        key={b.label}
                        d={arc(from + (i ? 0.006 : 0), to - (i < BANDS.length - 1 ? 0.006 : 0))}
                        fill="none"
                        stroke={b.color}
                        strokeWidth={8}
                        strokeLinecap="butt"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: b === band ? 1 : 0.35 }}
                        transition={{ duration: 0.5, delay: delay + i * 0.06 }}
                      />
                    );
                  })}
                  <motion.circle cx={mx} cy={my} r={7} fill="var(--widget-surface)" stroke={band.color} strokeWidth={3.5} />
                  <text x={point(0)[0]} y={CY + 8} textAnchor="middle" fill="var(--text-subtle)" fontSize="10" className="tabular">
                    {MIN}
                  </text>
                  <text x={point(1)[0]} y={CY + 8} textAnchor="middle" fill="var(--text-subtle)" fontSize="10" className="tabular">
                    {MAX}
                  </text>
                </svg>
                <div className="absolute inset-x-0 top-[28px] flex flex-col items-center leading-none">
                  <AnimatedNumber value={shown} className="text-[28px] font-semibold tracking-tight text-heading" />
                  <span className="mt-0.5 text-[12px] font-semibold" style={{ color: band.text }}>
                    {band.label}
                  </span>
                </div>
              </div>
              <div className="mt-1.5 flex items-center gap-1 whitespace-nowrap text-[12px] text-tertiary">
                <span className="inline-flex items-center font-semibold text-trend-up-text tabular">
                  <ArrowUp12Filled />
                  {SCORE - LAST}점
                </span>
                10월보다
              </div>
            </motion.div>
          ) : (
            <motion.ul
              key="factors"
              className="flex flex-col gap-[7px] pt-1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            >
              {FACTORS.map((x, i) => (
                <li key={x.label} className="leading-none">
                  <div className="flex items-baseline justify-between gap-2 whitespace-nowrap text-[12px]">
                    <span className="truncate text-secondary">{x.label}</span>
                    <span className="font-semibold tabular" style={{ color: x.tone }}>
                      {x.value}
                    </span>
                  </div>
                  <div className="mt-[3px] h-[3px] overflow-hidden rounded-full bg-line">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: x.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(4, x.fill * 100)}%` }}
                      transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.08 * i }}
                    />
                  </div>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="flex justify-center gap-1">
        {[0, 1].map((i) => (
          <motion.span
            key={i}
            className="h-1 rounded-full bg-heading"
            animate={{ width: i === page ? 10 : 4, opacity: i === page ? 0.9 : 0.25 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        ))}
      </div>
    </Widget>
  );
}
