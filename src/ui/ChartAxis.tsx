import { motion } from "motion/react";
import { useId, useMemo } from "react";
import { usePresets, useMotion } from "@/motion";
import { clamp, compactNum, curveFloor, curveThrough, niceCeil, pickByKeys, pillarPath, SrLive, toneVar, useBox, useScrub, useTweenList, type Pt, type Tone } from "./chart-kit";

/* 축이 있는 차트: 세로 막대, 선과 영역, 페이드 막대, 캔들, 스파크라인 */

const PAD_L = 36;
const PAD_B = 22;
const PAD_T = 8;

interface ColumnProps {
  /** 막대마다 쌓이는 값들. 한 줄이면 보통 막대, 여러 줄이면 누적 막대 */
  series: readonly (readonly number[])[];
  labels: readonly string[];
  tones: readonly Tone[];
  picked: number | null;
  onPick: (i: number) => void;
  label: string;
  announce?: string;
  /** 가로 목표선 */
  target?: number;
  targetLabel?: string;
}

/** 세로 막대. 누르거나 끌거나 방향키로 하나를 고르면 나머지는 흐려져요 */
export function ColumnChart({ series, labels, tones, picked, onPick, label, announce, target, targetLabel }: ColumnProps) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const parts = tones.length;
  const flat = useMemo(() => series.flatMap((s) => [...s]), [series]);
  const shown = useTweenList(flat, true);
  const n = series.length;
  const top = Math.max(target ?? 0, ...series.map((s) => s.reduce((a, b) => a + b, 0)));
  const max = niceCeil(top);
  const plotW = w - PAD_L - 4;
  const plotH = h - PAD_B - PAD_T;
  const slot = plotW / n;
  const bw = clamp(slot * 0.56, 6, 28);
  const y = (v: number) => PAD_T + plotH - (v / max) * plotH;
  const scrub = useScrub<HTMLDivElement>((x) => onPick(clamp(Math.floor((x - PAD_L) / slot), 0, n - 1)), { hover: false });
  return (
    <div ref={ref} className="h-ch relative min-h-0 flex-1" role="group" tabIndex={0} aria-label={label} onKeyDown={pickByKeys(n, picked, onPick)} {...scrub}>
      {plotW > 0 ? (
        <svg width={w} height={h} className="absolute inset-0" aria-hidden>
          {[0, 0.5, 1].map((t) => (
            <g key={t}>
              <line className="h-ch-grid" x1={PAD_L} x2={w - 4} y1={y(max * t)} y2={y(max * t)} />
              <text className="h-ch-axis tabular" x={PAD_L - 8} y={y(max * t)} textAnchor="end" dominantBaseline="middle">
                {compactNum(max * t)}
              </text>
            </g>
          ))}
          {series.map((_, i) => {
            const x = PAD_L + slot * i + (slot - bw) / 2;
            let acc = 0;
            const lastFilled = parts - 1;
            return (
              <g key={labels[i]} className="h-ch-fade" opacity={picked === null || picked === i ? 1 : 0.3}>
                {tones.map((t, j) => {
                  const v = shown[i * parts + j] ?? 0;
                  const y0 = y(acc);
                  acc += v;
                  const y1 = y(acc);
                  const hh = Math.max(0, y0 - y1 - (j > 0 ? 1.5 : 0));
                  return <path key={t + "-" + j} d={pillarPath(x, y1, bw, hh, j === lastFilled ? 6 : 0)} fill={toneVar(t)} />;
                })}
              </g>
            );
          })}
          {target !== undefined ? (
            <g>
              <line x1={PAD_L} x2={w - 4} y1={y(target)} y2={y(target)} stroke="var(--text-default)" strokeWidth={1.5} strokeDasharray="5 4" />
              {targetLabel ? (
                <text className="h-ch-axis tabular" x={w - 6} y={y(target) - 6} textAnchor="end">
                  {targetLabel}
                </text>
              ) : null}
            </g>
          ) : null}
          {labels.map((l, i) => (
            <text key={l} className="h-ch-axis tabular" x={PAD_L + slot * i + slot / 2} y={h - 4} textAnchor="middle" fontWeight={picked === i ? 700 : 400}>
              {l}
            </text>
          ))}
        </svg>
      ) : null}
      <SrLive>{announce}</SrLive>
    </div>
  );
}

