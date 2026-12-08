import { Dismiss16Regular, Search16Regular } from "@fluentui/react-icons";
import { useCallback, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { FloatPanel, Mark, useScrollActive, type Opt } from "./FloatPanel";

/**
 * 검색해서 고르는 콤보박스. 입력한 글자가 들어간 항목만 남고, 일치한 글자는 굵게 보여요.
 * 목록은 포털로 띄우고, 입력창은 포커스를 놓지 않아요. 방향키 이동, Enter 선택, Esc 닫기.
 * 선택을 지우면 onChange 에 null 이 와요.
 */
export function Combobox({
  options,
  value,
  onChange,
  label,
  placeholder = "검색",
  empty = "찾는 결과가 없어요",
}: {
  options: readonly Opt[];
  value: string | null;
  onChange: (v: string | null) => void;
  label: string;
  placeholder?: string;
  empty?: string;
}) {
  const uid = useId();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const picked = options.find((o) => o.value === value) ?? null;
  const [typing, setTyping] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  const q = typing ?? picked?.label ?? "";
  const list = useMemo(() => {
    const k = (typing ?? "").trim().toLowerCase();
    return k ? options.filter((o) => (o.label + (o.hint ?? "")).toLowerCase().includes(k)) : options;
  }, [options, typing]);
  useScrollActive(open, uid, act);
  const close = useCallback(() => {
    setOpen(false);
    setTyping(null);
  }, []);
  const pick = (i: number) => {
    const o = list[i];
    if (!o) return;
    onChange(o.value);
    close();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setAct((a) => Math.min(list.length - 1, Math.max(0, a + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      pick(act);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") close();
  };
  return (
    <>
      <div ref={box} className="h-combo" data-open={open ? "true" : "false"}>
        <Search16Regular className="h-combo-icon" aria-hidden />
        <input
          ref={input}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && list[act] ? `${uid}-${act}` : undefined}
          aria-label={label}
          autoComplete="off"
          className="h-combo-input"
          placeholder={placeholder}
          value={q}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setTyping(e.target.value);
            setAct(0);
            setOpen(true);
          }}
          onKeyDown={key}
        />
        {q ? (
          <button
            type="button"
            aria-label={`${label} 지우기`}
            className="h-combo-clear hit-44 relative"
            onClick={() => {
              onChange(null);
              setTyping("");
              setAct(0);
              input.current?.focus();
            }}
          >
            <Dismiss16Regular aria-hidden />
          </button>
        ) : null}
      </div>
      <FloatPanel anchor={box} open={open} onClose={close} id={`${uid}-list`} label={label}>
        {list.length === 0 ? <div className="h-opt-empty">{empty}</div> : null}
        {list.map((o, i) => (
          <div key={o.value} id={`${uid}-${i}`} role="option" aria-selected={o.value === value} className="h-opt" data-active={i === act ? "true" : undefined} onPointerEnter={() => setAct(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)}>
            {o.lead}
            <span className="h-opt-body">
              <span className="truncate">
                <Mark text={o.label} q={typing ?? ""} />
              </span>
              {o.hint ? <span className="h-opt-hint tabular truncate">{o.hint}</span> : null}
            </span>
          </div>
        ))}
      </FloatPanel>
    </>
  );
}
