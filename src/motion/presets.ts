import type { TargetAndTransition, Transition, Variants } from "motion/react";
import { useMemo } from "react";
import { useMotion } from "./tokens";

/** motion 컴포넌트에 펼쳐 쓰는 값 묶음. 시간과 스프링은 모두 모션 토큰에서 와요. */
export interface MotionPresets {
  /** 누름 반응: <motion.button {...p.press} /> */
  press: { whileTap?: TargetAndTransition; transition: Transition };
  /** 올림 반응: 위로 살짝 뜬다 */
  lift: { whileHover?: TargetAndTransition; transition: Transition };
  /** 누름과 올림을 같이 */
  tactile: { whileTap?: TargetAndTransition; whileHover?: TargetAndTransition; transition: Transition };
  /** 보일 때 차례로 들어오는 묶음. 부모에 reveal.parent, 자식에 reveal.child */
  reveal: { parent: Variants; child: Variants; initial: "hidden" | false; animate: "shown"; viewport?: undefined };
  /** i 번째 칸 하나만 시차를 두고 들어올 때: <motion.div {...p.enter(i)} /> */
  enter: (index?: number) => { initial: TargetAndTransition | false; animate: TargetAndTransition; transition: Transition };
  /** SVG path 를 그려 나간다: <motion.path {...p.draw(i)} /> */
  draw: (index?: number) => { initial: TargetAndTransition | false; animate: TargetAndTransition; transition: Transition };
  /** 늘어나는 SVG(preserveAspectRatio="none" + non-scaling-stroke) 선을 왼쪽부터 드러낸다. draw 는 점선 길이가 화면 좌표와 어긋나 선이 끊겨 보여서 이걸 쓴다 */
  sweep: (index?: number) => { initial: TargetAndTransition | false; animate: TargetAndTransition; transition: Transition };
  /** AnimatePresence 안에서 나타나고 사라지는 항목 */
  presence: { initial: TargetAndTransition | false; animate: TargetAndTransition; exit: TargetAndTransition; transition: Transition };
  /** 목록 재정렬: <motion.li {...p.reorder} /> 의 key 가 같은 채로 순서만 바뀌면 자리를 옮겨 간다 */
  reorder: { layout: "position" | false; transition: Transition };
}

/** 누름, 올림, 등장, 그리기, 상태 전환 프리셋. 모션이 꺼지면 모두 즉시 값으로 간다. */
export function usePresets(): MotionPresets {
  const m = useMotion();
  return useMemo(() => {
    const off = m.off;
    const item = (i: number) => ({ ...m.spring.enter, delay: m.stagger * i });
    return {
      press: { whileTap: off ? undefined : { scale: 0.96 }, transition: m.spring.press },
      lift: { whileHover: off ? undefined : { y: -3 }, transition: m.spring.press },
      tactile: { whileTap: off ? undefined : { scale: 0.96 }, whileHover: off ? undefined : { y: -2 }, transition: m.spring.press },
      reveal: {
        parent: { hidden: {}, shown: { transition: { staggerChildren: m.stagger, delayChildren: m.d1 } } },
        child: { hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0, transition: m.spring.enter } },
        initial: off ? false : "hidden",
        animate: "shown",
      },
      enter: (i = 0) => ({ initial: off ? false : { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: item(i) }),
      sweep: (i = 0) => ({
        initial: off ? false : { clipPath: "inset(-10% 100% -10% -10%)", opacity: 0 },
        animate: { clipPath: "inset(-10% -10% -10% -10%)", opacity: 1 },
        transition: { duration: m.d3 * 2, ease: m.ease, delay: m.stagger * i, opacity: { duration: m.d1 } },
      }),
      draw: (i = 0) => ({
        initial: off ? false : { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 },
        transition: { duration: m.d3 * 2, ease: m.ease, delay: m.stagger * i, opacity: { duration: m.d1 } },
      }),
      presence: {
        initial: off ? false : { opacity: 0, scale: 0.94, y: 6 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.94, y: -6 },
        transition: m.spring.enter,
      },
      reorder: { layout: off ? false : "position", transition: m.spring.settle },
    };
  }, [m]);
}
