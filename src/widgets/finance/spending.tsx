import { Wallet20Filled } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { Bar, BarChart, XAxis } from "recharts";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { cn } from "@/ui/kit/lib/utils";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/ui/kit/ui/recharts-chart";
import { Progress } from "@/ui/kit/ui/progress";
import { Segmented } from "@/ui/kit/ui/segmented";

const SERIES = {
  food: { label: "식비", color: "var(--series-1)" },
  move: { label: "교통", color: "var(--series-2)" },
  sub: { label: "구독", color: "var(--series-3)" },
  shop: { label: "쇼핑", color: "var(--series-4)" },
} as const;
type Key = keyof typeof SERIES;
const KEYS = Object.keys(SERIES) as Key[];

const DATA = {
  주: ["월", "화", "수", "목", "금", "토", "일"].map((d, i) => ({
    d,
    food: [8400, 12000, 9600, 14000, 21000, 36000, 18000][i],
    move: [4200, 4200, 4200, 4200, 4200, 0, 0][i],
    sub: [0, 14900, 0, 0, 9900, 0, 0][i],
    shop: [36000, 0, 58000, 0, 42000, 129000, 0][i],
  })),
  월: ["1주", "2주", "3주", "4주", "5주"].map((d, i) => ({
    d,
    food: [124000, 151000, 98000, 163000, 40000][i],
    move: [38000, 41000, 36000, 44000, 12000][i],
    sub: [34900, 0, 115000, 9900, 0][i],
    shop: [180000, 260000, 90000, 312000, 44000][i],
  })),
} as const;
type Period = keyof typeof DATA;
const BUDGET = { 주: 320_000, 월: 1_200_000 } as const;
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

/** 카드 · 2x2. 항목을 누르면 막대에서 빠지고, 합계와 한도가 다시 계산돼요. */
export function SpendingWidget({ index }: { index?: number }) {
  const [period, setPeriod] = useState<Period>("주");
  const [off, setOff] = useState<Set<Key>>(new Set());
  const on = KEYS.filter((k) => !off.has(k));
  const rows = DATA[period];

  const total = useMemo(() => rows.reduce((s, r) => s + on.reduce((a, k) => a + r[k], 0), 0), [rows, on]);
  const share = total / BUDGET[period];

  const toggle = (k: Key) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else if (on.length > 1) next.add(k);
      return next;
    });

  return (
    <Widget size="large" index={index} label="카드 사용액" glow={{ blur: 28, duration: 8, colors: ["var(--series-1)", "var(--series-2)", "var(--series-3)"] }}>
      <WidgetHeader
        icon={<Wallet20Filled />}
        tint="var(--accent-default)"
        title="체크카드"
        subtitle="끝자리 4821"
        extra={<Segmented size="small" value={period} onChange={(v) => setPeriod(v as Period)} options={["주", "월"]} />}
      />

      <div className="mt-4 text-[12px] text-tertiary">이번 {period === "주" ? "주" : "달"} 사용액</div>
      <div className="flex items-baseline gap-1">
        <AnimatedNumber value={total} format={{ maximumFractionDigits: 0 }} className="num-lg text-heading" />
        <span className="text-[15px] font-semibold text-secondary">원</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {KEYS.map((k) => {
          const active = !off.has(k);
          return (
            <motion.button
              key={k}
              type="button"
              onClick={() => toggle(k)}
              aria-pressed={active}
              whileTap={{ scale: 0.92 }}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors duration-mid ring-1 ring-inset",
                active ? "text-heading ring-line-strong" : "text-tertiary ring-widget-ring",
              )}
            >
              <motion.span
                className="size-2 rounded-full"
                animate={{ scale: active ? 1 : 0.6, opacity: active ? 1 : 0.4 }}
                style={{ background: SERIES[k].color }}
              />
              {SERIES[k].label}
            </motion.button>
          );
        })}
      </div>

      <ChartContainer config={SERIES} className="mt-2 aspect-auto min-h-0 flex-1">
        <BarChart data={rows as unknown as Record<string, number | string>[]} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="28%">
          <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <ChartTooltip cursor={{ fill: "var(--accent-soft)", radius: 6 }} content={<ChartTooltipContent formatter={(v) => won(Number(v))} />} />
          {on.map((k) => (
            <Bar key={`${period}-${k}`} dataKey={k} stackId="s" fill={SERIES[k].color} stroke="var(--widget-surface)" strokeWidth={2} radius={4} animationDuration={700} />
          ))}
        </BarChart>
      </ChartContainer>

      <div className="mt-2">
        <div className="mb-1 flex justify-between text-[12px] text-tertiary tabular">
          <span>한도 {won(BUDGET[period])}</span>
          <AnimatedNumber value={Math.min(share, 9.99)} format={{ style: "percent", maximumFractionDigits: 0 }} className="font-semibold text-secondary" />
        </div>
        <Progress
          percent={Math.round(share * 100)}
          showInfo={false}
          size={{ height: 6 }}
          strokeColor={share > 0.9 ? "var(--status-negative)" : "var(--accent-default)"}
          railColor="var(--line-default)"
        />
      </div>
    </Widget>
  );
}
