import { motion } from "motion/react";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { useMotion } from "@/motion";

/**
 * 체크박스. 일부만 골랐을 때는 checked 에 "mixed" 를 줘요(가운데 줄).
 * 글자까지 한 줄 전체가 눌리고 줄 높이는 44px 이상이에요.
 */
export function Checkbox({
  checked,
  onChange,
  label,
  sub,
  aside,
  shape = "square",
  disabled,
}: {
  checked: boolean | "mixed";
  onChange: (next: boolean) => void;
  label: ReactNode;
  sub?: ReactNode;
  aside?: ReactNode;
  /** 네모 또는 동그라미(할 일 목록 느낌) */
  shape?: "square" | "round";
  disabled?: boolean;
}) {
  const m = useMotion();
  const on = checked === true;
  return (
    <button type="button" role="checkbox" aria-checked={checked} disabled={disabled} className="h-check" data-shape={shape} data-state={checked === "mixed" ? "mixed" : on ? "on" : "off"} onClick={() => onChange(checked === "mixed" ? true : !checked)}>
      <span className="h-check-box" aria-hidden>
        <svg viewBox="0 0 16 16" width="14" height="14">
          {checked === "mixed" ? (
            <path d="M4 8h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <motion.path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={m.off ? { duration: 0 } : { duration: m.d2, ease: m.ease }} />
          )}
        </svg>
      </span>
      <span className="h-check-text">
        <span className="h-check-label">{label}</span>
        {sub ? <span className="h-check-sub">{sub}</span> : null}
      </span>
      {aside ? <span className="h-check-aside">{aside}</span> : null}
    </button>
  );
}

export type RadioOption<T extends string> = { value: T; label: string; sub?: string; aside?: ReactNode };

/**
 * 라디오 묶음. 방향키로 옮기면 바로 골라지고, 포커스는 고른 항목에만 머물러요.
 * list 는 줄 형태, card 는 나란한 카드 형태예요.
 */
export function RadioGroup<T extends string>({
  options,
  value,
  onChange,
  label,
  variant = "list",
}: {
  options: readonly RadioOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  variant?: "list" | "card";
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + options.length) % options.length;
    onChange(options[n].value);
    refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="h-radios" data-variant={variant}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className="h-radio hit-44 relative"
            data-on={on ? "true" : "false"}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => move(e, i)}
          >
            <span className="h-radio-dot" aria-hidden />
            <span className="h-check-text">
              <span className="h-check-label">{o.label}</span>
              {o.sub ? <span className="h-check-sub">{o.sub}</span> : null}
            </span>
            {o.aside ? <span className="h-check-aside">{o.aside}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
