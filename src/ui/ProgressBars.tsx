import { cn } from "@/ui/cn";

export type ProgressTone = "accent" | "success" | "warning" | "error";

/** 선형 진행 막대. 값은 0 에서 100, 바뀌면 길이가 부드럽게 따라가요. */
export function ProgressBar({ value, tone = "accent", size = "md", label, className }: { value: number; tone?: ProgressTone; size?: "sm" | "md"; label: string; className?: string }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} className={cn("h-progress h-tone", className)} data-tone={tone} data-size={size}>
      <span className="h-progress-fill" style={{ width: `${v}%` }} />
    </div>
  );
}

/** 칸으로 나뉜 진행 막대. value 는 채운 칸 수이고 소수면 현재 칸이 그만큼 차요. */
export function SegmentProgress({ count, value, tone = "accent", label, className }: { count: number; value: number; tone?: ProgressTone; label: string; className?: string }) {
  const v = Math.min(count, Math.max(0, value));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={count} aria-valuenow={Math.floor(v)} className={cn("h-segprog h-tone", className)} data-tone={tone}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="h-segprog-cell">
          <span className="h-segprog-fill" style={{ width: `${Math.min(1, Math.max(0, v - i)) * 100}%` }} />
        </span>
      ))}
    </div>
  );
}
