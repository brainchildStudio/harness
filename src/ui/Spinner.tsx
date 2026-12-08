import { cn } from "@/ui/cn";

export type SpinnerTone = "accent" | "neutral" | "success" | "warning" | "error" | "current";

/** 돌아가는 고리. current 는 둘러싼 글자색을 그대로 따라 버튼 안에서 써요. */
export function Spinner({ size = "md", tone = "accent", label = "불러오는 중", className }: { size?: "sm" | "md" | "lg" | "xl"; tone?: SpinnerTone; label?: string; className?: string }) {
  return (
    <span role="status" aria-label={label} className={cn("h-spinner h-tone", className)} data-size={size} data-tone={tone}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle className="h-spinner-track" cx="12" cy="12" r="9" strokeWidth="3" />
        <circle className="h-spinner-arc" cx="12" cy="12" r="9" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}
