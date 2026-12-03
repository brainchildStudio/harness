import type { ReactNode } from "react";
import { arcLine, capDeg, clamp, onCircle, pickByKeys, SrLive, toneVar, useBox, useTween, type Tone } from "./chart-kit";

/* 둥근 끝 호 선으로 그리는 차트: 도넛, 반원 도넛, 방사형 막대, 게이지 */

export interface Slice {
  key: string;
  label: string;
  value: number;
  tone: Tone;
}

const sum = (d: readonly { value: number }[]) => d.reduce((a, b) => a + b.value, 0);

interface SliceProps {
  data: readonly Slice[];
  active: number | null;
  onActive: (i: number | null) => void;
  label: string;
  /** 가운데에 얹는 내용. 누르는 것이 들어가면 그 요소가 pointer-events 를 켜요 */
  center?: ReactNode;
  /** 화면 낭독기에 읽어 줄 지금 값 */
  announce?: string;
}

/** 도넛: 조각마다 둥근 끝 호 선. 0 도에서 각도가 자라며 나타나요. 조각을 누르면 강조돼요 */
export function DonutChart({ data, active, onActive, label, center, announce }: SliceProps) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const grow = useTween(1);
  const s = Math.min(w, h);
  const sw = Math.max(10, Math.round(s * 0.12));
  const r = (s - sw - 8) / 2;
  const total = sum(data);
  const pad = capDeg(sw, r) + 1.5;
  let acc = 0;
  const arcs = data.map((d, i) => {
    const a0 = (acc / total) * 360 * grow;
    acc += d.value;
    const a1 = (acc / total) * 360 * grow;
    return { d, i, a0: a0 + pad, a1: a1 - pad };
  });
  return (
    <div
      ref={ref}
      className="h-ch grid min-h-0 flex-1 place-items-center"
      role="group"
      tabIndex={0}
      aria-label={label}
      onKeyDown={pickByKeys(data.length, active, onActive)}
    >
      {s > 0 ? (
        <div className="relative" style={{ width: s, height: s }}>
          <svg width={s} height={s} aria-hidden>
            <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="var(--line-default)" strokeWidth={sw} opacity={0.5} />
            {arcs.map(({ d, i, a0, a1 }) =>
              a1 - a0 > 0.5 ? (
                <g key={d.key}>
                  <path
                    className="h-ch-fade"
                    d={arcLine(s / 2, s / 2, r, a0, a1)}
                    fill="none"
                    stroke={toneVar(d.tone)}
                    strokeWidth={active === i ? sw + 4 : sw}
                    strokeLinecap="round"
                    opacity={active === null || active === i ? 1 : 0.3}
                  />
                  <path
                    className="h-ch-hit"
                    d={arcLine(s / 2, s / 2, r, a0, a1)}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={sw + 16}
                    strokeLinecap="round"
                    onClick={() => onActive(active === i ? null : i)}
                  />
                </g>
              ) : null,
            )}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">{center}</div>
        </div>
      ) : null}
      <SrLive>{announce}</SrLive>
    </div>
  );
}

/** 반원 도넛. 목표 대비 조각이 왼쪽에서 오른쪽으로 쌓이고 남은 길은 바탕 선으로 보여요 */
export function HalfDonut({ data, goal, active, onActive, label, center, announce }: SliceProps & { goal: number }) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const grow = useTween(1);
  const sw = 14;
  const cy = h - sw / 2 - 2;
  const r = Math.max(0, Math.min(w / 2 - sw / 2 - 2, cy - sw / 2 - 2));
  const cx = w / 2;
  const pad = capDeg(sw, Math.max(r, 1)) + 1;
  let acc = 0;
  return (
    <div
      ref={ref}
      className="h-ch relative min-h-0 min-w-0 flex-1"
      role="group"
      tabIndex={0}
      aria-label={label}
      onKeyDown={pickByKeys(data.length, active, onActive)}
    >
      {r > 0 ? (
        <svg width={w} height={h} className="absolute inset-0" aria-hidden>
          <path d={arcLine(cx, cy, r, -90, 90)} fill="none" stroke="var(--line-default)" strokeWidth={sw} strokeLinecap="round" opacity={0.6} />
          {data.map((d, i) => {
            const a0 = -90 + (acc / goal) * 180 * grow;
            acc += d.value;
            const a1 = -90 + (acc / goal) * 180 * grow;
            return a1 - a0 - pad * 2 > 0.5 ? (
              <g key={d.key}>
                <path
                  className="h-ch-fade"
                  d={arcLine(cx, cy, r, a0 + pad, a1 - pad)}
                  fill="none"
                  stroke={toneVar(d.tone)}
                  strokeWidth={active === i ? sw + 4 : sw}
                  strokeLinecap="round"
                  opacity={active === null || active === i ? 1 : 0.3}
                />
                <path
                  className="h-ch-hit"
                  d={arcLine(cx, cy, r, a0 + pad, a1 - pad)}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={sw + 20}
                  onClick={() => onActive(active === i ? null : i)}
                />
              </g>
            ) : null;
          })}
        </svg>
      ) : null}
      <div className="absolute inset-x-0 bottom-0 flex justify-center">{center}</div>
      <SrLive>{announce}</SrLive>
    </div>
  );
}

