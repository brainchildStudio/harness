import { Add16Regular, Checkmark16Regular, Dismiss12Regular } from "@fluentui/react-icons";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useId, useRef, useState, type KeyboardEvent } from "react";
import { usePresets } from "@/motion";
import { FloatPanel, useScrollActive, type Opt } from "./FloatPanel";

/**
 * 여러 개를 고르는 셀렉트. 고른 것은 칩으로 쌓이고, 칩의 X 로 하나씩 뺄 수 있어요.
 * 목록은 포털이고 고를 때마다 닫지 않아서 이어서 더 고를 수 있어요.
 * 키보드: 방향키 이동, Enter 나 Space 로 담기와 빼기, Esc 닫기, 닫힌 채 Backspace 로 마지막 칩 빼기.
 */
export function MultiSelect({
  options,
  value,
  onChange,
  label,
  placeholder = "선택",
  max,
}: {
  options: readonly Opt[];
  value: string[];
  onChange: (v: string[]) => void;
  label: string;
  placeholder?: string;
  /** 고를 수 있는 개수. 다 차면 나머지는 눌러도 담기지 않아요 */
  max?: number;
}) {
  const uid = useId();
  const box = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  useScrollActive(open, uid, act);
  const close = useCallback(() => setOpen(false), []);
  const full = max !== undefined && value.length >= max;
  const flip = (v: string) => {
    if (value.includes(v)) onChange(value.filter((x) => x !== v));
    else if (!full) onChange([...value, v]);
  };
  const key = (e: KeyboardEvent) => {
    const last = options.length - 1;
    if (e.target !== e.currentTarget) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setAct((a) => Math.min(last, Math.max(0, a + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open) flip(options[act].value);
      else setOpen(true);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Backspace" && !open && value.length) onChange(value.slice(0, -1));
  };
  return (
    <>
      <div
        ref={box}
        role="combobox"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-activedescendant={open ? `${uid}-${act}` : undefined}
        aria-label={`${label}, ${value.length}개 선택`}
        className="h-multi"
        data-open={open ? "true" : "false"}
        onKeyDown={key}
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest("[data-add]")) setOpen((v) => !v);
        }}
      >
        <AnimatePresence initial={false}>
          {value.map((v) => {
            const o = options.find((x) => x.value === v);
            return (
              <motion.span key={v} layout="position" className="h-chip" {...p.presence}>
                {o?.label ?? v}
                <button type="button" aria-label={`${o?.label ?? v} 빼기`} className="h-chip-x hit-44 relative" onClick={() => flip(v)}>
                  <Dismiss12Regular aria-hidden />
                </button>
              </motion.span>
            );
          })}
        </AnimatePresence>
        {value.length === 0 ? (
          <span className="h-multi-ph" data-add>
            {placeholder}
          </span>
        ) : null}
        <span className="h-multi-add" data-add aria-hidden>
          <Add16Regular />
        </span>
      </div>
      <FloatPanel anchor={box} open={open} onClose={close} id={`${uid}-list`} label={label}>
        {options.map((o, i) => {
          const on = value.includes(o.value);
          return (
            <div key={o.value} id={`${uid}-${i}`} role="option" aria-selected={on} aria-disabled={!on && full} className="h-opt" data-active={i === act ? "true" : undefined} data-off={!on && full ? "true" : undefined} onPointerEnter={() => setAct(i)} onClick={() => flip(o.value)}>
              <span className="h-opt-box" data-on={on ? "true" : "false"} aria-hidden>
                {on ? <Checkmark16Regular /> : null}
              </span>
              <span className="h-opt-body">
                <span className="truncate">{o.label}</span>
                {o.hint ? <span className="h-opt-hint tabular truncate">{o.hint}</span> : null}
              </span>
            </div>
          );
        })}
      </FloatPanel>
    </>
  );
}
