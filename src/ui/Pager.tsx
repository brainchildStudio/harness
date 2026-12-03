import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ChevronLeft20Regular, ChevronRight20Regular } from "@fluentui/react-icons";
import { cn } from "@/ui/cn";

const ELL = "…" as const;

/** 현재 쪽 둘레로 slots 칸 안에 들어가는 쪽 번호 목록(slots 5 이상). 처음과 끝은 늘 남기고 빠진 곳은 줄임표로 채워요 */
export function pageWindow(page: number, total: number, slots: number): (number | typeof ELL)[] {
  if (total <= slots) return Array.from({ length: total }, (_, i) => i + 1);
  const run = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const head = slots - 2;
  if (page <= head - 1) return [...run(1, head), ELL, total];
  if (page >= total - head + 2) return [1, ELL, ...run(total - head + 1, total)];
  const mid = slots - 4;
  const from = page - Math.floor((mid - 1) / 2);
  return [1, ELL, ...run(from, from + mid - 1), ELL, total];
}

/** 쪽 이동. 번호형은 줄어든 폭에 맞춰 보이는 번호 수를 줄이고, 점형은 쪽이 적을 때 써요 */
export function Pager({
  page,
  total,
  onChange,
  variant = "number",
  label = "쪽 이동",
  className,
}: {
  page: number;
  total: number;
  onChange: (p: number) => void;
  variant?: "number" | "dot";
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [slots, setSlots] = useState(7);

  useEffect(() => {
    const el = ref.current;
    if (!el || variant !== "number" || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const fit = Math.floor(e.contentRect.width / 44) - 2;
      setSlots(Math.min(9, fit));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [variant]);

  const go = (p: number) => onChange(Math.max(1, Math.min(total, p)));
  const arrow = (dir: -1 | 1, icon: ReactNode, name: string) => (
    <button type="button" className="h-pager-btn" aria-label={name} disabled={dir < 0 ? page <= 1 : page >= total} onClick={() => go(page + dir)}>
      {icon}
    </button>
  );

  if (variant === "dot") {
    return (
      <nav ref={ref} aria-label={label} className={cn("h-pager", className)} data-variant="dot">
        {Array.from({ length: total }, (_, i) => i + 1).map((p) => (
          <button key={p} type="button" className="h-pager-dot" aria-label={`${p}쪽`} aria-current={p === page ? "page" : undefined} onClick={() => go(p)}>
            <span aria-hidden="true" />
          </button>
        ))}
      </nav>
    );
  }

  if (slots < 5) {
    return (
      <nav ref={ref} aria-label={label} className={cn("h-pager", className)} data-variant="compact">
        {arrow(-1, <ChevronLeft20Regular />, "이전 쪽")}
        <span className="h-pager-now tabular" aria-current="page">
          {page} / {total}
        </span>
        {arrow(1, <ChevronRight20Regular />, "다음 쪽")}
      </nav>
    );
  }
  const items = pageWindow(page, total, slots);
  return (
    <nav ref={ref} aria-label={label} className={cn("h-pager", className)} data-variant="number">
      {arrow(-1, <ChevronLeft20Regular />, "이전 쪽")}
      {items.map((it, i) =>
        it === ELL ? (
          <span key={`e${i}`} className="h-pager-gap" aria-hidden="true">
            {ELL}
          </span>
        ) : (
          <button key={it} type="button" className="h-pager-btn tabular" aria-label={`${it}쪽`} aria-current={it === page ? "page" : undefined} onClick={() => go(it)}>
            <span>{it}</span>
          </button>
        ),
      )}
      {arrow(1, <ChevronRight20Regular />, "다음 쪽")}
    </nav>
  );
}
