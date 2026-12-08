import type { ReactNode } from "react";

/** 화면 아래에 붙는 행동 줄. 버튼은 1개 또는 2개, 아래에 짧은 안내를 둘 수 있다. */
export function BottomCTA({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="h-cta">
      <div className="h-cta-row">{children}</div>
      {note ? <p className="h-cta-note">{note}</p> : null}
    </div>
  );
}
