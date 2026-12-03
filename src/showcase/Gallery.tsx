import { cn } from "@/ui/cn";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Entry } from "@/catalog/types";
import { LazyWidget } from "./LazyWidget";

const SETTLE = [0.16, 1, 0.3, 1] as const;

/** 크기별 [가로 칸, 세로 칸] */
const FOOTPRINT = { xlarge: [4, 2], large: [2, 2], medium: [2, 1], small: [1, 1] } as const;

type Board = { used: boolean[][]; who: number[][] };

function ensureRows(b: Board, upTo: number, cols: number) {
  while (b.used.length <= upTo) {
    b.used.push(new Array<boolean>(cols).fill(false));
    b.who.push(new Array<number>(cols).fill(-1));
  }
}

/** (row, col) 에서 w x h 칸이 모두 비었는지 */
function isFree(b: Board, row: number, col: number, w: number, h: number): boolean {
  for (let y = row; y < row + h; y++) {
    for (let x = col; x < col + w; x++) if (b.used[y][x]) return false;
  }
  return true;
}

function claim(b: Board, row: number, col: number, w: number, h: number, id: number) {
  for (let y = row; y < row + h; y++) {
    for (let x = col; x < col + w; x++) {
      b.used[y][x] = true;
      b.who[y][x] = id;
    }
  }
}

/**
 * 열 수에 맞춰 위젯을 앞에서부터 빈자리에 놓아 보고,
 * 줄 끝에 남는 빈칸은 그 왼쪽에 있는 한 줄짜리 위젯을 가로로 늘려 메운다.
 */
function fillSpans(entries: Entry[], cols: number): number[] {
  const widths = entries.map((e) => Math.min(FOOTPRINT[e.size][0], cols));
  if (cols < 2) return widths;
  const board: Board = { used: [], who: [] };

  entries.forEach((e, id) => {
    const w = widths[id];
    const h = FOOTPRINT[e.size][1];
    for (let row = 0; ; row++) {
      ensureRows(board, row + h - 1, cols);
      const col = Array.from({ length: cols - w + 1 }, (_, c) => c).find((c) => isFree(board, row, c, w, h));
      if (col !== undefined) {
        claim(board, row, col, w, h, id);
        return;
      }
    }
  });

  board.used.forEach((line, row) => {
    for (let c = 0; c < cols; ) {
      if (line[c]) {
        c++;
        continue;
      }
      let gapEnd = c;
      while (gapEnd < cols && !line[gapEnd]) gapEnd++;
      const left = c > 0 ? board.who[row][c - 1] : -1;
      const stretchable = left >= 0 && entries[left].size !== "small" && FOOTPRINT[entries[left].size][1] === 1 && board.who[row - 1]?.[c - 1] !== left;
      if (stretchable) widths[left] += gapEnd - c;
      c = gapEnd;
    }
  });
  return widths;
}

/** 격자 요소가 지금 몇 열인지 */
function useColumnCount() {
  const ref = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setCols(getComputedStyle(el).gridTemplateColumns.split(" ").length);
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);
  return { ref, cols };
}

type ShelfProps = { entries: Entry[]; onInspect: (e: Entry) => void };

/** 전체 보기. 열이 너비를 채우고 마지막 줄의 빈칸은 위젯이 늘어나 메워요. */
export function Bento({ entries, onInspect }: ShelfProps) {
  const { ref, cols } = useColumnCount();
  const spans = useMemo(() => (cols ? fillSpans(entries, cols) : null), [entries, cols]);
  return (
    <div className="shelf-grid mt-6">
      <div className="bento" ref={ref}>
        {entries.map((entry, i) => {
          const stretched = spans && spans[i] !== FOOTPRINT[entry.size][0];
          const style = stretched ? ({ gridColumn: `span ${spans[i]}` } as CSSProperties) : undefined;
          return <LazyWidget key={entry.id} entry={entry} index={i} style={style} onInspect={() => onInspect(entry)} />;
        })}
      </div>
    </div>
  );
}

/** 분류 하나. 위젯 밑에 이름을 붙여요. */
export function Shelf({ name, entries, onInspect }: ShelfProps & { name: string }) {
  return (
    <section className="shelf-grid mt-10">
      <motion.h2
        className="m-0 mb-5 flex items-baseline gap-3 text-[16px] font-semibold text-heading"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: SETTLE }}
      >
        {name}
        <span className="text-[12px] font-normal tabular text-tertiary">{entries.length}</span>
      </motion.h2>
      <div className="gallery">
        {entries.map((entry, i) => {
          const wide = entry.size !== "small";
          const tall = entry.size === "large" || entry.size === "xlarge";
          return (
            <div key={entry.id} className={cn("relative", wide ? "col-span-2" : "col-span-1")} style={{ gridRow: `span ${tall ? 2 : 1}` }}>
              <div className={cn("gallery-box", wide ? "grid-cols-2" : "grid-cols-1")}>
                <LazyWidget entry={entry} index={i} onInspect={() => onInspect(entry)} />
              </div>
              <button type="button" className="absolute inset-x-0 top-full mt-3 block min-h-11 cursor-pointer px-1 text-center" onClick={() => onInspect(entry)}>
                <span className="block text-[14px] font-medium text-heading">{entry.title}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