export interface Line {
  key: string;
  values: readonly number[];
  tone: Tone;
  dashed?: boolean;
  /** 곡선 아래를 옅게 채워요 */
  area?: boolean;
}

interface LineProps {
  lines: readonly Line[];
  /** 아래 축에 찍을 글자와 그 자리(0 ~ 1) */
  ticks: readonly { at: number; text: string }[];
  picked: number | null;
  onPick: (i: number | null) => void;
  label: string;
  announce?: string;
  /** zero 는 0 부터, fit 은 값 범위에 맞춰요 */
  domain?: "zero" | "fit";
}

/** 부드러운 선(과 영역). 끌면 십자선과 점이 따라와요. 처음에는 왼쪽에서 그려져요 */
export function LineChart({ lines, ticks, picked, onPick, label, announce, domain = "zero" }: LineProps) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const p = usePresets();
  const m = useMotion();
  const gid = useId();
  const padL = domain === "fit" ? 52 : PAD_L;
  const n = lines[0].values.length;
  const all = lines.flatMap((l) => [...l.values]);
  const hi0 = Math.max(...all);
  const lo0 = Math.min(...all);
  const lo = domain === "zero" ? 0 : lo0 - (hi0 - lo0) * 0.2;
  const hi = domain === "zero" ? niceCeil(hi0) : hi0 + (hi0 - lo0) * 0.12;
  const plotW = w - padL - 8;
  const plotH = h - PAD_B - PAD_T;
  const X = (i: number) => padL + (n === 1 ? 0 : (i / (n - 1)) * plotW);
  const Y = (v: number) => PAD_T + plotH - ((v - lo) / (hi - lo || 1)) * plotH;
  const pts = (l: Line): Pt[] => l.values.map((v, i) => [X(i), Y(v)]);
  const scrub = useScrub<HTMLDivElement>((x) => onPick(clamp(Math.round(((x - padL) / plotW) * (n - 1)), 0, n - 1)), { leave: () => onPick(null) });
  return (
    <div ref={ref} className="h-ch relative min-h-0 flex-1" role="group" tabIndex={0} aria-label={label} onKeyDown={pickByKeys(n, picked, (i) => onPick(i))} {...scrub}>
      {plotW > 0 ? (
        <svg width={w} height={h} className="absolute inset-0" aria-hidden>
          <defs>
            {lines.map((l) => (
              <linearGradient key={l.key} id={`${gid}${l.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" style={{ stopColor: toneVar(l.tone) }} stopOpacity={0.34} />
                <stop offset="1" style={{ stopColor: toneVar(l.tone) }} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          {[0, 0.5, 1].map((t) => (
            <g key={t}>
              <line className="h-ch-grid" x1={padL} x2={w - 8} y1={Y(lo + (hi - lo) * t)} y2={Y(lo + (hi - lo) * t)} />
              <text className="h-ch-axis tabular" x={padL - 8} y={Y(lo + (hi - lo) * t)} textAnchor="end" dominantBaseline="middle">
                {domain === "fit" ? Math.round(lo + (hi - lo) * t).toLocaleString("ko-KR") : compactNum(lo + (hi - lo) * t)}
              </text>
            </g>
          ))}
          {lines.map((l, i) => (
            <g key={l.key}>
              {l.area ? <path d={curveFloor(pts(l), Y(lo))} fill={`url(#${gid}${l.key})`} /> : null}
              {l.dashed ? (
                <motion.path
                  d={curveThrough(pts(l))}
                  fill="none"
                  stroke={toneVar(l.tone)}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray="5 5"
                  initial={m.off ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: m.d3, delay: m.d3 }}
                />
              ) : (
                <motion.path d={curveThrough(pts(l))} fill="none" stroke={toneVar(l.tone)} strokeWidth={2.5} className="h-ch-line" strokeLinecap="round" strokeLinejoin="round" {...p.draw(i)} />
              )}
            </g>
          ))}
          {ticks.map((t) => (
            <text key={t.text} className="h-ch-axis tabular" x={padL + t.at * plotW} y={h - 4} textAnchor={t.at === 0 ? "start" : t.at === 1 ? "end" : "middle"}>
              {t.text}
            </text>
          ))}
          {picked !== null ? (
            <g>
              <line x1={X(picked)} x2={X(picked)} y1={PAD_T} y2={PAD_T + plotH} stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="3 3" />
              {lines.map((l) => (
                <circle key={l.key} cx={X(picked)} cy={Y(l.values[picked])} r={5} fill="var(--surface-raised)" stroke={toneVar(l.tone)} strokeWidth={2.5} />
              ))}
            </g>
          ) : null}
        </svg>
      ) : null}
      <SrLive>{announce}</SrLive>
    </div>
  );
}

