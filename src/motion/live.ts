import { useEffect, useRef, useState, type RefObject } from "react";
import { useMotion } from "./tokens";

export interface LiveOptions {
  /** 이 요소가 화면 밖이면 멈춘다. 주지 않으면 탭이 보이는 동안 계속 돈다 */
  ref?: RefObject<Element | null>;
  /** true 면 멈춘다 */
  paused?: boolean;
}

/** 화면에 보이는지. ref 가 없으면 늘 true. */
function useVisible(ref?: RefObject<Element | null>): boolean {
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = ref?.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return seen;
}

/** 탭이 보이는지 */
function usePageVisible(): boolean {
  const [on, setOn] = useState(() => typeof document === "undefined" || !document.hidden);
  useEffect(() => {
    const f = () => setOn(!document.hidden);
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  return on;
}

/**
 * ms 마다 tick 을 부른다. 화면 밖이거나, 탭이 숨었거나, 모션이 꺼졌거나
 * 동작 줄이기를 켰으면 멈추고, 다시 보이면 이어서 돈다.
 */
export function useTicker(tick: () => void, ms: number, { ref, paused = false }: LiveOptions = {}): void {
  const { off } = useMotion();
  const seen = useVisible(ref);
  const page = usePageVisible();
  const latest = useRef(tick);
  latest.current = tick;
  const run = !off && !paused && seen && page;
  useEffect(() => {
    if (!run) return;
    const id = window.setInterval(() => latest.current(), ms);
    return () => window.clearInterval(id);
  }, [run, ms]);
}

/**
 * 값 목록이 주기마다 바뀌는 상태. step 이 지금 목록으로 다음 목록을 만들어 돌려줘요.
 * (예: 마지막 값 근처로 새 점을 더하고 맨 앞을 버리기)
 */
export function useLiveSeries<T>(initial: T[] | (() => T[]), step: (prev: T[], n: number) => T[], ms: number, opts?: LiveOptions): T[] {
  const [series, setSeries] = useState(initial);
  const n = useRef(0);
  useTicker(() => setSeries((prev) => step(prev, ++n.current)), ms, opts);
  return series;
}

/** value 를 ±pct(비율) 안에서 흔든다. 숫자 하나를 살아 있게 할 때 */
export function jitter(value: number, pct = 0.01, rnd: () => number = Math.random): number {
  return value * (1 + (rnd() * 2 - 1) * pct);
}
