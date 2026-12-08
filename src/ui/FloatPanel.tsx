import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useMotion, usePresets } from "@/motion";
import { cn } from "@/ui/cn";

/** 목록에 들어가는 항목 하나 */
export type Opt = { value: string; label: string; hint?: string; lead?: ReactNode };

type Place = { left: number; width: number; top?: number; bottom?: number; maxH: number };

function measure(el: HTMLElement, minWidth: number, wide: boolean, wantH: number): Place {
  const r = el.getBoundingClientRect();
  const below = window.innerHeight - r.bottom - 12;
  const above = r.top - 12;
  const up = below < Math.min(wantH, 200) && above > below;
  const width = wide ? Math.max(r.width, minWidth) : minWidth;
  const left = Math.min(Math.max(8, r.left), window.innerWidth - width - 8);
  return up
    ? { left, width, bottom: window.innerHeight - r.top + 4, maxH: Math.min(wantH, above) }
    : { left, width, top: r.bottom + 4, maxH: Math.min(wantH, below) };
}

/**
 * 칸의 overflow 에 잘리지 않게 body 로 띄우는 팝업 판.
 * 기준 요소 아래(자리가 모자라면 위)에 붙고, 바깥을 누르거나 스크롤 밖으로 나가면 닫혀요.
 */
export function FloatPanel({
  anchor,
  open,
  onClose,
  children,
  minWidth = 0,
  wide = true,
  maxHeight = 264,
  role = "listbox",
  id,
  label,
  className,
}: {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  minWidth?: number;
  /** true 면 기준 요소 폭에 맞추고, false 면 minWidth 로 고정 */
  wide?: boolean;
  maxHeight?: number;
  role?: "listbox" | "dialog" | "menu";
  id?: string;
  label?: string;
  className?: string;
}) {
  const m = useMotion();
  const p = usePresets();
  const [pos, setPos] = useState<Place | null>(null);

  useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const el = anchor.current;
    const upd = () => setPos(measure(el, minWidth, wide, maxHeight));
    upd();
    window.addEventListener("resize", upd);
    window.addEventListener("scroll", upd, true);
    return () => {
      window.removeEventListener("resize", upd);
      window.removeEventListener("scroll", upd, true);
    };
  }, [open, anchor, minWidth, wide, maxHeight]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (anchor.current?.contains(t) || document.getElementById(id ?? "")?.contains(t)) return;
      onClose();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, anchor, id, onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && pos ? (
        <motion.div
          key="panel"
          id={id}
          role={role}
          aria-label={label}
          className={cn("h-pop", className)}
          style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH, transformOrigin: pos.top !== undefined ? "top" : "bottom" }}
          initial={p.presence.initial}
          animate={p.presence.animate}
          exit={m.off ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          transition={m.spring.enter}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

/** 활성 항목이 보이게 스크롤 */
export function useScrollActive(open: boolean, listId: string, active: number) {
  useEffect(() => {
    if (!open) return;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, listId, active]);
}

/** 항목을 글자 일치 부분만 굵게 */
export function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="h-mark">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}
