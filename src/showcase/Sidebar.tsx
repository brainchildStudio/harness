import { motion } from "motion/react";
import { cn } from "@/ui/kit/lib/utils";

export type SideItem = { slug: string; label: string; count: number };

/** 왼쪽 분류. 개수는 지금 탭의 것이고, 좁은 화면에서는 가로 줄이 돼요. */
export function Sidebar({ items, value, onChange }: { items: SideItem[]; value: string; onChange: (slug: string) => void }) {
  return (
    <aside className="md:sticky md:top-4 md:max-h-[calc(100vh-32px)] md:self-start md:overflow-y-auto md:pb-6">
      <nav aria-label="분류" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
        {items.map((it) => {
          const on = value === it.slug;
          return (
            <button
              key={it.slug}
              type="button"
              onClick={() => !on && onChange(it.slug)}
              aria-current={on ? "true" : undefined}
              className={cn(
                "relative flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-[var(--radius-2)] px-3 text-left text-[14px] font-medium transition-colors duration-mid md:w-full",
                on ? "text-accent-text" : "text-secondary hover:bg-accent-soft",
              )}
            >
              {on ? <motion.span layoutId="side-pill" className="absolute inset-0 rounded-[var(--radius-2)] bg-accent-soft" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
              <span className="relative flex-1 whitespace-nowrap">{it.label}</span>
              <em className={cn("relative text-[12px] not-italic tabular", on ? "text-accent-text" : "text-tertiary")}>{it.count}</em>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
