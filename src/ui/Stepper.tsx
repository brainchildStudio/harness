import { Checkmark16Filled } from "@fluentui/react-icons";
import { cn } from "@/ui/cn";

export type StepItem = { label: string; desc?: string };

/**
 * 단계 표시. current 앞은 완료, current 는 진행 중, 뒤는 대기예요.
 * 가로는 라벨만, 세로는 라벨과 설명을 같이 보여요.
 */
export function Stepper({ steps, current, orientation = "horizontal", label, className }: { steps: StepItem[]; current: number; orientation?: "horizontal" | "vertical"; label: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("h-stepper", className)} data-orientation={orientation}>
      {steps.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={s.label} className="h-step" data-state={state} aria-current={state === "current" ? "step" : undefined}>
            <span className="h-step-dot tabular">{state === "done" ? <Checkmark16Filled aria-hidden /> : i + 1}</span>
            <span className="h-step-text">
              <span className="h-step-label">{s.label}</span>
              {orientation === "vertical" && s.desc ? <span className="h-step-desc">{s.desc}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
