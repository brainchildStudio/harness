// 구조는 참고 키트의 왼쪽 목록(전체 줄, 묶음 제목, 아이콘과 개수)을 옮기고 우리 토큰과 44px 높이로 맞춘 것
import { Apps20Regular, ArrowSwap20Regular, Cart20Regular, ChartMultiple20Regular, Grid20Regular, Payment20Regular, PanelLeftContract20Regular, PanelLeftExpand20Regular, Receipt20Regular, Target20Regular, Wallet20Regular } from "@fluentui/react-icons";
import { motion } from "motion/react";
import { useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { cn } from "@/ui/kit/lib/utils";
import type { SideItem } from "./Chips";

type Icon = ComponentType<{ className?: string }>;

/** 분류 slug 별 아이콘과 묶음. 카탈로그에 아직 이 값이 없어서 여기서 정하고, 모르는 slug 는 기본 아이콘과 「그 밖」 묶음이에요 */
const META: Record<string, { Icon: Icon; group: string }> = {
  asset: { Icon: Wallet20Regular, group: "금융" },
  transfer: { Icon: ArrowSwap20Regular, group: "금융" },
  stock: { Icon: ChartMultiple20Regular, group: "금융" },
  card: { Icon: Payment20Regular, group: "금융" },
  spend: { Icon: Receipt20Regular, group: "금융" },
  goal: { Icon: Target20Regular, group: "금융" },
  shop: { Icon: Cart20Regular, group: "커머스" },
};
const FALLBACK = { Icon: Apps20Regular, group: "그 밖" };

// 접힘 상태. 탭을 오가도 이어지게 모듈에 두고 localStorage 에 남겨요(팀 스페이스 왼쪽 메뉴와 같은 방식)
const FOLD_KEY = "ds-cat-fold";
const listeners = new Set<() => void>();
let folded = (() => {
  try {
    return localStorage.getItem(FOLD_KEY) === "1";
  } catch {
    return false;
  }
})();
function setFolded(next: boolean) {
  folded = next;
  try {
    localStorage.setItem(FOLD_KEY, next ? "1" : "0");
  } catch {
    // 저장소가 막혀 있으면 이번 방문 동안만 기억해요
  }
  listeners.forEach((fn) => fn());
}
export function useCatFold() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => folded,
  );
}
/** 열린 폭과 접힌 폭. 팀 스페이스는 240/48(32px 칸)이고 여기는 터치 44px 칸이라 216/64 */
export const CAT_W = { open: 216, folded: 64 };

/** 오른쪽에 뜨는 말풍선. 목록이 스크롤 영역이라 잘리지 않게 fixed 로 띄워요 */
function Tip({ text, children }: { text: string; children: ReactNode }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const show = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setAt({ x: r.right + 8, y: r.top + r.height / 2 });
  };
  return (
    <span className="block" onMouseEnter={(e) => show(e.currentTarget)} onMouseLeave={() => setAt(null)} onFocus={(e) => show(e.currentTarget)} onBlur={() => setAt(null)}>
      {children}
      {at ? (
        <span role="tooltip" style={{ left: at.x, top: at.y }} className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[var(--text-default)] px-3 py-1 text-[12px] text-[var(--surface-raised)] shadow-[var(--elev-pop)]">
          {text}
        </span>
      ) : null}
    </span>
  );
}

function FoldButton({ isFolded }: { isFolded: boolean }) {
  const label = isFolded ? "메뉴 펼치기" : "메뉴 접기";
  const Icon = isFolded ? PanelLeftExpand20Regular : PanelLeftContract20Regular;
  return (
    <Tip text={label}>
      <button type="button" aria-label={label} aria-pressed={isFolded} onClick={() => setFolded(!isFolded)} className="grid size-11 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-tertiary transition-colors duration-mid hover:bg-accent-soft hover:text-accent-text">
        <Icon className="size-5" />
      </button>
    </Tip>
  );
}

