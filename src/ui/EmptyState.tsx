import type { ReactNode } from "react";
import { cn } from "@/ui/cn";
import { Button } from "@/ui/Button";
import { FeaturedIcon, type FeaturedTone } from "@/ui/FeaturedIcon";

/**
 * 빈 화면과 오류 상태. 도형 그림 없이 아이콘 틀, 제목, 한 줄 설명, 버튼으로만 만들어요.
 * stack 은 가운데 정렬 세로, inline 은 좁은 칸용 한 줄이에요.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = "neutral",
  layout = "stack",
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onAction: () => void; busy?: boolean };
  tone?: FeaturedTone;
  layout?: "stack" | "inline";
  className?: string;
}) {
  return (
    <div className={cn("h-empty", className)} data-layout={layout} data-tone={tone}>
      <FeaturedIcon icon={icon} tone={tone} variant="halo" size={layout === "stack" ? "xl" : "lg"} />
      <div className="h-empty-text">
        <div className="h-empty-title">{title}</div>
        {description ? <div className="h-empty-desc">{description}</div> : null}
      </div>
      {action ? (
        <Button variant={tone === "error" ? "secondary" : "weak"} onClick={action.onAction} aria-busy={action.busy || undefined} disabled={action.busy}>
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