export interface Ring {
  key: string;
  label: string;
  value: number;
  max: number;
  tone: Tone;
}

/** 방사형 막대: 겹친 고리 여러 개. 위에서 시계 방향으로 270도까지 차올라요 */
export function RadialBars({ rings, active, onActive, label, announce }: { rings: readonly Ring[]; active: number | null; onActive: (i: number | null) => void; label: string; announce?: string }) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const grow = useTween(1);
  const s = Math.min(w, h);
  const sw = Math.max(6, Math.min(10, Math.floor(s / (rings.length * 2 + 3))));
  const gap = 3;
  const outer = s / 2 - sw / 2 - 2;
  return (
    <div
      ref={ref}
      className="h-ch grid min-h-0 flex-1 place-items-center"
      role="group"
      tabIndex={0}
      aria-label={label}
      onKeyDown={pickByKeys(rings.length, active, onActive)}
    >
      {s > 0 ? (
        <svg width={s} height={s} aria-hidden>
          {rings.map((g, i) => {
            const r = outer - i * (sw + gap);
            const gi = clamp(grow * 1.5 - i * 0.12, 0, 1);
            const sweep = clamp(g.value / g.max, 0, 1) * 270 * gi;
            const dim = active !== null && active !== i;
            return (
              <g key={g.key} className="h-ch-fade" opacity={dim ? 0.3 : 1}>
                <path d={arcLine(s / 2, s / 2, r, 0, 270)} fill="none" stroke="var(--line-default)" strokeWidth={sw} strokeLinecap="round" opacity={0.5} />
                {sweep > 0.5 ? <path d={arcLine(s / 2, s / 2, r, 0, sweep)} fill="none" stroke={toneVar(g.tone)} strokeWidth={sw} strokeLinecap="round" /> : null}
                <path
                  className="h-ch-hit"
                  d={arcLine(s / 2, s / 2, r, 0, 270)}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={sw + gap + 2}
                  onClick={() => onActive(active === i ? null : i)}
                />
              </g>
            );
          })}
        </svg>
      ) : null}
      <SrLive>{announce}</SrLive>
    </div>
  );
}

export interface Zone {
  to: number;
  color: string;
}

/** 반원 게이지: 구간 색 띠 위에서 바늘이 값을 가리켜요. 값이 바뀌면 바늘이 따라 움직여요 */
export function Gauge({ value, max = 100, zones, label }: { value: number; max?: number; zones: readonly Zone[]; label: string }) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const shown = useTween(value);
  const sw = 8;
  const cy = h - 6;
  const r = Math.max(0, Math.min(w / 2 - sw, cy - sw));
  const cx = w / 2;
  const ang = -90 + clamp(shown / max, 0, 1) * 180;
  const tip = onCircle(cx, cy, r - sw - 4, ang);
  let from = 0;
  return (
    <div ref={ref} className="h-ch relative min-h-0 flex-1" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)}>
      {r > 20 ? (
        <svg width={w} height={h} className="absolute inset-0" aria-hidden>
          {zones.map((z) => {
            const a0 = -90 + (from / max) * 180;
            from = z.to;
            const a1 = -90 + (z.to / max) * 180;
            return <path key={z.to} d={arcLine(cx, cy, r, a0 + 1.5, a1 - 1.5)} fill="none" stroke={z.color} strokeWidth={sw} strokeLinecap="round" />;
          })}
          <line x1={cx} y1={cy} x2={tip[0]} y2={tip[1]} stroke="var(--text-default)" strokeWidth={3} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={6} fill="var(--surface-raised)" stroke="var(--text-default)" strokeWidth={3} />
        </svg>
      ) : null}
    </div>
  );
}
