import { AmountDemo, BadgeDemo, ButtonDemo, CardDemo, CtaDemo, FieldDemo, ListDemo, TabsDemo } from "@/showcase/component-demos";
import type { Category, Domain, Entry } from "./types";

export type { Category, Domain, Entry } from "./types";


/** 분야마다 src/widgets/<분야>/catalog.ts 하나. 여기서 모아 order 순으로 이어 붙여요. 새 분야는 폴더와 catalog.ts 만 더하면 돼요 */
type DomainModule = { domain: Domain; categories: Category[]; entries: Entry[] };
const modules = Object.values(import.meta.glob<DomainModule>("/src/widgets/*/catalog.ts", { eager: true })).sort((a, b) => a.domain.order - b.domain.order);

export const domains: Domain[] = modules.map((m) => m.domain);
export const widgetCategories: Category[] = modules.flatMap((m) => m.categories.map((c) => ({ ...c, domain: m.domain.slug })));
export const widgets: Entry[] = modules.flatMap((m) => m.entries.map((e) => ({ ...e, domain: m.domain.slug })));

export const componentCategories: Category[] = [
  { slug: "button", name: "버튼" },
  { slug: "amount", name: "금액" },
  { slug: "list", name: "리스트" },
  { slug: "cta", name: "하단 CTA" },
  { slug: "field", name: "입력창" },
  { slug: "tabs", name: "탭" },
  { slug: "badge", name: "배지" },
  { slug: "card", name: "카드" },
];

const C = (extra: string[]) => ["card.radius", "card.bg", ...extra];
export const components: Entry[] = [
  { id: "list", title: "리스트 행", description: "행 높이는 밀도를 따르고 44px 아래로 내려가지 않아요", size: "large", category: "list", place: [1, 1], tokens: ["row.min-height", "accent.soft", "text.muted", "widget.surface"], Component: ListDemo },
  { id: "cta", title: "하단 CTA", description: "화면 아래에 붙는 버튼 줄이에요", size: "large", category: "cta", place: [3, 1], tokens: ["cta.bg", "cta.line", "button.bg", "button.radius"], Component: CtaDemo },
  { id: "button", title: "버튼", description: "강조, 보조, 약한 버튼을 한 토큰 묶음에서 만들어요", size: "medium", category: "button", place: [1, 3], tokens: ["button.bg", "button.fg", "button.radius", "button.height", "button.weak-bg"], Component: ButtonDemo },
  { id: "amount", title: "금액", description: "자릿수가 굴러가는 숫자예요. 크기는 숫자 크기 다이얼을 따라요", size: "medium", category: "amount", place: [3, 3], tokens: ["amount.weight", "amount.tracking", "number.lg", "trend.up-text"], Component: AmountDemo },
  { id: "field", title: "입력창", description: "금액을 치면 천 단위가 붙고 한도를 넘으면 오류가 나요", size: "medium", category: "field", place: [1, 4], tokens: ["field.bg", "field.line", "field.radius", "field.height", "status.negative"], Component: FieldDemo },
  { id: "tabs", title: "탭", description: "밑줄 탭과 알약 탭이에요", size: "medium", category: "tabs", place: [3, 4], tokens: ["tab.active", "tab.line", "accent.soft", "line.strong"], Component: TabsDemo },
  { id: "badge", title: "배지", description: "상태와 등락을 짧게 알려요", size: "medium", category: "badge", place: [1, 5], tokens: ["badge.bg", "badge.fg", "badge.radius", "trend.up-soft", "trend.down-soft"], Component: BadgeDemo },
  { id: "card", title: "카드", description: "선 카드와 옅은 카드예요", size: "medium", category: "card", place: [3, 5], tokens: C(["card.line", "card.pad", "accent.soft"]), Component: CardDemo },
];

export const count = (list: Entry[], slug: string) => (slug === "all" ? list.length : list.filter((e) => e.category === slug).length);

/** 위젯 파일 본문. 처음 열 때만 읽어요. 컴포넌트 예시는 파일이 따로 없어 null 이에요 */
const sources = import.meta.glob("/src/widgets/*/*.tsx", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
export function loadSource(entry: Entry): Promise<string | null> {
  const load = entry.file ? sources[`/src/widgets/${entry.file}.tsx`] : undefined;
  return load ? load() : Promise.resolve(null);
}
