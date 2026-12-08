import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDown12Filled, ArrowUp12Filled, Checkmark12Filled } from "@fluentui/react-icons";
import { cn } from "@/ui/cn";

export type Column<T> = {
  key: string;
  header: string;
  /** right 는 숫자 열. 자릿수가 맞게 고정폭으로 그려요 */
  align?: "left" | "right";
  sortable?: boolean;
  /** 정렬에 쓰는 값. 없으면 row[key] */
  sortBy?: (row: T) => string | number;
  render?: (row: T) => ReactNode;
  /** 열 최소 폭 */
  min?: number;
};

type Dir = "asc" | "desc";

/**
 * 표. 열 머리를 누르면 오름차순, 내림차순, 원래 순서로 돌아가요.
 * selectable 이면 맨 앞 체크 칸이 생기고 머리의 체크가 전체 선택을 맡아요.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectable = false,
  selected,
  onSelectedChange,
  caption,
  className,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (keys: string[]) => void;
  caption: string;
  className?: string;
}) {
  const [sort, setSort] = useState<{ key: string; dir: Dir } | null>(null);
  const [own, setOwn] = useState<string[]>([]);
  const sel = selected ?? own;
  const setSel = (k: string[]) => (onSelectedChange ? onSelectedChange(k) : setOwn(k));

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const val = (r: T) => (col.sortBy ? col.sortBy(r) : ((r as Record<string, unknown>)[col.key] as string | number));
    const sign = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "ko")) * sign;
    });
  }, [rows, columns, sort]);

  const cycle = (key: string) =>
    setSort((s) => (!s || s.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));

  const keys = rows.map(rowKey);
  const all = keys.length > 0 && keys.every((k) => sel.includes(k));
  const some = sel.length > 0 && !all;
  const flip = (k: string) => setSel(sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k]);

  const box = (on: boolean, mixed: boolean, name: string, click: () => void) => (
    <button type="button" role="checkbox" aria-checked={mixed ? "mixed" : on} aria-label={name} className="h-tbl-check" onClick={click}>
      <span data-on={on || mixed} aria-hidden="true">
        {mixed ? <span className="h-tbl-dash" /> : on ? <Checkmark12Filled /> : null}
      </span>
    </button>
  );

  return (
    <div className={cn("h-tbl-wrap", className)} tabIndex={0} role="region" aria-label={caption}>
      <table className="h-tbl">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {selectable ? <th className="h-tbl-sel">{box(all, some, "전체 선택", () => setSel(all ? [] : keys))}</th> : null}
            {columns.map((c) => {
              const dir = sort?.key === c.key ? sort.dir : null;
              return (
                <th key={c.key} data-align={c.align ?? "left"} style={c.min ? { minWidth: c.min } : undefined} aria-sort={dir ? (dir === "asc" ? "ascending" : "descending") : c.sortable ? "none" : undefined}>
                  {c.sortable ? (
                    <button type="button" className="h-tbl-sort" onClick={() => cycle(c.key)}>
                      <span>{c.header}</span>
                      <span className="h-tbl-arrow" data-dir={dir ?? "none"} aria-hidden="true">
                        {dir === "desc" ? <ArrowDown12Filled /> : <ArrowUp12Filled />}
                      </span>
                    </button>
                  ) : (
                    <span className="h-tbl-plain">{c.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => {
            const k = rowKey(r);
            const on = sel.includes(k);
            return (
              <tr key={k} data-selected={on}>
                {selectable ? <td className="h-tbl-sel">{box(on, false, "행 선택", () => flip(k))}</td> : null}
                {columns.map((c) => (
                  <td key={c.key} data-align={c.align ?? "left"} className={c.align === "right" ? "tabular" : undefined}>
                    {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
