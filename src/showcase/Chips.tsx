import { motion } from "motion/react";
import { cn } from "@/ui/cn";

export type SideItem = { slug: string; label: string; count?: number };

/** 캔버스 위 분류 칩. 개수는 있을 때만 적고, 좁으면 줄을 바꿔 쌓여요. */
type ChipsProps = { value: string; items: SideItem[]; onChange: (next: string) => void };

export function Chips({ items, value, onChange }: ChipsProps) {
  return (
    <nav aria-label="분류" className="flex flex-wrap gap-2">
      {items.map((it) => {
        const on = value === it.slug;
        return (
          <button
            key={it.slug}
            type="button"
            onClick={() => !on && onChange(it.slug)}
            aria-current={on ? "true" : undefined}
            className={cn(
              "relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[var(--sc-r-ctl)] px-4 text-[14px] font-semibold ring-1 ring-inset transition-colors duration-mid",
              on ? "text-accent-text ring-accent-soft" : "text-secondary ring-line hover:bg-[color-mix(in_oklab,var(--text-default)_6%,transparent)]",
            )}
          >
            {on ? <motion.span layoutId="chip-pill" className="absolute inset-0 rounded-[var(--sc-r-ctl)] bg-accent-soft" transition={{ type: "spring", stiffness: 470, damping: 40 }} /> : null}
            <span className="relative whitespace-nowrap">{it.label}</span>
            {it.count === undefined ? null : <em className={cn("relative text-[12px] not-italic tabular", on ? "text-accent-text" : "text-tertiary")}>{it.count}</em>}
          </button>
        );
      })}
    </nav>
  );
}
