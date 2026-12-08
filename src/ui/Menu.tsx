import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Checkmark16Regular } from "@fluentui/react-icons";
import { cn } from "./cn";
import { Floating, type Align, type Side } from "./layer-kit";

export type MenuEntry =
  | { id: string; label: string; icon?: ReactNode; shortcut?: string; danger?: boolean; disabled?: boolean; checked?: boolean; onSelect?: () => void; type?: "item" }
  | { id: string; type: "sep" }
  | { id: string; type: "label"; label: string };

const ITEM = '[role^="menuitem"]:not([disabled])';

/** 메뉴 목록. 위아래 방향키, Home, End 로 옮기고 글자를 치면 그 글자로 시작하는 항목으로 가요 */
function MenuList({ items, label, onPick }: { items: MenuEntry[]; label: string; onPick: (e: Extract<MenuEntry, { label: string; type?: "item" }>) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = Array.from(ref.current?.querySelectorAll<HTMLElement>(ITEM) ?? []);
    if (list.length === 0) return;
    const at = list.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => {
      e.preventDefault();
      list[(i + list.length) % list.length].focus({ preventScroll: true });
    };
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at < 0 ? -1 : at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== " ") {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const hit = list.findIndex((el) => (el.textContent ?? "").trim().toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) go(hit);
    }
  };
  return (
    <div ref={ref} role="menu" aria-label={label} className="h-menu" onKeyDown={key}>
      {items.map((it) => {
        if (it.type === "sep") return <div key={it.id} role="separator" className="my-1 h-px bg-line" />;
        if (it.type === "label")
          return (
            <div key={it.id} role="presentation" className="px-3 pt-2 pb-1 text-[12px] font-semibold text-tertiary">
              {it.label}
            </div>
          );
        return (
          <button
            key={it.id}
            type="button"
            role={it.checked === undefined ? "menuitem" : "menuitemcheckbox"}
            aria-checked={it.checked}
            disabled={it.disabled}
            tabIndex={-1}
            className={cn("h-menu-item", it.danger && "h-menu-item-danger")}
            onClick={() => onPick(it)}
          >
            <span className="grid size-5 shrink-0 place-items-center text-[16px]" aria-hidden>
              {it.checked ? <Checkmark16Regular /> : it.icon}
            </span>
            <span className="min-w-0 flex-1 truncate">{it.label}</span>
            {it.shortcut ? <span className="shrink-0 text-[12px] text-tertiary tabular">{it.shortcut}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export interface DropdownMenuProps {
  items: MenuEntry[];
  label: string;
  trigger: (props: { onClick: () => void; "aria-haspopup": "menu"; "aria-expanded": boolean }) => ReactNode;
  side?: Side;
  align?: Align;
}

/** 버튼 밑으로 펼쳐지는 메뉴. 열리면 첫 항목에 포커스가 가고 방향키로 옮겨요 */
export function DropdownMenu({ items, label, trigger, side = "bottom", align = "start" }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  return (
    <>
      <span ref={wrap} className="inline-flex">
        {trigger({ onClick: () => setOpen((v) => !v), "aria-haspopup": "menu", "aria-expanded": open })}
      </span>
      <Floating open={open} anchor={wrap.current} onClose={() => setOpen(false)} label={label} role="none" side={side} align={align} trap={false} closeOnTab ignore={wrap} className="h-fbox h-fbox-menu">
        <MenuList
          items={items}
          label={label}
          onPick={(it) => {
            setOpen(false);
            it.onSelect?.();
          }}
        />
      </Floating>
    </>
  );
}

export interface ContextMenuProps {
  items: MenuEntry[];
  label: string;
  children: ReactNode;
  className?: string;
  /** 키보드 사용자를 위해 포커스를 받을 수 있게 하는 이름 */
  areaLabel: string;
}

/** 우클릭, 길게 누르기, 메뉴 키(Shift+F10)로 여는 메뉴. 누른 자리에서 열려요 */
export function ContextMenu({ items, label, children, className, areaLabel }: ContextMenuProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const press = useRef<{ t: number; x: number; y: number }>({ t: 0, x: 0, y: 0 });
  const cancel = () => window.clearTimeout(press.current.t);
  useEffect(() => cancel, []);
  return (
    <>
      <div
        role="group"
        aria-label={areaLabel}
        aria-haspopup="menu"
        tabIndex={0}
        className={cn("h-ctx-area", className)}
        onContextMenu={(e) => {
          e.preventDefault();
          cancel();
          setAt({ x: e.clientX, y: e.clientY });
        }}
        onKeyDown={(e) => {
          if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            setAt({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          const { clientX: x, clientY: y } = e;
          cancel();
          press.current = { x, y, t: window.setTimeout(() => setAt({ x, y }), 450) };
        }}
        onPointerMove={(e) => {
          if (Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) cancel();
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
      >
        {children}
      </div>
      <Floating open={at !== null} anchor={at} onClose={() => setAt(null)} label={label} role="none" side="bottom" align="start" gap={0} trap={false} closeOnTab className="h-fbox h-fbox-menu">
        <MenuList
          items={items}
          label={label}
          onPick={(it) => {
            setAt(null);
            it.onSelect?.();
          }}
        />
      </Floating>
    </>
  );
}
