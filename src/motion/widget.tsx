import { useState, type CSSProperties, type ReactNode } from "react";
// 공통 조각
import { cn } from "@/ui/cn";
import { InspectBadge } from "./inspect";
import { type GlowEffectProps, GlowEffect } from "./glow-effect";
import { useMotion } from "./tokens";
import { motion } from "motion/react";

/** 격자에서 차지하는 칸. 작게 1x1, 중간 2x1, 크게 2x2, 아주 크게 4x2 */
export type WidgetSize = "xlarge" | "large" | "medium" | "small";

export const SPAN: Readonly<Record<WidgetSize, string>> = {
  xlarge: "col-span-2 sm:col-span-4 row-span-2",
  large: "col-span-2 row-span-2",
  medium: "col-span-2 row-span-1",
  small: "col-span-1 row-span-1",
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
  index?: number;
  /** 올렸을 때 뒤에서 번지는 빛. true 면 기본 색 띠 */
  glow?: boolean | Omit<GlowEffectProps, "active">;
  /** 올리지 않아도 빛을 켜 둔다. 실시간 상태용 */
  glowActive?: boolean;
  /** 안에 단추가 있는 위젯은 끄고, 통째로 눌리는 위젯만 켠다 */
  pressable?: boolean;
  onPress?: () => void;
  label?: string;
  className?: string;
  /** 면의 바탕색을 바꿀 때 */
  surfaceClassName?: string;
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
export function Widget(props: WidgetProps) {
  const { size, children, label, beam, glow, glowActive, index = 0, pressable = false, onPress, surfaceClassName, className } = props;
  const m = useMotion();
  const [hovered, setHovered] = useState(false);
  // 시차는 처음 들어올 때만. 한 번 자리 잡은 뒤의 올림과 눌림은 바로 반응해야 한다
  const [settled, setSettled] = useState(false);
  const beamOpts: WidgetBeam = beam && beam !== true ? beam : {};

  return (
    <motion.article
      aria-label={label}
      className={cn("relative isolate min-h-0 min-w-0", SPAN[size], pressable && "cursor-pointer", className)}
      initial={m.off ? false : { filter: "blur(6px)", opacity: 0, scale: 0.97, y: 18 }}
      animate={{
        y: 0,
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
        // 남아 있는 filter 는 위젯을 따로 합성해 가장자리가 흐려져요
        transitionEnd: { filter: "none" },
        transition: { ...m.spring.enter, delay: settled ? 0 : m.stagger * 1.2 * index },
      }}
      transition={m.spring.press}
      whileTap={!m.off && pressable ? { scale: 0.97 } : undefined}
      whileHover={m.off ? undefined : { y: -3 }}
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

/** 칩 색. series-1 부터 6 까지의 이름이나 CSS 색 값 */
function chipColor(tint: string): string {
  const n = /^series-([1-6])$/.exec(tint)?.[1];
  return n ? `var(--series-${n})` : tint;
}

/** 위젯 맨 윗줄. 색 칩 아이콘과 이름, 오른쪽 덧붙임. 다크에서는 칩이 밝아서 글리프를 어둡게 쓴다. */
export function WidgetHeader({ title, subtitle, icon, extra, tint = "var(--accent-default)" }: { title: ReactNode; subtitle?: ReactNode; icon?: ReactNode; extra?: ReactNode; tint?: string }) {
  return (
    <div className="flex gap-2 items-start">
      {icon ? (
        <span className="size-7 shrink-0 grid place-items-center rounded-full text-[16px] text-white dark:text-canvas" style={{ background: chipColor(tint) }}>
          {icon}
        </span>
      ) : null}
      <div className="flex-1 min-w-0 leading-tight">
        <div className="truncate text-[14px] text-heading font-semibold">{title}</div>
        {subtitle ? <div className="truncate text-[12px] text-tertiary">{subtitle}</div> : null}
      </div>
      {extra}
    </div>
  );
}
