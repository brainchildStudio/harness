import { motion } from "motion/react";
import { useMotion } from "@/motion";

/**
 * 켜고 끄는 스위치. 보이는 크기는 작아도 누르는 영역은 hit-44 로 44px 까지 넓어요.
 * 손잡이는 모션 다이얼의 스프링으로 움직이고, 모션이 꺼지면 바로 자리를 옮겨요.
 */
export function Switch({
  checked,
  onChange,
  label,
  size = "md",
  tone = "accent",
  mark = false,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  size?: "sm" | "md";
  tone?: "accent" | "positive";
  /** 손잡이 안에 켜짐 표시(체크)를 그린다 */
  mark?: boolean;
  disabled?: boolean;
}) {
  const m = useMotion();
  const travel = size === "sm" ? 16 : 20;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className="h-switch hit-44 relative"
      data-size={size}
      data-tone={tone}
      data-on={checked ? "true" : "false"}
      onClick={() => onChange(!checked)}
    >
      <motion.span className="h-switch-thumb" initial={false} animate={{ x: checked ? travel : 0 }} transition={m.off ? { duration: 0 } : m.spring.press}>
        {mark ? (
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
            <motion.path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }} transition={m.off ? { duration: 0 } : { duration: m.d2, ease: m.ease }} />
          </svg>
        ) : null}
      </motion.span>
    </button>
  );
}