/** 위에서 아래로 옅어지는 알약 막대. 값이 바뀌면 막대가 따라 자라요 */
export function FadeBars({ values, tone, picked, onPick, label, announce }: { values: readonly number[]; tone: Tone; picked: number | null; onPick: (i: number | null) => void; label: string; announce?: string }) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const gid = useId();
  const target = useMemo(() => [...values], [values]);
  const shown = useTweenList(target, true);
  const n = values.length;
  const max = niceCeil(Math.max(...values));
  const plotH = h - 4;
  const slot = w / n;
  const bw = clamp(slot * 0.56, 4, 14);
  const scrub = useScrub<HTMLDivElement>((x) => onPick(clamp(Math.floor(x / slot), 0, n - 1)), { leave: () => onPick(null) });
  return (
    <div ref={ref} className="h-ch relative min-h-0 flex-1" role="group" tabIndex={0} aria-label={label} onKeyDown={pickByKeys(n, picked, (i) => onPick(i))} {...scrub}>
      {w > 0 ? (
        <svg width={w} height={h} className="absolute inset-0" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: toneVar(tone) }} stopOpacity={0.95} />
              <stop offset="1" style={{ stopColor: toneVar(tone) }} stopOpacity={0.06} />
            </linearGradient>
          </defs>
          {shown.map((v, i) => {
            const bh = Math.max(bw, (v / max) * plotH);
            return (
              <rect
                key={i}
                className="h-ch-fade"
                x={slot * i + (slot - bw) / 2}
                y={h - 2 - bh}
                width={bw}
                height={bh}
                rx={bw / 2}
                fill={`url(#${gid})`}
                opacity={picked === null || picked === i ? 1 : 0.35}
              />
            );
          })}
        </svg>
      ) : null}
      <SrLive>{announce}</SrLive>
    </div>
  );
}

export interface Candle {
  o: number;
  h: number;
  l: number;
  c: number;
}

