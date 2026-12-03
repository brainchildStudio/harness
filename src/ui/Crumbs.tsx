import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { ChevronRight16Regular } from "@fluentui/react-icons";
import { cn } from "@/ui/cn";

export type Crumb = { label: string; href?: string; onClick?: () => void };

/**
 * 현재 위치까지 거쳐 온 길. 단계가 collapseAt 을 넘으면 처음과 끝 둘만 남기고
 * 가운데를 줄임표 단추 하나로 접어요. 누르면 모두 펴져요. 마지막 단계가 지금 쪽이에요.
 */
export function Crumbs({
  items,
  collapseAt = 4,
  className,
}: {
  items: Crumb[];
  collapseAt?: number;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const fold = !expanded && items.length > collapseAt;
  const head = items.slice(0, 1);
  const tail = fold ? items.slice(-2) : items.slice(1);
  const hidden = fold ? items.length - 3 : 0;

  const cell = (c: Crumb, current: boolean) =>
    current ? (
      <span className="h-crumb h-crumb-now" aria-current="page" title={c.label}>
        <span>{c.label}</span>
      </span>
    ) : (
      <a className="h-crumb" href={c.href ?? "#"} title={c.label} onClick={(e) => { if (!c.href) e.preventDefault(); c.onClick?.(); }}>
        <span>{c.label}</span>
      </a>
    );

  const seq: ReactNode[] = [];
  head.forEach((c) => seq.push(<li key={`h-${c.label}`}>{cell(c, items.length === 1)}</li>));
  if (fold) {
    seq.push(
      <li key="more">
        <button type="button" className="h-crumb h-crumb-more" aria-label={`가려진 ${hidden}단계 펴기`} onClick={() => setExpanded(true)}>
          <span>…</span>
        </button>
      </li>,
    );
  }
  tail.forEach((c, i) => seq.push(<li key={`t-${i}-${c.label}`}>{cell(c, i === tail.length - 1)}</li>));

  return (
    <nav aria-label="현재 위치" className={cn("h-crumbs", className)}>
      <ol>
        {seq.map((li, i) => (
          <Fragment key={i}>
            {i > 0 ? <ChevronRight16Regular className="h-crumb-sep" aria-hidden="true" /> : null}
            {li}
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
