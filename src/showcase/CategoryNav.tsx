// 위젯 탭 왼쪽 메뉴. 분야 아래에 분류가 붙는 두 단계이고, 접으면 분야 아이콘만 남아요.
import { useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
// 공통 조각
import { cn } from "@/ui/cn";
// 움직임
import { motion } from "motion/react";
// 아이콘
import { Alert20Regular, Apps20Regular, Briefcase20Regular, Cart20Regular, ChevronDown16Regular, DataPie20Regular, Grid20Regular, Home20Regular, Layer20Regular, Options20Regular, PanelLeftContract20Regular, PanelLeftExpand20Regular, Phone20Regular, Square20Regular, Wallet20Regular, Window20Regular } from "@fluentui/react-icons";

export type NavCategory = { slug: string; name: string; count: number };
export type NavDomain = { slug: string; name: string; count: number; categories: NavCategory[] };

type Glyph = ComponentType<{ className?: string }>;

/** 분야 아이콘. 목록에 없는 분야는 기본 아이콘이에요 */
const DOMAIN_GLYPH: Record<string, Glyph> = { finance: Wallet20Regular, apps: Phone20Regular, daily: Home20Regular, work: Briefcase20Regular, shop: Cart20Regular, base: Square20Regular, input: Options20Regular, feedback: Alert20Regular, layer: Layer20Regular, display: Window20Regular, chart: DataPie20Regular };
const glyphOf = (slug: string): Glyph => DOMAIN_GLYPH[slug] ?? Apps20Regular;

/** 보기 값. 전체는 all, 분야는 분야 slug, 분류는 분야/분류 */
export const catKey = (domain: string, category: string) => `${domain}/${category}`;

// 접힘 상태는 모듈 하나에 두고 저장소에도 적어서 탭을 오가도 이어져요
const STORE_KEY = "ds-cat-fold";
const subscribers = new Set<() => void>();
const readStored = () => {
  try {
    return localStorage.getItem(STORE_KEY) === "1";
  } catch {
    return false;
  }
};
let collapsed = readStored();
function toggleFold() {
  collapsed = !collapsed;
  try {
    localStorage.setItem(STORE_KEY, collapsed ? "1" : "0");
  } catch {
    // 저장소가 막혀 있으면 이번 방문 동안만 기억해요
  }
  subscribers.forEach((notify) => notify());
}
export function useCatFold() {
  return useSyncExternalStore(
    (notify) => {
      subscribers.add(notify);
      return () => void subscribers.delete(notify);
    },
    () => collapsed,
  );
}
/** 펼친 폭과 접은 폭. 접어도 누르는 칸은 44px 이에요 */
export const CAT_W = { open: 232, folded: 64 };

/** 오른쪽으로 뜨는 말풍선. 메뉴가 스크롤 영역이라 fixed 로 띄워요 */
function Hint({ text, children }: { text: string; children: ReactNode }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const open = (el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    setPos({ x: box.right + 8, y: box.top + box.height / 2 });
  };
  return (
    <span className="block" onMouseEnter={(e) => open(e.currentTarget)} onFocus={(e) => open(e.currentTarget)} onMouseLeave={() => setPos(null)} onBlur={() => setPos(null)}>
      {children}
      {pos ? (
        <span role="tooltip" style={{ left: pos.x, top: pos.y }} className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[var(--text-default)] px-3 py-1 text-[12px] text-[var(--surface-raised)] shadow-[var(--elev-pop)]">
          {text}
        </span>
      ) : null}
    </span>
  );
}

const PILL = { type: "spring", stiffness: 480, damping: 42 } as const;

/** 메뉴 한 줄. 지금 보는 줄 뒤에는 같은 알약이 미끄러져 와요 */
function Line({ on, onPick, indent, disabled, left, label, count, trailing }: { on: boolean; onPick: () => void; indent?: boolean; disabled?: boolean; left?: ReactNode; label: string; count: number; trailing?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={disabled}
      aria-current={on ? "true" : undefined}
      className={cn(
        "relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent px-3 text-left text-[14px] transition-colors duration-mid disabled:cursor-default disabled:opacity-40",
        indent && "pl-11",
        on ? "font-semibold text-accent-text" : "text-secondary hover:bg-[color-mix(in_oklab,var(--text-default)_6%,transparent)]",
      )}
    >
      {on ? <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-accent-soft" transition={PILL} /> : null}
      {left}
      <span className="relative min-w-0 flex-1 truncate">{label}</span>
      <em className={cn("relative text-[12px] not-italic tabular", on ? "text-accent-text" : "text-tertiary")}>{count}</em>
      {trailing}
    </button>
  );
}

/** 접힌 메뉴의 아이콘 칸 */
function Dot({ on, onPick, text, Glyph }: { on: boolean; onPick: () => void; text: string; Glyph: Glyph }) {
  return (
    <Hint text={text}>
      <button type="button" aria-label={text} aria-current={on ? "true" : undefined} onClick={onPick} className={cn("relative grid size-11 cursor-pointer place-items-center rounded-lg border-0 bg-transparent transition-colors duration-mid", on ? "text-accent-text" : "text-tertiary hover:bg-[color-mix(in_oklab,var(--text-default)_6%,transparent)]")}>
        {on ? <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-accent-soft" transition={PILL} /> : null}
        <Glyph className="relative size-5" />
      </button>
    </Hint>
  );
}

type NavProps = { total: number; domains: NavDomain[]; value: string; onChange: (key: string) => void; className?: string; /** 첫 단계 이름. 위젯 탭은 분야, 컴포넌트 탭은 묶음 */ heading?: string };

/** 넓은 화면의 왼쪽 메뉴. 시트 안에서 스크롤을 따라와요 */
export function CategoryNav({ total, domains, value, onChange, className, heading = "분야" }: NavProps) {
  const shut = useCatFold();
  const activeDomain = value.split("/")[0];
  const label = shut ? "메뉴 펼치기" : "메뉴 접기";
  const FoldGlyph = shut ? PanelLeftExpand20Regular : PanelLeftContract20Regular;
  const foldButton = (
    <Hint text={label}>
      <button type="button" aria-label={label} aria-pressed={shut} onClick={toggleFold} className="grid size-11 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-tertiary transition-colors duration-mid hover:bg-accent-soft hover:text-accent-text">
        <FoldGlyph className="size-5" />
      </button>
    </Hint>
  );

  if (shut) {
    return (
      <nav aria-label={`${heading}와 분류`} className={cn("pb-4", className)}>
        <div className="flex flex-col items-center gap-1">
          {foldButton}
          <Dot on={value === "all"} onPick={() => onChange("all")} text={`전체 ${total}`} Glyph={Grid20Regular} />
          <hr className="my-1 w-full border-0 border-t border-[var(--line-default)]" />
          {domains.map((d) => (
            <Dot key={d.slug} on={activeDomain === d.slug} onPick={() => onChange(d.slug)} text={`${d.name} ${d.count}`} Glyph={glyphOf(d.slug)} />
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label={`${heading}와 분류`} className={cn("pb-4", className)}>
      <div className="flex items-center justify-between pl-3">
        <span className="text-[14px] font-semibold text-default">{heading}</span>
        {foldButton}
      </div>
      <Line on={value === "all"} onPick={() => onChange("all")} left={<Grid20Regular className="relative size-5 shrink-0 text-tertiary" />} label="전체" count={total} />
      {domains.map((d) => {
        const here = activeDomain === d.slug;
        const Glyph = glyphOf(d.slug);
        return (
          <div key={d.slug} className="mt-1">
            <Line
              on={value === d.slug}
              onPick={() => onChange(d.slug)}
              left={<Glyph className={cn("relative size-5 shrink-0", here ? "text-accent-text" : "text-tertiary")} />}
              label={d.name}
              count={d.count}
              trailing={<ChevronDown16Regular aria-hidden className={cn("relative -ml-1 shrink-0 text-tertiary transition-transform duration-mid", here && "rotate-180")} />}
            />
            {here
              ? d.categories.map((c) => <Line key={c.slug} indent on={value === catKey(d.slug, c.slug)} onPick={() => onChange(catKey(d.slug, c.slug))} label={c.name} count={c.count} disabled={c.count === 0} />)
              : null}
          </div>
        );
      })}
    </nav>
  );
}
