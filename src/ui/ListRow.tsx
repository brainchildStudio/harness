import { ChevronRight20Regular } from "@fluentui/react-icons";
import type { ReactNode } from "react";

export type ListRowProps = {
  lead?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  trail?: ReactNode;
  chevron?: boolean;
  onClick?: () => void;
};

/** 최소 높이는 밀도 다이얼을 따르되 44px 아래로 내려가지 않는다. onClick 이 있으면 버튼이 된다. */
export function ListRow({ lead, title, sub, trail, chevron, onClick }: ListRowProps) {
  const body = (
    <>
      {lead ? <span className="h-row-lead">{lead}</span> : null}
      <span className="h-row-body">
        <div className="h-row-title h-ellipsis">{title}</div>
        {sub ? <div className="h-row-sub h-ellipsis">{sub}</div> : null}
      </span>
      {trail ? <span className="h-row-trail">{trail}</span> : null}
      {chevron ? <ChevronRight20Regular className="h-row-chev" aria-hidden /> : null}
    </>
  );
  return onClick ? (
    <button type="button" className="h-row" onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="h-row">{body}</div>
  );
}
