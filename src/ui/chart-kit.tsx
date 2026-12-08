import { animate } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useMotion } from "@/motion";

/* 차트 공용 조각. 크기 재기, 경로 계산, 값 트윈, 포인터와 방향키 고르기.
 * 그림은 모두 픽셀 좌표 SVG 로 직접 그려요. */

export type Pt = readonly [number, number];
const TONES = [1, 2, 3, 4, 5, 6] as const;
export type Tone = (typeof TONES)[number];

/** 계열 색 변수 */
export const toneVar = (t: Tone) => `var(--series-${t})`;

/* ───── 크기 ───── */

/** 요소의 내용 크기(px). 크기가 바뀌면 다시 재요 */
export function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      const h = Math.round(e.contentRect.height);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box] as const;
}

/* ───── 경로 계산 ───── */

const r1 = (n: number) => Math.round(n * 10) / 10;
export const clamp = (n: number, lo: number, hi: number) => (n < lo ? lo : n > hi ? hi : n);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 원 위의 점. 0도는 위쪽이고 시계 방향으로 늘어요 */
export function onCircle(cx: number, cy: number, r: number, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

/** from 도에서 to 도까지 그리는 호 선(채움이 아니라 선). 둥근 끝은 strokeLinecap 으로 */
export function arcLine(cx: number, cy: number, r: number, from: number, to: number): string {
  const span = clamp(to - from, 0.01, 359.9);
  const [x0, y0] = onCircle(cx, cy, r, from);
  const [x1, y1] = onCircle(cx, cy, r, from + span);
  return `M${r1(x0)} ${r1(y0)}A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${r1(x1)} ${r1(y1)}`;
}

/** 둥근 끝이 튀어나온 만큼을 각도로 바꿔요(선 굵기의 절반 / 반지름) */
export const capDeg = (stroke: number, r: number) => ((stroke / 2 / r) * 180) / Math.PI;

/** 점들을 지나는 부드러운 곡선. 단조 보간이라 값 사이에서 출렁이지 않아요 */
export function curveThrough(pts: readonly Pt[]): string {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  const seg = pts.slice(1).map((q, k) => {
    const run = q[0] - pts[k][0];
    return run === 0 ? 0 : (q[1] - pts[k][1]) / run;
  });
  // 각 점의 기울기: 양옆 구간 기울기의 평균, 방향이 바뀌는 점은 평평하게
  const tan = pts.map((_, k) => {
    if (k === 0) return seg[0];
    if (k === n - 1) return seg[n - 2];
    return seg[k - 1] * seg[k] <= 0 ? 0 : (seg[k - 1] + seg[k]) / 2;
  });
  // 한 구간에서 기울기가 너무 커지면 줄여 출렁임을 막아요
  seg.forEach((sl, k) => {
    if (sl === 0) {
      tan[k] = 0;
      tan[k + 1] = 0;
      return;
    }
    const ra = tan[k] / sl;
    const rb = tan[k + 1] / sl;
    const mag = ra * ra + rb * rb;
    if (mag > 9) {
      const f = 3 / Math.sqrt(mag);
      tan[k] = f * ra * sl;
      tan[k + 1] = f * rb * sl;
    }
  });
  const head = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  const rest = seg.map((_, k) => {
    const [x0, y0] = pts[k];
    const [x1, y1] = pts[k + 1];
    const third = (x1 - x0) / 3;
    return `C${r1(x0 + third)} ${r1(y0 + tan[k] * third)} ${r1(x1 - third)} ${r1(y1 - tan[k + 1] * third)} ${r1(x1)} ${r1(y1)}`;
  });
  return head + rest.join("");
}

/** 곡선 아래를 baseline 까지 닫은 면 */
export function curveFloor(pts: readonly Pt[], baseline: number): string {
  if (pts.length < 2) return "";
  const last = pts[pts.length - 1];
  return `${curveThrough(pts)}L${r1(last[0])} ${r1(baseline)}L${r1(pts[0][0])} ${r1(baseline)}Z`;
}

/** 위쪽 모서리만 둥근 막대 */
export function pillarPath(x: number, y: number, w: number, h: number, r: number): string {
  if (h <= 0) return "";
  const k = Math.min(r, w / 2, h);
  return `M${r1(x)} ${r1(y + h)}V${r1(y + k)}Q${r1(x)} ${r1(y)} ${r1(x + k)} ${r1(y)}H${r1(x + w - k)}Q${r1(x + w)} ${r1(y)} ${r1(x + w)} ${r1(y + k)}V${r1(y + h)}Z`;
}

/** 눈금 상한을 보기 좋은 수로 올려요 */
export function niceCeil(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  const s = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return s * p;
}

const COMPACT = new Intl.NumberFormat("ko-KR", { notation: "compact", maximumFractionDigits: 1 });
/** 축 글자용 짧은 수 (12000 -> 1.2만) */
export const compactNum = (n: number) => COMPACT.format(n);

/** 같은 값을 n 개로 다시 뽑아요(선형). 길이가 다른 자료를 한 틀에서 바꿀 때 */
export function resample(values: readonly number[], n: number): number[] {
  if (values.length === 1) return Array.from({ length: n }, () => values[0]);
  const span = values.length - 1;
  return new Array(n).fill(0).map((_, i) => {
    const at = (i / (n - 1)) * span;
    const a = Math.floor(at);
    return lerp(values[a], values[Math.min(span, a + 1)], at - a);
  });
}

/* ───── 값 트윈 (모션 다이얼을 따라요) ───── */

/** 목표 값으로 부드럽게 따라가는 숫자. 처음에는 0 에서 시작해 목표까지 자라요 */
export function useTween(to: number, from = 0): number {
  const m = useMotion();
  const [v, setV] = useState(m.off ? to : from);
  const cur = useRef(v);
  useEffect(() => {
    if (m.off) {
      cur.current = to;
      setV(to);
      return;
    }
    const c = animate(cur.current, to, {
      duration: m.d3 * 1.6,
      ease: m.ease,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    return () => c.stop();
  }, [to, m.off, m.d3, m.ease]);
  return v;
}

/** 값 목록이 바뀌면 이전 모양에서 새 모양으로 이어서 바뀌는 목록. target 은 useMemo 로 안정시켜요.
 * rise 가 true 면 처음에 전부 0 에서 올라와요 */
export function useTweenList(target: number[], rise = false): number[] {
  const m = useMotion();
  const [shown, setShown] = useState<number[]>(() => (rise && !m.off ? target.map(() => 0) : target));
  const cur = useRef(shown);
  useEffect(() => {
    const from = cur.current;
    if (m.off) {
      cur.current = target;
      setShown(target);
      return;
    }
    const c = animate(0, 1, {
      duration: m.d3 * 1.2,
      ease: m.ease,
      onUpdate: (p) => {
        const next = target.map((t, i) => lerp(from[i] ?? from[from.length - 1] ?? 0, t, p));
        cur.current = next;
        setShown(next);
      },
    });
    return () => c.stop();
  }, [target, m.off, m.d3, m.ease]);
  return shown;
}

/* ───── 포인터와 방향키 ───── */

/** 포인터로 훑기. 마우스는 올리면(hover) 따라가고, 터치와 펜은 누른 채 끌 때만 따라가요 */
export function useScrub<E extends Element>(at: (x: number, y: number) => void, opts: { hover?: boolean; leave?: () => void } = {}) {
  const down = useRef(false);
  const { hover = true, leave } = opts;
  const pos = (e: PointerEvent<E>) => {
    const r = e.currentTarget.getBoundingClientRect();
    at(e.clientX - r.left, e.clientY - r.top);
  };
  return {
    onPointerDown: (e: PointerEvent<E>) => {
      down.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      pos(e);
    },
    onPointerMove: (e: PointerEvent<E>) => {
      if (down.current || (hover && e.pointerType === "mouse")) pos(e);
    },
    onPointerUp: () => {
      down.current = false;
    },
    onPointerCancel: () => {
      down.current = false;
    },
    onPointerLeave: (e: PointerEvent<E>) => {
      if (e.pointerType === "mouse" && !down.current) leave?.();
    },
  };
}

/** 방향키, Home, End 로 고르기 */
export function pickByKeys(count: number, cur: number | null, set: (i: number) => void) {
  return (e: KeyboardEvent) => {
    const fwd = e.key === "ArrowRight" || e.key === "ArrowUp";
    const back = e.key === "ArrowLeft" || e.key === "ArrowDown";
    const edge = e.key === "Home" ? 0 : e.key === "End" ? count - 1 : -1;
    if (!fwd && !back && edge < 0) return;
    e.preventDefault();
    if (edge >= 0) return set(edge);
    if (cur === null) return set(fwd ? 0 : count - 1);
    set(clamp(cur + (fwd ? 1 : -1), 0, count - 1));
  };
}

/** 화면 낭독기용 값 안내. 눈에는 보이지 않아요 */
export function SrLive({ children }: { children: ReactNode }) {
  return (
    <span className="sr-only" aria-live="polite" aria-atomic="true">
      {children}
    </span>
  );
}

/** 늘 같은 순서로 같은 값을 만드는 수열(0 이상 1 미만). 지어낸 자료용 */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
