import { motion } from "motion/react";
import type { ReactNode } from "react";
import { usePresets } from "@/motion";

/** 눌러 두는 단추 하나. 켜진 동안 aria-pressed 가 참이고, 아이콘만 있을 때는 label 이 이름이에요 */
export function Toggle({
  pressed,
  onChange,
  label,
  icon,
  children,
}: {
  pressed: boolean;
  onChange: (next: boolean) => void;
  label: string;
  icon: ReactNode;
  children?: ReactNode;
}) {
  const p = usePresets();
  return (
    <motion.button type="button" aria-pressed={pressed} aria-label={children ? undefined : label} className="h-toggle" data-on={pressed ? "true" : "false"} data-wide={children ? "true" : undefined} onClick={() => onChange(!pressed)} {...p.press}>
      <span className="h-toggle-icon" aria-hidden>
        {icon}
      </span>
      {children}
    </motion.button>
  );
}

export type ToggleOption = { value: string; label: string; short?: string; icon?: ReactNode };

/**
 * 여러 개를 함께 고르는 토글 묶음. round 는 동그란 칩, bar 는 붙어 있는 막대예요.
 * 각 단추가 aria-pressed 를 갖고 Tab 으로 하나씩 건너가요.
 */
export function ToggleGroup({
  options,
  value,
  onChange,
  label,
  shape = "round",
}: {
  options: readonly ToggleOption[];
  value: string[];
  onChange: (next: string[]) => void;
  label: string;
  shape?: "round" | "bar";
}) {
  const flip = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div role="group" aria-label={label} className="h-togroup" data-shape={shape}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button key={o.value} type="button" aria-pressed={on} aria-label={o.short ? o.label : undefined} className="h-togroup-item hit-44 relative" data-on={on ? "true" : "false"} onClick={() => flip(o.value)}>
            {o.icon ? <span aria-hidden>{o.icon}</span> : null}
            {o.short ?? o.label}
          </button>
        );
      })}
    </div>
  );
}
