import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Entry } from "@/catalog/types";
import { LazyWidget } from "./LazyWidget";
import { pack } from "./pack";

type BoardProps = { entries: Entry[]; onInspect: (e: Entry) => void };

/** 격자 요소가 지금 몇 열로 그려지는지 잰다. 폭이 바뀌면 다시 재요 */
function useGridColumns() {
  const host = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(0);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const read = () => setColumns(getComputedStyle(el).gridTemplateColumns.split(" ").length);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [host, columns] as const;
}

/** 위젯 목록을 크기만으로 빈칸 없이 채운 진열 판. 자리는 열 수에서 계산해요 */
export function Board({ entries, onInspect }: BoardProps) {
  const [host, columns] = useGridColumns();
  const slots = useMemo(() => (columns > 0 ? pack(entries.map((e) => e.size), columns) : null), [entries, columns]);
  return (
    <div className="shelf-grid">
      <div className="bento" ref={host}>
        {entries.map((entry, i) => {
          const s = slots?.[i];
          const style: CSSProperties | undefined = s ? { gridColumn: `${s.col + 1} / span ${s.w}`, gridRow: `${s.row + 1} / span ${s.h}` } : undefined;
          return <LazyWidget key={entry.id} entry={entry} index={i} style={style} onInspect={() => onInspect(entry)} />;
        })}
      </div>
    </div>
  );
}
