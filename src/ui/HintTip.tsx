import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { usePresets } from "@/motion";

type Pos = { left: number; top: number; arrow: number; side: "top" | "bottom" };
const GAP = 8;
const EDGE = 8;

/**
 * 툴팁. 마우스를 올리거나 포커스가 오면 뜨고, Esc 나 떠나기로 닫혀요.
 * 포털로 body 에 띄워서 칸이 잘라도 보이고, 화면 가장자리와 위아래는 알아서 피해요.
 */
export function Tooltip({ content, side = "top", children }: { content: ReactNode; side?: "top" | "bottom"; children: ReactElement<{ "aria-describedby"?: string }> }) {
  const id = useId();
  const p = usePresets();
  const host = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const away = () => setOpen(false);
    document.addEventListener("keydown", esc);
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", away);
    return () => {
      document.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", away, true);
      window.removeEventListener("resize", away);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const t = host.current?.getBoundingClientRect();
    const b = bubble.current?.getBoundingClientRect();
    if (!t || !b) return;
    const room = side === "top" ? t.top - GAP - b.height >= EDGE : window.innerHeight - t.bottom - GAP - b.height < EDGE;
    const at: "top" | "bottom" = room ? "top" : "bottom";
    const center = t.left + t.width / 2;
    const left = Math.min(Math.max(center - b.width / 2, EDGE), window.innerWidth - b.width - EDGE);
    setPos({ left, top: at === "top" ? t.top - GAP - b.height : t.bottom + GAP, arrow: center - left, side: at });
  }, [open, side, content]);

  const child = isValidElement(children) ? cloneElement(children, open ? { "aria-describedby": id } : {}) : children;

  return (
    <>
      <span ref={host} className="h-tip-host" onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
        {child}
      </span>
      {createPortal(
        <AnimatePresence>
          {open ? (
            <div key="tip" ref={bubble} className="h-tip-pos" style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? "visible" : "hidden" }}>
              <motion.div id={id} role="tooltip" className="h-tip" data-side={pos?.side ?? side} {...p.presence}>
                {content}
                <span aria-hidden className="h-tip-arrow" style={{ left: pos?.arrow ?? 0 }} />
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
