import { motion } from "motion/react";
import { useId } from "react";
import type { ReactNode } from "react";

export type TabItem<T extends string> = { value: T; label: ReactNode; count?: number };

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  variant = "line",
  label,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  variant?: "line" | "pill";
  label: string;
}) {
  const id = useId();
  return (
    <div className="h-tabs" role="tablist" aria-label={label} data-variant={variant}>
      {items.map((it) => {
        const on = it.value === value;
        return (
          <button key={it.value} type="button" role="tab" aria-selected={on} className="h-tab" onClick={() => onChange(it.value)}>
            {it.label}
            {it.count !== undefined ? <span className="tabular" style={{ color: "var(--text-subtle)", fontWeight: 500 }}>{it.count}</span> : null}
            {on && variant === "line" ? <motion.span layoutId={`tab-${id}`} className="h-tab-bar" transition={{ type: "spring", stiffness: 460, damping: 38 }} /> : null}
          </button>
        );
      })}
    </div>
  );
}
