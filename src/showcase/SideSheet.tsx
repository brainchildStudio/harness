// 옆에 붙는 시트 틀: 머리, 보기 방식 메뉴, 사이드바·플로팅·전체 페이지·아래 시트
import { Checkmark20Regular, Dismiss20Regular, FullScreenMaximize20Regular, PanelRight20Regular, PictureInPicture20Regular } from "@fluentui/react-icons";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { buildTokens } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";
import { cn } from "@/ui/cn";
import { leaveFullPage, setDialMode, useDialView, type DialMode } from "./dialView";

const MODE_ITEMS: { mode: DialMode; label: string; Icon: typeof PanelRight20Regular }[] = [
  { mode: "sidebar", label: "사이드바", Icon: PanelRight20Regular },
  { mode: "floating", label: "플로팅", Icon: PictureInPicture20Regular },
  { mode: "full", label: "전체 페이지", Icon: FullScreenMaximize20Regular },
];

export const ICON_BUTTON = "grid size-11 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-[var(--text-subtle)] transition-colors hover:bg-accent-soft hover:text-[var(--text-default)] aria-expanded:bg-accent-soft aria-expanded:text-[var(--text-default)] disabled:cursor-default disabled:opacity-40";

/** 머리 오른쪽 모드 메뉴. 지금 모드에 체크 */
function ModeMenu({ mode }: { mode: DialMode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    // 메뉴가 Esc 를 먼저 써서 이 메뉴만 닫혀요
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setOpen(false);
    };
    document.addEventListener("mousedown", away);
    window.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("keydown", key, true);
    };
  }, [open]);
  const Cur = MODE_ITEMS.find((m) => m.mode === mode)!.Icon;
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label="보기 방식" title="보기 방식" aria-haspopup="menu" aria-expanded={open} className={ICON_BUTTON} onClick={() => setOpen((v) => !v)}>
        <Cur />
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-line bg-raised p-1 shadow-[var(--elev-pop)] animate-in fade-in zoom-in-95 duration-150">
          {MODE_ITEMS.map(({ mode: m, label, Icon }) => (
            <button
              key={m}
              type="button"
              role="menuitemradio"
              aria-checked={m === mode}
              onClick={() => {
                setDialMode(m);
                setOpen(false);
              }}
              className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md border-0 bg-transparent px-2 text-left text-[14px] text-[var(--text-default)] transition-colors hover:bg-accent-soft"
            >
              <Icon className="text-[var(--text-subtle)]" />
              <span className="flex-1">{label}</span>
              {m === mode ? <Checkmark20Regular /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}


/** 시트 옆에 붙는 두 번째 시트의 틀. 다이얼과 위젯 상세가 같은 자리와 같은 모드를 써요 */
export function SideSheet({ at, id, label, title, sub, actions, footer, wide, onClose, children }: { at: DialMode | "sheet"; id: string; wide?: boolean; label: string; title: string; sub?: ReactNode; actions?: ReactNode; footer?: ReactNode; onClose: () => void; children: ReactNode }) {
  const { dials } = useTokens();
  const view = useDialView();
  const full = at === "full";
  const measure = wide ? "max-w-[840px]" : "max-w-[560px]";
  const floating = at === "floating";
  // 플로팅만 어두운 톤. 라이트에서도 다크 토큰을 이 상자 안에만 건다
  const darkVars = floating ? (buildTokens({ ...dials, theme: "dark" }).vars as CSSProperties) : undefined;

  useEffect(() => {
    // 다른 창(모드 메뉴)이 Esc 를 먼저 썼으면 그 창만 닫혀요
    const onEsc = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented) return;
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  return (
    <>
      {at === "sheet" ? <div className="fixed inset-0 z-40 bg-[var(--text-default)]/40 animate-in fade-in" onClick={onClose} aria-hidden /> : null}
      <section
        id={id}
        role="dialog"
        aria-label={label}
        data-variant={at}
        style={at === "sheet" ? { top: "24px", height: "calc(100dvh - 24px)" } : darkVars}
        className={cn(
          "sc-sheet relative flex flex-col overflow-hidden text-[var(--text-default)]",
          at === "sheet" && "fixed inset-x-0 z-40 !rounded-b-none shadow-[var(--elev-pop)] animate-in duration-200 fade-in slide-in-from-bottom-6",
          floating && "fixed bottom-4 right-4 z-40 h-[min(690px,calc(100dvh-5.5rem))] max-w-[calc(100vw-2rem)] shadow-[var(--elev-pop)] animate-in duration-200 fade-in slide-in-from-bottom-4",
          floating && (wide ? "w-[560px]" : "w-[440px]"),
          at === "sidebar" && (wide ? "w-[clamp(420px,36vw,640px)]" : "w-[380px]") + " shrink-0 animate-in fade-in slide-in-from-right-4",
          full && "min-w-0 flex-1",
        )}
      >
        <header className={cn("flex h-14 shrink-0 items-center gap-1 border-b border-line pl-4 pr-2", full && "pl-6")}>
          <div className="flex min-w-0 flex-1 items-baseline gap-2">
            <h2 className="m-0 truncate text-[16px] font-semibold text-[var(--text-default)]">{title}</h2>
            {sub ? <p className="m-0 shrink-0 truncate text-[12px] text-[var(--text-subtle)]">{sub}</p> : null}
          </div>
          {actions}
          {at !== "sheet" ? <ModeMenu mode={view.mode} /> : null}
          <button type="button" className={ICON_BUTTON} aria-label={`${label} 닫기`} title="닫기 (Esc)" onClick={full ? () => (leaveFullPage(), onClose()) : onClose}>
            <Dismiss20Regular />
          </button>
        </header>

        <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6", full && "px-6")}>
          <div className={cn("mx-auto w-full", full && measure)}>{children}</div>
        </div>

        {footer ? (
          <footer className={cn("relative shrink-0 px-4 pb-4 pt-2 before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-[var(--surface-raised)] before:to-transparent", full && "px-6")}>
            <div className={cn("mx-auto w-full", full && measure)}>{footer}</div>
          </footer>
        ) : null}
      </section>
    </>
  );
}
