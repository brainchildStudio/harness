import { cn } from "@/ui/cn";
import { motion } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";
import { useMotion } from "./tokens";

export interface GlowEffectProps {
  /** 한 바퀴를 이루는 색들 */
  colors?: string[];
  /** rotate 는 돌고, pulse 는 숨 쉬고, static 은 멈춰 있어요 */
  mode?: "static" | "pulse" | "rotate";
  /** 흐림 반경(px) */
  blur?: number;
  /** 한 바퀴 또는 한 숨의 초 */
  duration?: number;
  /** 켜짐. 꺼지면 서서히 사라지고 떼어 내요 */
  active?: boolean;
  /** 부모 밖으로 번지는 거리(px) */
  spread?: number;
  className?: string;
}

const SPECTRUM = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "var(--series-4)", "var(--series-5)"];
const FADE = [0.4, 0, 0.2, 1] as const;

/**
 * 카드 뒤에서 번지는 빛. 각도를 CSS 변수(--glow-angle, styles.css 에 등록)로 돌려서
 * 모서리가 둥근 상자 안에서 그라데이션이 돈다. 꺼진 동안에는 아예 그리지 않는다.
 */
export function GlowEffect({ colors = SPECTRUM, active = true, mode = "rotate", duration = 6, blur = 24, spread = 2, className }: GlowEffectProps) {
  const { off, ease } = useMotion();
  const [mounted, setMounted] = useState(active);
  useEffect(() => {
    if (active) setMounted(true);
  }, [active]);
  if (!active && !mounted) return null;

  const ring = [...colors, colors[0]].join(", ");
  const spin = mode === "rotate" && !off;
  const style: CSSProperties = {
    inset: -spread,
    willChange: "opacity, transform",
    background: `conic-gradient(from var(--glow-angle, 0deg), ${ring})`,
    filter: `blur(${Math.round(blur * 0.7)}px)`,
    animation: spin ? `glow-spin ${duration}s linear infinite` : undefined,
  };
  const pulse = mode === "pulse" && !off;
  const target = !active ? { scale: 0.96, opacity: 0 } : pulse ? { scale: [0.99, 1.01, 0.99], opacity: [0.2, 0.42, 0.2] } : { scale: 1, opacity: 0.4 };
  const transition = !active ? { duration: off ? 0 : 0.9, ease: FADE } : pulse ? { duration, repeat: Infinity, ease: "easeInOut" as const } : { duration: off ? 0 : 0.45, ease };

  return (
    <motion.div
      aria-hidden
      className={cn("pointer-events-none absolute -z-10", className)}
      style={style}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={target}
      transition={transition}
      onAnimationComplete={() => {
        if (!active) setMounted(false);
      }}
    />
  );
}
