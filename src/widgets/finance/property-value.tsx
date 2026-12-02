import { BuildingHome20Filled } from "@fluentui/react-icons";
import { useMemo, useState } from "react";
import { Area, AreaChart, Tooltip, XAxis, YAxis } from "recharts";
import { AnimatedNumber } from "@/motion/animated-number";
import { Widget, WidgetHeader } from "@/motion/widget";
import { PCT1S } from "@/format";
import { cn } from "@/ui/kit/lib/utils";
import { ChartContainer } from "@/ui/kit/ui/recharts-chart";
import { Segmented } from "@/ui/kit/ui/segmented";

type Range = "1년" | "3년" | "5년";
const MONTHS: Record<Range, number> = { "1년": 12, "3년": 36, "5년": 60 };

/** 60개월 동안 대체로 오르는 시세, 자연스러운 출렁임을 섞었어요 (가짜 값). */
const HISTORY = (() => {
  const out: { date: string; value: number }[] = [];
  let v = 640_000_000;
  const start = new Date(2021, 11, 1);
  for (let i = 0; i < 60; i++) {
    v *= 1 + 0.008 + Math.sin(i * 1.7) * 0.011 + Math.cos(i * 0.6) * 0.005;
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    out.push({ date: d.toLocaleDateString("ko-KR", { year: "numeric", month: "long" }), value: Math.round(v / 500_000) * 500_000 });
  }
  return out;
})();

/** 자산 · 2x1. 차트를 훑으면 그 달의 시세를 읽을 수 있어요. */
export function PropertyValueWidget({ index }: { index?: number }) {
  const [range, setRange] = useState<Range>("1년");
  const [hover, setHover] = useState<number | null>(null);
  const data = useMemo(() => HISTORY.slice(-MONTHS[range]), [range]);
  const first = data[0].value;
  const point = data[hover ?? data.length - 1];
  const change = (point.value - first) / first;
  const up = change >= 0;

  return (
    <Widget size="medium" index={index} label="집 시세">
      <WidgetHeader
        icon={<BuildingHome20Filled />}
        tint="series-3"
        title="단풍마을 3단지"
        subtitle="서울 · 전용 84㎡"
        extra={
          <Segmented
            size="small"
            value={range}
            onChange={(v) => {
              setRange(v as Range);
              setHover(null);
            }}
            options={["1년", "3년", "5년"]}
            className="text-[11px]"
          />
        }
      />

      <div className="mt-2 flex items-baseline-last gap-2">
        <span className="flex items-baseline gap-0.5">
          <AnimatedNumber value={point.value} format={{ notation: "compact", maximumFractionDigits: 2 }} className="num-md text-heading" />
          <span className="text-[14px] font-semibold text-secondary">원</span>
        </span>
        <span className={cn("mb-0.5 inline-flex items-center rounded-full px-1.5 py-0.5 text-[12px] font-semibold", up ? "bg-trend-up-soft text-trend-up-text" : "bg-trend-down-soft text-trend-down-text")}>
          <AnimatedNumber value={change} format={PCT1S} />
        </span>
        <span className="mb-0.5 ml-auto text-[12px] text-tertiary tabular">{hover === null ? "오늘 추정 시세" : point.date}</span>
      </div>

      <ChartContainer
        config={{ value: { label: "시세", color: "var(--series-3)" } }}
        className="-mx-[var(--widget-pad)] -mb-[var(--widget-pad)] mt-auto aspect-auto h-[78px] w-[calc(100%+var(--widget-pad)*2)] cursor-crosshair"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          setHover(Math.round(t * (data.length - 1)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <AreaChart data={data} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="pv-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--series-3)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--series-3)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" hide />
          <YAxis hide domain={["dataMin - 20000000", "dataMax + 10000000"]} />
          <Tooltip content={() => null} cursor={{ stroke: "var(--text-subtle)", strokeDasharray: "3 3" }} />
          <Area
            key={range}
            type="monotone"
            dataKey="value"
            stroke="var(--series-3)"
            strokeWidth={2}
            fill="url(#pv-fill)"
            animationDuration={900}
            animationEasing="ease-out"
            activeDot={{ r: 4, fill: "var(--series-3)", stroke: "var(--widget-surface)", strokeWidth: 2 }}
          />
        </AreaChart>
      </ChartContainer>
    </Widget>
  );
}
