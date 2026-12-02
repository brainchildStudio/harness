import type { ReactNode } from "react";

export type BadgeTone = "accent" | "up" | "down" | "outline" | "warning";

export function Badge({ tone = "accent", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className="h-badge" data-tone={tone}>
      {children}
    </span>
  );
}
