import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type SliderMark = { value: number; label: string };

type Scale = { min: number; max: number; step: number };

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const snap = (v: number, { min, max, step }: Scale) => clamp(Math.round((v - min) / step) * step + min, min, max);
const pct = (v: number, { min, max }: Scale) => ((v - min) / (max - min)) * 100;

/** 키보드 이동량. 방향키는 한 칸, PageUp/Down 은 열 칸, Home/End 는 양 끝 */
function keyDelta(e: KeyboardEvent, s: Scale): number | "min" | "max" | null {
  switch (e.key) {
    case "ArrowRight":
    case "ArrowUp":
      return s.step;
    case "ArrowLeft":
    case "ArrowDown":
      return -s.step;
    case "PageUp":
      return s.step * 10;
    case "PageDown":
      return -s.step * 10;
    case "Home":
      return "min";
    case "End":
      return "max";
    default:
      return null;
  }
}

function Marks({ marks, scale }: { marks: SliderMark[]; scale: Scale }) {
  return (
    <div className="h-slider-marks" aria-hidden>
      {marks.map((k) => (
        <span key={k.value} className="h-slider-mark tabular" style={{ left: `${pct(k.value, scale)}%` }}>
          {k.label}
        </span>
      ))}
    </div>
  );
}

/**
 * 값 하나를 고르는 슬라이더. 막대 어디든 누르면 그 자리로 가고 끌어서 맞춰요.
 * 방향키로 한 칸, PageUp/Down 으로 열 칸, Home/End 로 양 끝으로 가요.
 * 눈에 보이는 손잡이는 24px 이지만 슬라이더 영역 높이는 44px 예요.
 */
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  format,
  marks,
  tone = "accent",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  /** 스크린 리더가 읽는 값 글자 */
  format?: (v: number) => string;
  marks?: SliderMark[];
  tone?: "accent" | "series";
}) {
  const s: Scale = { min, max, step };
  const rail = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const at = (x: number) => {
    const r = rail.current!.getBoundingClientRect();
    return snap(min + ((x - r.left) / r.width) * (max - min), s);
  };
  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(true);
    thumb.current?.focus();
    onChange(at(e.clientX));
  };
  const move = (e: PointerEvent) => drag && onChange(at(e.clientX));
  const key = (e: KeyboardEvent) => {
    const d = keyDelta(e, s);
    if (d === null) return;
    e.preventDefault();
    onChange(d === "min" ? min : d === "max" ? max : snap(value + d, s));
  };
  return (
    <div className="h-slider" data-tone={tone} data-drag={drag ? "true" : "false"} onPointerDown={down} onPointerMove={move} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}>
      <div ref={rail} className="h-slider-rail">
        <div className="h-slider-fill" style={{ width: `${pct(value, s)}%` }} />
        <div ref={thumb} role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format?.(value)} className="h-slider-thumb" style={{ left: `${pct(value, s)}%` }} onKeyDown={key} />
      </div>
      {marks ? <Marks marks={marks} scale={s} /> : null}
    </div>
  );
}

/** 두 손잡이로 범위를 고르는 슬라이더. 손잡이는 서로를 넘지 못하고, 가까운 손잡이가 눌린 자리로 와요 */
export function RangeSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  format,
  marks,
}: {
  value: [number, number];
  onChange: (v: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  format?: (v: number) => string;
  marks?: SliderMark[];
}) {
  const s: Scale = { min, max, step };
  const rail = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLDivElement | null)[]>([]);
  const [drag, setDrag] = useState<0 | 1 | null>(null);
  const set = (i: 0 | 1, v: number) => onChange(i === 0 ? [clamp(v, min, value[1] - step), value[1]] : [value[0], clamp(v, value[0] + step, max)]);
  const at = (x: number) => {
    const r = rail.current!.getBoundingClientRect();
    return snap(min + ((x - r.left) / r.width) * (max - min), s);
  };
  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const v = at(e.clientX);
    const dl = Math.abs(v - value[0]);
    const dh = Math.abs(v - value[1]);
    const i: 0 | 1 = dl === dh ? (v < value[0] ? 0 : 1) : dl < dh ? 0 : 1;
    setDrag(i);
    thumbs.current[i]?.focus();
    set(i, v);
  };
  const move = (e: PointerEvent) => drag !== null && set(drag, at(e.clientX));
  const key = (e: KeyboardEvent, i: 0 | 1) => {
    const d = keyDelta(e, s);
    if (d === null) return;
    e.preventDefault();
    set(i, d === "min" ? min : d === "max" ? max : value[i] + d);
  };
  const names = [`${label} 최소`, `${label} 최대`];
  return (
    <div className="h-slider" data-drag={drag !== null ? "true" : "false"} onPointerDown={down} onPointerMove={move} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
      <div ref={rail} className="h-slider-rail">
        <div className="h-slider-fill" style={{ left: `${pct(value[0], s)}%`, width: `${pct(value[1], s) - pct(value[0], s)}%` }} />
        {([0, 1] as const).map((i) => (
          <div
            key={i}
            ref={(el) => {
              thumbs.current[i] = el;
            }}
            role="slider"
            tabIndex={0}
            aria-label={names[i]}
            aria-valuemin={i === 0 ? min : value[0] + step}
            aria-valuemax={i === 0 ? value[1] - step : max}
            aria-valuenow={value[i]}
            aria-valuetext={format?.(value[i])}
            className="h-slider-thumb"
            data-active={drag === i ? "true" : undefined}
            style={{ left: `${pct(value[i], s)}%` }}
            onKeyDown={(e) => key(e, i)}
          />
        ))}
      </div>
      {marks ? <Marks marks={marks} scale={s} /> : null}
    </div>
  );
}
