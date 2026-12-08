import { useReducedMotion, type Transition } from "motion/react";
import { useMemo } from "react";
import type { Motion } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";

type Bezier = [number, number, number, number];

/** 모션 다이얼(off, calm, lively)을 코드에서 쓰기 좋게 풀어 둔 값. 시간은 모두 초 단위예요. */
export interface MotionValues {
  level: Motion;
  /** 다이얼이 off 이거나 시스템이 동작 줄이기를 켠 상태. 움직임을 모두 끈다 */
  off: boolean;
  d1: number;
  d2: number;
  d3: number;
  /** 숫자가 굴러가는 시간 */
  roll: number;
  ease: Bezier;
  /** 칸 사이에 두는 시차 */
  stagger: number;
  spring: { enter: Transition; press: Transition; settle: Transition };
}

const SPRING: Record<Exclude<Motion, "off">, MotionValues["spring"]> = {
  calm: {
    enter: { type: "spring", stiffness: 310, damping: 30 },
    press: { type: "spring", stiffness: 520, damping: 34 },
    settle: { type: "spring", stiffness: 370, damping: 32 },
  },
  lively: {
    enter: { type: "spring", stiffness: 300, damping: 19 },
    press: { type: "spring", stiffness: 480, damping: 20 },
    settle: { type: "spring", stiffness: 340, damping: 22 },
  },
};
const NONE: Transition = { duration: 0 };
const STAGGER: Record<Motion, number> = { off: 0, calm: 0.05, lively: 0.07 };

function bezier(css: string): Bezier {
  const n = /cubic-bezier\(([^)]+)\)/.exec(css)?.[1].split(",").map(Number);
  return n && n.length === 4 && n.every(Number.isFinite) ? (n as Bezier) : [0.2, 0, 0, 1];
}

/** 토큰의 시간과 스프링. 이 값을 거치면 다이얼과 시스템 설정이 모든 움직임에 같이 걸려요. */
export function useMotion(): MotionValues {
  const { tokens } = useTokens();
  const reduced = useReducedMotion();
  const m = tokens.motion;
  return useMemo(() => {
    const off = m.level === "off" || !!reduced;
    const level = off ? "off" : m.level;
    return {
      level,
      off,
      d1: off ? 0 : m.d1 / 1000,
      d2: off ? 0 : m.d2 / 1000,
      d3: off ? 0 : m.d3 / 1000,
      roll: off ? 0 : m.roll / 1000,
      ease: bezier(m.ease),
      stagger: STAGGER[level],
      spring: level === "off" ? { enter: NONE, press: NONE, settle: NONE } : SPRING[level],
    };
  }, [m, reduced]);
}
