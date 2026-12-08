import type { ReactNode } from "react";
import { CheckmarkCircle20Filled, Dismiss20Regular, ErrorCircle20Filled, Info20Filled, Warning20Filled } from "@fluentui/react-icons";
import { cn } from "@/ui/cn";

export type NoticeTone = "info" | "success" | "warning" | "error";

const ICON: Record<NoticeTone, ReactNode> = {
  info: <Info20Filled />,
  success: <CheckmarkCircle20Filled />,
  warning: <Warning20Filled />,
  error: <ErrorCircle20Filled />,
};

/**
 * 알림 배너. 톤은 옅은 면과 아이콘 색으로만 알리고 글자는 기본 글자색을 지켜요.
 * 경고와 오류는 role="alert", 나머지는 role="status" 로 읽혀요.
 */
export function Notice({
  tone = "info",
  title,
  children,
  action,
  onClose,
  className,
}: {
  tone?: NoticeTone;
  title: ReactNode;
  children?: ReactNode;
  action?: { label: string; onAction: () => void };
  onClose?: () => void;
  className?: string;
}) {
  return (
    <div role={tone === "error" || tone === "warning" ? "alert" : "status"} className={cn("h-alert h-tone", className)} data-tone={tone}>
      <span className="h-alert-icon" aria-hidden>
        {ICON[tone]}
      </span>
      <div className="min-w-0 flex-1">
        <div className="h-alert-title">{title}</div>
        {children ? <div className="h-alert-body">{children}</div> : null}
      </div>
      {action ? (
        <button type="button" className="h-alert-btn h-alert-action" onClick={action.onAction}>
          {action.label}
        </button>
      ) : null}
      {onClose ? (
        <button type="button" className="h-alert-btn" aria-label="알림 닫기" onClick={onClose}>
          <Dismiss20Regular />
        </button>
      ) : null}
    </div>
  );
}
