import type { ReactNode } from "react";

/** 데모 칸 맨 윗줄. 이름과 한 줄 설명(해요체). 좁은 칸에서는 설명이 한 줄로 잘려요 */
export function DemoHead({ title, hint, extra }: { title: string; hint?: string; extra?: ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px] font-semibold text-heading">{title}</div>
        {hint ? <div className="truncate text-[12px] text-tertiary">{hint}</div> : null}
      </div>
      {extra}
    </div>
  );
}

/** 값 이름표. 작은 회색이 아니라 보조 글자색이에요 */
export function Cap({ children }: { children: ReactNode }) {
  return <span className="text-[12px] text-tertiary">{children}</span>;
}