/** 넓은 화면의 분류 목록. 시트 왼쪽에 붙어 스크롤해도 따라와요 */
export function CategoryNav({ items, value, onChange, className }: { items: SideItem[]; value: string; onChange: (slug: string) => void; className?: string }) {
  const all = items.find((i) => i.slug === "all");
  const groups: { name: string; items: (SideItem & { Icon: Icon })[] }[] = [];
  for (const it of items) {
    if (it.slug === "all") continue;
    const m = META[it.slug] ?? FALLBACK;
    const g = groups.find((x) => x.name === m.group) ?? (groups.push({ name: m.group, items: [] }), groups[groups.length - 1]);
    g.items.push({ ...it, Icon: m.Icon });
  }

  const isFolded = useCatFold();

  const Row = ({ slug, label, count, Icon }: { slug: string; label: string; count: number; Icon: Icon }) => {
    const on = value === slug;
    return (
      <button
        type="button"
        onClick={() => !on && onChange(slug)}
        aria-current={on ? "true" : undefined}
        disabled={count === 0}
        className={cn(
          "relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent px-3 text-left text-[14px] transition-colors duration-mid",
          on ? "font-semibold text-accent-text" : "text-secondary hover:bg-accent-soft",
          count === 0 && "cursor-default opacity-40 hover:bg-transparent",
        )}
      >
        {on ? <motion.span layoutId="side-pill" className="absolute inset-0 rounded-lg bg-accent-soft" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
        <Icon className={cn("relative size-5 shrink-0", on ? "text-accent-text" : "text-tertiary")} />
        <span className="relative flex-1 truncate">{label}</span>
        <em className={cn("relative text-[12px] not-italic tabular", on ? "text-accent-text" : "text-tertiary")}>{count}</em>
      </button>
    );
  };

  // 접힌 열: 아이콘만 세로로. 이름과 개수는 말풍선, 지금 분류는 같은 알약으로 표시해요
  const Cell = ({ slug, label, count, Icon }: { slug: string; label: string; count: number; Icon: Icon }) => {
    const on = value === slug;
    return (
      <Tip text={`${label} ${count}`}>
        <button
          type="button"
          aria-label={`${label} ${count}`}
          onClick={() => !on && onChange(slug)}
          aria-current={on ? "true" : undefined}
          disabled={count === 0}
          className={cn(
            "relative grid size-11 cursor-pointer place-items-center rounded-lg border-0 bg-transparent transition-colors duration-mid",
            on ? "text-accent-text" : "text-tertiary hover:bg-accent-soft",
            count === 0 && "cursor-default opacity-40 hover:bg-transparent",
          )}
        >
          {on ? <motion.span layoutId="side-pill" className="absolute inset-0 rounded-lg bg-accent-soft" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
          <Icon className="relative size-5" />
        </button>
      </Tip>
    );
  };

  if (isFolded) {
    return (
      <nav aria-label="분류" className={cn("pb-4", className)}>
       <div className="flex flex-col items-center">
        <FoldButton isFolded />
        {all ? (
          <div className="mt-3">
            <Cell slug="all" label={all.label} count={all.count} Icon={Grid20Regular} />
          </div>
        ) : null}
        {groups.map((g) => (
          <div key={g.name} className="mt-3 flex w-full flex-col items-center border-t border-[var(--line-default)] pt-3">
            {g.items.map((it) => (
              <Cell key={it.slug} slug={it.slug} label={it.label} count={it.count} Icon={it.Icon} />
            ))}
          </div>
        ))}
       </div>
      </nav>
    );
  }

  return (
    <nav aria-label="분류" className={cn("pb-4", className)}>
      <div className="flex items-center justify-between pl-3">
        <span className="text-[14px] font-semibold text-default">분류</span>
        <FoldButton isFolded={false} />
      </div>
      {all ? <Row slug="all" label={all.label} count={all.count} Icon={Grid20Regular} /> : null}
      {groups.map((g) => (
        <div key={g.name} className="mt-4">
          <div className="mb-1 px-3 text-[12px] font-semibold text-tertiary">{g.name}</div>
          {g.items.map((it) => (
            <Row key={it.slug} slug={it.slug} label={it.label} count={it.count} Icon={it.Icon} />
          ))}
        </div>
      ))}
    </nav>
  );
}
