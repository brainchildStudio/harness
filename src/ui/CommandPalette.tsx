import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Search20Regular } from "@fluentui/react-icons";
import { cn } from "./cn";
import { ModalLayer } from "./Modal";

export interface PaletteCommand {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  hint?: string;
  keywords?: string;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  commands: PaletteCommand[];
  onRun: (command: PaletteCommand) => void;
  label?: string;
  placeholder?: string;
  contained?: boolean;
}

/** 검색어에 맞는 명령만 남긴다. 띄어 쓴 낱말이 모두 들어 있어야 해요 */
export function filterCommands(list: PaletteCommand[], query: string): PaletteCommand[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return list;
  return list.filter((c) => {
    const hay = `${c.label} ${c.group} ${c.keywords ?? ""}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

function Marked({ text, query }: { text: string; query: string }) {
  const w = query.trim().toLowerCase().split(/\s+/)[0];
  const at = w ? text.toLowerCase().indexOf(w) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-transparent font-semibold text-accent-text">{text.slice(at, at + w.length)}</mark>
      {text.slice(at + w.length)}
    </>
  );
}

/** 입력으로 걸러 고르는 명령 팔레트. 버튼으로 열고, 방향키로 옮기고, Enter 로 실행해요 */
export function CommandPalette({ open, onClose, commands, onRun, label = "명령 팔레트", placeholder = "명령 검색", contained }: CommandPaletteProps) {
  return (
    <ModalLayer open={open} onClose={onClose} kind="palette" contained={contained} label={label}>
      <PaletteBody commands={commands} onRun={onRun} onClose={onClose} placeholder={placeholder} label={label} />
    </ModalLayer>
  );
}

function PaletteBody({ commands, onRun, onClose, placeholder, label }: { commands: PaletteCommand[]; onRun: (c: PaletteCommand) => void; onClose: () => void; placeholder: string; label: string }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const found = useMemo(() => filterCommands(commands, query), [commands, query]);
  const at = Math.min(active, Math.max(found.length - 1, 0));
  const groups = useMemo(() => {
    const out: Array<{ name: string; rows: Array<{ c: PaletteCommand; i: number }> }> = [];
    found.forEach((c, i) => {
      let g = out.find((x) => x.name === c.group);
      if (!g) out.push((g = { name: c.group, rows: [] }));
      g.rows.push({ c, i });
    });
    return out;
  }, [found]);

  const move = (to: number) => {
    const n = found.length;
    if (n === 0) return;
    const next = (to + n) % n;
    setActive(next);
    // 칸 전체가 밀리지 않게 목록 안에서만 스크롤해요
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-i="${next}"]`);
    if (box && row) {
      if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 28;
      else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight;
    }
  };
  const run = (c: PaletteCommand) => {
    onRun(c);
    onClose();
  };

  return (
    <>
      <div className="flex items-center gap-2 border-b border-line px-4">
        <Search20Regular className="shrink-0 text-secondary" aria-hidden />
        <input
          data-autofocus=""
          role="combobox"
          aria-label={label}
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={found.length ? `${id}-${at}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          className="h-11 min-w-0 flex-1 bg-transparent text-[16px] text-heading outline-none placeholder:text-tertiary"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            if (list.current) list.current.scrollTop = 0;
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") (e.preventDefault(), move(at + 1));
            else if (e.key === "ArrowUp") (e.preventDefault(), move(at - 1));
            else if (e.key === "Home") (e.preventDefault(), move(0));
            else if (e.key === "End") (e.preventDefault(), move(found.length - 1));
            else if (e.key === "Enter" && found[at]) (e.preventDefault(), run(found[at]));
          }}
        />
      </div>
      <div ref={list} id={`${id}-list`} role="listbox" aria-label={label} className="relative min-h-0 flex-1 overflow-y-auto p-1">
        {found.length === 0 ? (
          <p className="px-3 py-4 text-[14px] text-secondary">일치하는 명령이 없어요</p>
        ) : (
          groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <div className="px-3 pt-2 pb-1 text-[12px] font-semibold text-tertiary" aria-hidden>
                {g.name}
              </div>
              {g.rows.map(({ c, i }) => (
                <div
                  key={c.id}
                  id={`${id}-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === at}
                  className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-2)] px-3 text-[14px]", i === at ? "bg-accent-soft text-accent-text" : "text-heading")}
                  onPointerMove={() => i !== at && setActive(i)}
                  onClick={() => run(c)}
                >
                  <span className="grid size-5 shrink-0 place-items-center text-[16px]" aria-hidden>
                    {c.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    <Marked text={c.label} query={query} />
                  </span>
                  {c.hint ? <span className="shrink-0 text-[12px] text-tertiary tabular">{c.hint}</span> : null}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </>
  );
}
