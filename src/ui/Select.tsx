import { Checkmark16Regular, ChevronDown16Regular } from "@fluentui/react-icons";
import { useCallback, useId, useRef, useState, type KeyboardEvent } from "react";
import { FloatPanel, useScrollActive, type Opt } from "./FloatPanel";

/**
 * 드롭다운 셀렉트. 목록은 포털로 body 에 띄워서 칸이 overflow hidden 이어도 잘리지 않아요.
 * 키보드: 방향키로 이동, Enter 나 Space 로 선택, Esc 로 닫기.
 * field 는 칸 전체를 쓰는 입력 모양, pill 은 한 줄에 놓는 작은 알약 모양이에요.
 */
export function Select({
  options,
  value,
  onChange,
  label,
  placeholder = "선택",
  variant = "field",
}: {
  options: readonly Opt[];
  value: string | null;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
  variant?: "field" | "pill";
}) {
  const uid = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  const cur = options.findIndex((o) => o.value === value);
  useScrollActive(open, uid, act);
  const close = useCallback(() => setOpen(false), []);
  const show = () => {
    setAct(Math.max(cur, 0));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
    btn.current?.focus();
  };
  const key = (e: KeyboardEvent) => {
    const last = options.length - 1;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) show();
      else setAct((a) => Math.min(last, Math.max(0, a + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (open && (e.key === "Home" || e.key === "End")) {
      e.preventDefault();
      setAct(e.key === "Home" ? 0 : last);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open) pick(act);
      else show();
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Tab") setOpen(false);
  };
  const sel = cur >= 0 ? options[cur] : null;
  return (
    <>
      <button
        ref={btn}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-activedescendant={open ? `${uid}-${act}` : undefined}
        aria-label={`${label}, ${sel?.label ?? placeholder}`}
        className="h-select hit-44 relative"
        data-variant={variant}
        data-open={open ? "true" : "false"}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={key}
      >
        {variant === "field" ? <span className="h-select-cap">{label}</span> : null}
        <span className="h-select-value" data-empty={sel ? undefined : "true"}>
          {sel?.lead}
          <span className="truncate">{sel?.label ?? placeholder}</span>
        </span>
        <ChevronDown16Regular className="h-select-chev" aria-hidden />
      </button>
      <FloatPanel anchor={btn} open={open} onClose={close} id={`${uid}-list`} label={label} minWidth={variant === "pill" ? 200 : 0}>
        {options.map((o, i) => (
          <div key={o.value} id={`${uid}-${i}`} role="option" aria-selected={i === cur} className="h-opt" data-active={i === act ? "true" : undefined} onPointerEnter={() => setAct(i)} onClick={() => pick(i)}>
            {o.lead}
            <span className="h-opt-body">
              <span className="truncate">{o.label}</span>
              {o.hint ? <span className="h-opt-hint tabular truncate">{o.hint}</span> : null}
            </span>
            {i === cur ? <Checkmark16Regular className="h-opt-check" aria-hidden /> : null}
          </div>
        ))}
      </FloatPanel>
    </>
  );
}