/** 캔들. 오름은 속이 빈 봉(오름색 테두리), 내림은 속이 찬 봉(내림색)이라 색을 못 봐도 구분돼요 */
export function CandleChart({ candles, picked, onPick, label, announce }: { candles: readonly Candle[]; picked: number | null; onPick: (i: number | null) => void; label: string; announce?: string }) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const n = candles.length;
  const hi0 = Math.max(...candles.map((c) => c.h));
  const lo0 = Math.min(...candles.map((c) => c.l));
  const pad = (hi0 - lo0) * 0.1;
  const hi = hi0 + pad;
  const lo = lo0 - pad;
  const padR = 56;
  const plotW = w - padR;
  const plotH = h - PAD_B - PAD_T;
  const slot = plotW / n;
  const bw = clamp(slot * 0.62, 4, 14);
  const Y = (v: number) => PAD_T + plotH - ((v - lo) / (hi - lo || 1)) * plotH;
  const last = candles[n - 1];
  const fmt = (v: number) => v.toLocaleString("ko-KR", { maximumFractionDigits: 0 });
  const scrub = useScrub<HTMLDivElement>((x) => onPick(clamp(Math.floor(x / slot), 0, n - 1)), { leave: () => onPick(null) });
  return (
    <div ref={ref} className="h-ch relative min-h-0 flex-1" role="group" tabIndex={0} aria-label={label} onKeyDown={pickByKeys(n, picked, (i) => onPick(i))} {...scrub}>
      {plotW > 0 ? (
        <svg width={w} height={h} className="absolute inset-0" aria-hidden>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line className="h-ch-grid" x1={0} x2={plotW} y1={Y(lo + (hi - lo) * t)} y2={Y(lo + (hi - lo) * t)} />
              <text className="h-ch-axis tabular" x={w - 2} y={Y(lo + (hi - lo) * t)} textAnchor="end" dominantBaseline="middle">
                {fmt(lo + (hi - lo) * t)}
              </text>
            </g>
          ))}
          {picked !== null ? <rect x={slot * picked} y={PAD_T} width={slot} height={plotH} fill="var(--accent-soft)" opacity={0.7} /> : null}
          {candles.map((c, i) => {
            const up = c.c >= c.o;
            const color = up ? "var(--trend-up)" : "var(--trend-down)";
            const cx = slot * i + slot / 2;
            const yt = Y(Math.max(c.o, c.c));
            const yb = Y(Math.min(c.o, c.c));
            return (
              <g key={i}>
                <line x1={cx} x2={cx} y1={Y(c.h)} y2={Y(c.l)} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
                <rect x={cx - bw / 2} y={yt} width={bw} height={Math.max(2, yb - yt)} rx={2} fill={up ? "var(--surface-raised)" : color} stroke={color} strokeWidth={1.5} />
              </g>
            );
          })}
          <line x1={0} x2={plotW} y1={Y(last.c)} y2={Y(last.c)} stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="2 4" />
          <rect x={w - 52} y={Y(last.c) - 10} width={52} height={20} rx={6} fill="var(--text-default)" />
          <text className="tabular" x={w - 26} y={Y(last.c)} textAnchor="middle" dominantBaseline="middle" fontSize={12} fill="var(--surface-raised)" style={{ fontVariantNumeric: "tabular-nums" }}>
            {fmt(last.c)}
          </text>
        </svg>
      ) : null}
      <SrLive>{announce}</SrLive>
    </div>
  );
}

/** 작은 칸용 스파크라인. 마지막 점에 숨 쉬는 점을 달아요 */
export function Sparkline({ values, tone = 1, label }: { values: readonly number[]; tone?: Tone; label: string }) {
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const gid = useId();
  const target = useMemo(() => [...values], [values]);
  const shown = useTweenList(target);
  const hi = Math.max(...shown);
  const lo = Math.min(...shown);
  const pts: Pt[] = shown.map((v, i) => [(i / (shown.length - 1)) * (w - 8), 6 + (1 - (v - lo) / (hi - lo || 1)) * (h - 12)]);
  const end = pts[pts.length - 1];
  return (
    <div ref={ref} className="relative min-h-0 flex-1" role="img" aria-label={label}>
      {w > 0 ? (
        <svg width={w} height={h} className="absolute inset-0 overflow-visible" aria-hidden>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: toneVar(tone) }} stopOpacity={0.28} />
              <stop offset="1" style={{ stopColor: toneVar(tone) }} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={curveFloor(pts, h)} fill={`url(#${gid})`} />
          <path d={curveThrough(pts)} fill="none" stroke={toneVar(tone)} strokeWidth={2.5} className="h-ch-line" strokeLinecap="round" strokeLinejoin="round" />
          <circle className="h-ch-pulse" cx={end[0]} cy={end[1]} r={4} fill={toneVar(tone)} />
          <circle cx={end[0]} cy={end[1]} r={4} fill={toneVar(tone)} stroke="var(--surface-raised)" strokeWidth={2} />
        </svg>
      ) : null}
    </div>
  );
}
