import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown20Regular } from "@fluentui/react-icons";
import { useMotion } from "@/motion";
import { cn } from "@/ui/cn";

export type AccordionItem = { id: string; title: ReactNode; body: ReactNode };

/**
 * 접고 펴는 목록. 기본은 하나만 열려요(multiple 이면 여러 개).
 * 높이는 모션 다이얼의 시간으로 자라고, 모션이 꺼지면 바로 열려요.
 * 머리글은 위아래 방향키, Home, End 로 옮겨요.
 */
export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  className,
}: {
  items: AccordionItem[];
  multiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}) {
  const uid = useId();
  const m = useMotion();
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const heads = useRef<(HTMLButtonElement | null)[]>([]);

  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : multiple ? [...cur, id] : [id]));

  const onKey = (e: KeyboardEvent, i: number) => {
    const last = items.length - 1;
    const to = e.key === "ArrowDown" ? (i + 1) % items.length : e.key === "ArrowUp" ? (i - 1 + items.length) % items.length : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (to < 0) return;
    e.preventDefault();
    heads.current[to]?.focus();
  };

  return (
    <div className={cn("h-acc", className)}>
      {items.map((it, i) => {
        const on = open.includes(it.id);
        return (
          <div key={it.id} className="h-acc-item" data-open={on}>
            <button
              ref={(el) => {
                heads.current[i] = el;
              }}
              type="button"
              id={`${uid}-h-${it.id}`}
              className="h-acc-head"
              aria-expanded={on}
              aria-controls={`${uid}-p-${it.id}`}
              onClick={() => toggle(it.id)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className="h-acc-title">{it.title}</span>
              <ChevronDown20Regular className="h-acc-chev" aria-hidden="true" />
            </button>
            <AnimatePresence initial={false}>
              {on ? (
                <motion.div
                  key="p"
                  id={`${uid}-p-${it.id}`}
                  role="region"
                  aria-labelledby={`${uid}-h-${it.id}`}
                  className="h-acc-panel"
                  initial={m.off ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={m.off ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                  transition={{ duration: m.off ? 0 : m.d2, ease: m.ease }}
                >
                  <div className="h-acc-body">{it.body}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
