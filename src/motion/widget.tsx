import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useState } from "react";
import { cn } from "@/ui/kit/lib/utils";
import { BorderBeam, type BorderBeamProps } from "@/ui/kit/ui/border-beam";
import { Card } from "@/ui/kit/ui/card";
import { GlowEffect, type GlowEffectProps } from "./glow-effect";
import { InspectBadge } from "./inspect";

/** iOS widget families: small 1×1, medium 2×1, large 2×2, extra-large 4×2. */
export type WidgetSize = "small" | "medium" | "large" | "xlarge";

export const SPAN: Record<WidgetSize, string> = {
  small: "col-span-1 row-span-1",
  medium: "col-span-2 row-span-1",
  large: "col-span-2 row-span-2",
  xlarge: "col-span-2 sm:col-span-4 row-span-2",
};

export interface WidgetProps {
  size: WidgetSize;
  /** Position in the grid, used to stagger the entrance. */
  index?: number;
  /** Glow behind the widget while hovered. `true` uses the default spectrum. */
  glow?: boolean | Omit<GlowEffectProps, "active">;
  /** Forces the glow on, regardless of hover (for live events). */
  glowActive?: boolean;
  /** Presses down on tap. Off for widgets whose children are controls. */
  pressable?: boolean;
  onPress?: () => void;
  /** Replaces the surface fill, for full-bleed tinted widgets. */
  surfaceClassName?: string;
  className?: string;
  label?: string;
  /** A light that runs the widget's edge, for live or highlighted states. */
  beam?: boolean | Omit<BorderBeamProps, "children">;
  children: ReactNode;
}

/**
 * 위젯의 모서리. 표면, 빔, 글로우가 모두 같은 모서리를 따라간다.
 * 값은 모서리 다이얼에서 온다 (--widget-radius = 버튼 모서리의 두 배).
 * corner-shape 를 지원하면 같은 크기로 보이게 반지름을 키운다.
 */
const WIDGET_CORNER = cn(
  "corner-squircle",
  "rounded-[var(--widget-radius)]",
  "supports-[corner-shape:squircle]:rounded-[calc(var(--widget-radius)*1.45)]",
);

function MaybeBeam({ beam, children }: { beam?: WidgetProps["beam"]; children: ReactNode }) {
  if (!beam) return <>{children}</>;
  const props = typeof beam === "object" ? beam : {};
  return (
    <BorderBeam {...props} className={cn(WIDGET_CORNER, props.className)}>
      {children}
    </BorderBeam>
  );
}

/**
 * 위젯 껍데기. 테두리 없는 카드를 motion 래퍼가 감싸고,
 * 등장, 호버 때 떠오름, 눌림, 글로우를 맡는다.
 */
export function Widget({
  size,
  index = 0,
  glow,
  glowActive,
  pressable = false,
  onPress,
  surfaceClassName,
  className,
  label,
  beam,
  children,
}: WidgetProps) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  // The stagger delay is for the entrance only; once it has landed, settling back
  // from a hover or a press must start at once.
  const [landed, setLanded] = useState(false);
  const glowProps = typeof glow === "object" ? glow : {};

  return (
    <motion.article
      aria-label={label}
      className={cn(
        "relative isolate min-h-0 min-w-0",
        SPAN[size],
        className,
      )}
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.97, filter: "blur(6px)" }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        // A lingering `filter` keeps the widget on its own compositing layer,
        // which softens its edge; drop it once the entrance lands.
        transitionEnd: { filter: "none" },
        // The stagger belongs to the entrance alone. As the component's default
        // transition it also delayed the hover lift and the press by up to 0.3 s.
        transition: { delay: landed ? 0 : 0.06 * index, type: "spring", stiffness: 260, damping: 26 },
      }}
      onAnimationComplete={() => setLanded(true)}
      // No `layout`: cells never move (placeholders hold their size), and a layout
      // node re-measures the grid on every re-render, i.e. on every live tick.
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      whileHover={reduce ? undefined : { y: -3 }}
      whileTap={pressable && !reduce ? { scale: 0.97 } : undefined}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={onPress}
      style={{ cursor: pressable ? "pointer" : undefined }}
    >
      <InspectBadge visible={hovered} />
      {glow ? (
        <GlowEffect
          {...glowProps}
          className={WIDGET_CORNER}
          active={glowActive ?? hovered}
        />
      ) : null}
      <MaybeBeam beam={beam}>
      <Card
        variant="borderless"
        className={cn(
          "h-full overflow-hidden bg-widget-surface",
          WIDGET_CORNER,
          "ring-1 ring-widget-ring ring-inset",
          surfaceClassName,
        )}
        classNames={{ body: "h-full" }}
        styles={{ body: { padding: 0 } }}
      >
        <div className="relative flex h-full flex-col p-[var(--widget-pad)]">{children}</div>
      </Card>
      </MaybeBeam>
    </motion.article>
  );
}

/** 머리줄 아이콘 칩의 색. `series-1`..`series-6` 이름이나 CSS 색 값을 받는다. */
const chipFill = (tint: string) => {
  const n = /^series-([1-6])$/.exec(tint)?.[1];
  return n ? `var(--series-${n})` : tint;
};

/** 위젯 맨 위 줄: 색 칩 아이콘과 이름. 다크에서는 칩이 밝아져 글리프를 어둡게 쓴다. */
export function WidgetHeader({
  icon,
  title,
  subtitle,
  tint = "var(--accent-default)",
  extra,
}: {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  tint?: string;
  extra?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      {icon ? (
        <span
          className="grid size-7 shrink-0 place-items-center rounded-full text-[16px] text-white dark:text-canvas"
          style={{ background: chipFill(tint) }}
        >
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
