import type { ReactNode } from "react";
import { cn } from "@/ui/cn";

/** 기계가 낸 출력을 보여 주는 판. 머리줄 왼쪽은 이름, 오른쪽은 탭이나 상태예요 */
export function Console({ title, right, children, className, maxHeight = 360 }: { title: ReactNode; right?: ReactNode; children: ReactNode; className?: string; maxHeight?: number }) {
  return (
    <div className={cn("hx-console flex min-w-0 flex-col", className)}>
      <div className="hx-console-bar">
        <span className="hx-dim flex min-h-11 min-w-0 items-center truncate">{title}</span>
        {right}
      </div>
      <pre className="hx-console-body grow" style={{ maxHeight }} tabIndex={0}>
        {children}
      </pre>
    </div>
  );
}

/** 판 머리줄에 놓는 탭 */
export function ConsoleTabs<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex min-w-0 gap-3 overflow-x-auto">
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={o === value} onClick={() => onChange(o)} className="hx-console-tab shrink-0 whitespace-nowrap">
          {o}
        </button>
      ))}
    </div>
  );
}
