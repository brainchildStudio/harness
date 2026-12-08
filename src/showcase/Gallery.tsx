import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Entry } from "@/catalog/types";
import { LazyWidget } from "./LazyWidget";
import { pack } from "./pack";
import type { NavDomain } from "./CategoryNav";
import { catKey } from "./CategoryNav";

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

type Jump = { key: string; name: string };

/** 진열 구역 머리. 번호와 이름, 개수를 한 줄에 두고 오른쪽 분류를 누르면 그 분류만 봐요 */
export function ShelfHead({ no, name, count, jumps, onJump }: { no?: number; name: string; count: number; jumps?: Jump[]; onJump?: (key: string) => void }) {
  return (
    <div className="sc-shelfhead">
      {no ? <span className="sc-eyebrow tabular">{String(no).padStart(2, "0")}</span> : null}
      <h2>{name}</h2>
      <span className="text-[12px] tabular text-tertiary">{count}</span>
      {jumps?.length && onJump ? (
        <span className="sc-shelfhead-cats">
          {jumps.map((j) => (
            <button key={j.key} type="button" onClick={() => onJump(j.key)}>
              {j.name}
            </button>
          ))}
        </span>
      ) : null}
    </div>
  );
}

/** 컴포넌트 탭의 묶음 색인 줄. 묶음을 고르면 그 아래로 분류가 한 줄 더 열려요 */
export function IndexStrip({ total, groups, value, onChange }: { total: number; groups: NavDomain[]; value: string; onChange: (key: string) => void }) {
  const active = value.split("/")[0];
  const chosen = groups.find((g) => g.slug === active);
  const cell = (key: string, on: boolean, no: string, name: string, count: number) => (
    <button key={key} type="button" className="sc-index-cell" aria-current={on ? "true" : undefined} onClick={() => onChange(key)}>
      <span className="sc-eyebrow tabular">{no}</span>
      <span className="flex items-baseline gap-2 whitespace-nowrap text-[14px] font-semibold">
        {name}
        <em className="text-[12px] font-normal not-italic tabular text-tertiary">{count}</em>
      </span>
      {on ? <span className="sc-index-bar" /> : null}
    </button>
  );
  return (
    <nav aria-label="묶음과 분류" className="sc-index">
      <div className="sc-index-row">
        {cell("all", value === "all", "All", "전체", total)}
        {groups.map((g, i) => cell(g.slug, active === g.slug, String(i + 1).padStart(2, "0"), g.name, g.count))}
      </div>
      {chosen ? (
        <div className="sc-index-sub">
          <button type="button" aria-current={value === chosen.slug ? "true" : undefined} onClick={() => onChange(chosen.slug)}>
            모두
          </button>
          {chosen.categories.map((c) => {
            const key = catKey(chosen.slug, c.slug);
            return (
              <button key={key} type="button" disabled={c.count === 0} aria-current={value === key ? "true" : undefined} onClick={() => onChange(key)}>
                {c.name}
              </button>
            );
          })}
        </div>
      ) : null}
    </nav>
  );
}
