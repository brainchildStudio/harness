import { useId, useRef } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { motion } from "motion/react";
import { useMotion } from "@/motion";
import { cn } from "@/ui/cn";

export type NavItem<T extends string> = { value: T; label: string; icon?: ReactNode; badge?: number };

function useRoving() {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number, n: number, horizontal = true) => {
    const next = horizontal ? "ArrowRight" : "ArrowDown";
    const prev = horizontal ? "ArrowLeft" : "ArrowUp";
    const to = e.key === next ? (i + 1) % n : e.key === prev ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    refs.current[to]?.focus();
  };
  return { refs, onKey };
}

/** 상단 가로 메뉴. 좁으면 가로로 밀어서 봐요. 지금 메뉴는 밑줄이 미끄러져 따라와요 */
export function NavBar<T extends string>({
  items,
  value,
  onChange,
  label = "주요 메뉴",
  className,
}: {
  items: NavItem<T>[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const m = useMotion();
  const { refs, onKey } = useRoving();
  return (
    <nav aria-label={label} className={cn("h-navbar", className)}>
      <ul>
        {items.map((it, i) => {
          const on = it.value === value;
          return (
            <li key={it.value}>
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                className="h-navbar-item"
                aria-current={on ? "page" : undefined}
                onClick={() => onChange(it.value)}
                onKeyDown={(e) => onKey(e, i, items.length)}
              >
                {it.label}
                {it.badge ? <span className="h-navbar-badge tabular" aria-label={`새 소식 ${it.badge}건`}>{it.badge}</span> : null}
                {on ? <motion.span layoutId={`nb-${id}`} className="h-navbar-bar" transition={m.spring.settle} /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** 하단 탭 막대. 아이콘 위에 이름을 두고, 지금 탭은 옅은 브랜드 색 알약이 감싸요 */
export function TabBar<T extends string>({
  items,
  value,
  onChange,
  label = "하단 메뉴",
  className,
}: {
  items: NavItem<T>[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const m = useMotion();
  const { refs, onKey } = useRoving();
  return (
    <nav aria-label={label} className={cn("h-tabbar", className)}>
      <ul>
        {items.map((it, i) => {
          const on = it.value === value;
          return (
            <li key={it.value}>
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                className="h-tabbar-item"
                aria-current={on ? "page" : undefined}
                onClick={() => onChange(it.value)}
                onKeyDown={(e) => onKey(e, i, items.length)}
              >
                <span className="h-tabbar-icon">
                  {on ? <motion.span layoutId={`tb-${id}`} className="h-tabbar-pill" transition={m.spring.settle} /> : null}
                  <span className="h-tabbar-glyph" aria-hidden="true">{it.icon}</span>
                  {it.badge ? <span className="h-tabbar-dot" aria-label={`새 소식 ${it.badge}건`} /> : null}
                </span>
                <span className="h-tabbar-label">{it.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
