import type { ReactNode } from "react";
import { cn } from "@/ui/cn";

export type FeaturedTone = "accent" | "success" | "warning" | "error" | "neutral";

/**
 * 강조 아이콘. 아이콘을 원이나 네모 틀로 감싸요.
 * soft 는 옅은 면, solid 는 꽉 찬 면, halo 는 옅은 면 바깥에 한 겹 더 두른 모양이에요.
 */
export function FeaturedIcon({
  icon,
  size = "md",
  shape = "circle",
  tone = "accent",
  variant = "soft",
  className,
}: {
  icon: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  shape?: "circle" | "square";
  tone?: FeaturedTone;
  variant?: "soft" | "solid" | "halo";
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("h-featured h-tone", className)} data-size={size} data-shape={shape} data-tone={tone} data-variant={variant}>
      {icon}
    </span>
  );
}
