import { motion } from "motion/react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import type { Entry } from "@/catalog/types";
import { cn } from "@/ui/kit/lib/utils";
import { LazyWidget } from "./LazyWidget";

const EASE = [0.16, 1, 0.3, 1] as const;

const SPANS = { small: [1, 1], medium: [2, 1], large: [2, 2], xlarge: [4, 2] } as const;

/** 열 수를 읽어 위젯을 빽빽이 놓아 보고, 마지막에 비는 칸이 있으면 그 왼쪽 위젯의 가로 칸을 늘려 채워요. */
function fillSpans(entries: Entry[], cols: number): number[] {
  const spans = entries.map((e) => Math.min(SPANS[e.size][0], cols));
  if (cols < 2) return spans;
  const rows: boolean[][] = [];
  const owner: number[][] = [];
  const cell = (r: number) => {
    while (rows.length <= r) {
      rows.push(Array(cols).fill(false));
      owner.push(Array(cols).fill(-1));
    }
    return r;
  };
  entries.forEach((e, i) => {
    const w = spans[i];
    const h = SPANS[e.size][1];
    for (let r = 0; ; r++) {
      let placed = false;
      for (let c = 0; c + w <= cols; c++) {
        cell(r + h - 1);
        let ok = true;
        for (let y = r; y < r + h && ok; y++) for (let x = c; x < c + w; x++) if (rows[y][x]) ok = false;
        if (!ok) continue;
        for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) { rows[y][x] = true; owner[y][x] = i; }
        placed = true;
        break;
      }
      if (placed) break;
    }
  });
  rows.forEach((row, r) => {
    let c = 0;
    while (c < cols) {
      if (row[c]) { c++; continue; }
      let end = c;
      while (end < cols && !row[end]) end++;
      const left = c > 0 ? owner[r][c - 1] : -1;
      if (left >= 0 && entries[left].size !== "small" && SPANS[entries[left].size][1] === 1 && owner[r - 1]?.[c - 1] !== left) spans[left] += end - c;
      c = end;
    }
  });
  return spans;
}

function useColumns() {
  const ref = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setCols(getComputedStyle(el).gridTemplateColumns.split(" ").length);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, cols };
}

/** 전체 보기: 열이 너비를 채우고, 마지막 줄에 비는 칸은 위젯을 늘려 채워요. */
export function Bento({ entries, onInspect }: { entries: Entry[]; onInspect: (e: Entry) => void }) {
  const { ref, cols } = useColumns();
  const spans = useMemo(() => (cols ? fillSpans(entries, cols) : null), [entries, cols]);
  return (
    <div className="shelf-grid mt-6">
      <div className="bento" ref={ref}>
        {entries.map((e, i) => (
          <LazyWidget key={e.id} entry={e} index={i} onInspect={() => onInspect(e)} style={spans && spans[i] !== SPANS[e.size][0] ? ({ gridColumn: `span ${spans[i]}` } as CSSProperties) : undefined} />
        ))}
      </div>
    </div>
  );
}

/** 한 분류 보기: 위젯 아래에 이름을 달아요. */
export function Shelf({ name, entries, onInspect }: { name: string; entries: Entry[]; onInspect: (e: Entry) => void }) {
  return (
    <section className="shelf-grid mt-10">
      <motion.h2
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="m-0 mb-5 flex items-baseline gap-3 text-[16px] font-semibold text-heading"
      >
        {name}
        <span className="text-[12px] font-normal tabular text-tertiary">{entries.length}</span>
      </motion.h2>
      <div className="gallery">
        {entries.map((entry, i) => {
          const wide = entry.size !== "small";
          return (
            <div key={entry.id} className={cn("relative", wide ? "col-span-2" : "col-span-1")} style={{ gridRow: `span ${entry.size === "large" || entry.size === "xlarge" ? 2 : 1}` }}>
              <div className={cn("gallery-box", wide ? "grid-cols-2" : "grid-cols-1")}>
                <LazyWidget entry={entry} index={i} onInspect={() => onInspect(entry)} />
              </div>
              <button type="button" onClick={() => onInspect(entry)} className="absolute inset-x-0 top-full mt-3 block min-h-11 cursor-pointer px-1 text-center">
                <span className="block text-[14px] font-medium text-heading">{entry.title}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
