import type { ReactNode } from "react";
import { cn } from "@/ui/cn";

/** 구분선. 가로, 세로, 가운데에 글자가 낀 모양이에요. 세로는 부모 높이를 따라 늘어나요 */
export function Divider({
  orientation = "horizontal",
  strong = false,
  children,
  className,
}: {
  orientation?: "horizontal" | "vertical";
  strong?: boolean;
  /** 가로 선 가운데에 끼울 글자 */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn("h-divider", className)}
      data-orientation={orientation}
      data-strong={strong || undefined}
      data-label={children && orientation === "horizontal" ? "" : undefined}
    >
      {children && orientation === "horizontal" ? <span>{children}</span> : null}
    </div>
  );
}
