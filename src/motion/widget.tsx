import { motion } from "motion/react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/ui/cn";
import { GlowEffect, type GlowEffectProps } from "./glow-effect";
import { InspectBadge } from "./inspect";
import { useMotion } from "./tokens";

/** 위젯 크기. 격자 칸 수로 small 1x1, medium 2x1, large 2x2, xlarge 4x2 */
export type WidgetSize = "small" | "medium" | "large" | "xlarge";

export const SPAN: Record<WidgetSize, string> = {
  small: "col-span-1 row-span-1",
  medium: "col-span-2 row-span-1",
  large: "col-span-2 row-span-2",
  xlarge: "col-span-2 sm:col-span-4 row-span-2",
};

/** 테두리를 따라 도는 빛의 옵션 */
export interface WidgetBeam {
  /** 빛의 색. 기본은 브랜드 색 */
  color?: string;
  /** 한 바퀴 초 */
  duration?: number;
  /** 반대로 돈다 */
  reverse?: boolean;
}

export interface WidgetProps {
  size: WidgetSize;
  /** 격자에서의 차례. 등장 시차에 써요 */
  index?: number;
  /** 올렸을 때 뒤에서 번지는 빛. true 면 기본 색 띠 */
  glow?: boolean | Omit<GlowEffectProps, "active">;
  /** 올리지 않아도 빛을 켜 둔다. 실시간 상태용 */
  glowActive?: boolean;
  /** 누르면 눌린다. 안에 단추가 있는 위젯은 끈다 */
  pressable?: boolean;
  onPress?: () => void;
  /** 바탕색 클래스 덮어쓰기 */
  surfaceClassName?: string;
  className?: string;
  label?: string;
  /** 테두리를 따라 도는 빛. 실시간이거나 눈에 띄어야 할 때 */
  beam?: boolean | WidgetBeam;
  children: ReactNode;
}

/** 위젯의 모서리. 면, 빛, 번짐이 같은 모서리를 따른다. 값은 --widget-radius 에서 와요. */
const CORNER = cn(
  "corner-squircle rounded-[var(--widget-radius)]",
  "supports-[corner-shape:squircle]:rounded-[calc(var(--widget-radius)*1.45)]",
);

/** 위젯 한 칸. 등장, 올림, 눌림, 빛을 맡고 값은 모션 토큰을 따른다. */
export function Widget({ size, index = 0, glow, glowActive, pressable = false, onPress, surfaceClassName, className, label, beam, children }: WidgetProps) {
  const m = useMotion();
  const [hovered, setHovered] = useState(false);
  // 시차는 처음 들어올 때만. 한 번 자리 잡은 뒤의 올림과 눌림은 바로 반응해야 한다
  const [settled, setSettled] = useState(false);
  const beamOpts: WidgetBeam = typeof beam === "object" ? beam : {};

  return (
    <motion.article
      aria-label={label}
      className={cn("relative isolate min-h-0 min-w-0", SPAN[size], className)}
      style={{ cursor: pressable ? "pointer" : undefined }}
      initial={m.off ? false : { opacity: 0, y: 18, scale: 0.97, filter: "blur(6px)" }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        // 남아 있는 filter 는 위젯을 따로 합성해 가장자리가 흐려져요
        transitionEnd: { filter: "none" },
        transition: { ...m.spring.enter, delay: settled ? 0 : m.stagger * 1.2 * index },
      }}
      transition={m.spring.press}
      whileHover={m.off ? undefined : { y: -3 }}
      whileTap={pressable && !m.off ? { scale: 0.97 } : undefined}
      onAnimationComplete={() => setSettled(true)}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={onPress}
    >
      <InspectBadge visible={hovered} />
      {glow ? <GlowEffect {...(typeof glow === "object" ? glow : {})} className={CORNER} active={glowActive ?? hovered} /> : null}
      <div className={cn("h-full overflow-hidden bg-widget-surface ring-1 ring-widget-ring ring-inset", CORNER, surfaceClassName)}>
        <div className="relative flex h-full flex-col p-[var(--widget-pad)]">{children}</div>
      </div>
      {beam ? (
        <span
          aria-hidden
          className={cn("widget-beam", CORNER)}
          data-reverse={beamOpts.reverse ? "true" : undefined}
          style={{ "--beam-color": beamOpts.color, "--beam-duration": `${beamOpts.duration ?? 4}s` } as CSSProperties}
        />
      ) : null}
    </motion.article>
  );
}

/** 머리줄 아이콘 칩의 색. series-1..6 이름이나 CSS 색 값을 받는다. */
function chipColor(tint: string): string {
  const n = /^series-([1-6])$/.exec(tint)?.[1];
  return n ? `var(--series-${n})` : tint;
}

/** 위젯 맨 위 줄: 색 칩 아이콘, 이름, 오른쪽 덧붙임. 다크에서는 칩이 밝아 글리프를 어둡게 쓴다. */
export function WidgetHeader({ icon, title, subtitle, tint = "var(--accent-default)", extra }: { icon?: ReactNode; title: ReactNode; subtitle?: ReactNode; tint?: string; extra?: ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      {icon ? (
        <span className="grid size-7 shrink-0 place-items-center rounded-full text-[16px] text-white dark:text-canvas" style={{ background: chipColor(tint) }}>
          {icon}
        </span>
      ) : null}
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[14px] font-semibold text-heading">{title}</div>
        {subtitle ? <div className="truncate text-[12px] text-tertiary">{subtitle}</div> : null}
      </div>
      {extra}
    </div>
  );
}
