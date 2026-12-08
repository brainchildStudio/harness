import type { CSSProperties } from "react";
import { cn } from "@/ui/cn";

/** 불러오는 동안 자리를 잡아 두는 빈 틀. 빛이 한 번씩 훑고 지나가요. 글자를 올리지 않아요. */
export function Skeleton({ shape = "line", width, height, className }: { shape?: "line" | "circle" | "block"; width?: number | string; height?: number | string; className?: string }) {
  const style: CSSProperties = { width, height };
  return <span aria-hidden className={cn("h-skeleton", className)} data-shape={shape} style={style} />;
}
