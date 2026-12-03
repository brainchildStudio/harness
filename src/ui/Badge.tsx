import type { ReactNode } from "react";

export type BadgeTone = "accent" | "up" | "down" | "outline" | "warning" | "solid";

/** dot 은 앞에 상태 점을 붙여요. 점은 장식이라 글자가 뜻을 전해요 */
export function Badge({ tone = "accent", dot, children }: { tone?: BadgeTone; dot?: boolean; children: ReactNode }) {
  return (
    <span className="h-badge" data-tone={tone}>
      {dot ? <span className="h-badge-dot" aria-hidden /> : null}
      {children}
    </span>
  );
}
