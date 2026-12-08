import type { Category, Domain, Entry } from "./types";

export type { Category, Domain, Entry } from "./types";


/** 분야마다 src/widgets/<분야>/catalog.ts 하나. 여기서 모아 order 순으로 이어 붙여요. 새 분야는 폴더와 catalog.ts 만 더하면 돼요 */
type DomainModule = { domain: Domain; categories: Category[]; entries: Entry[] };
const modules = Object.values(import.meta.glob<DomainModule>("/src/widgets/*/catalog.ts", { eager: true })).sort((a, b) => a.domain.order - b.domain.order);

export const domains: Domain[] = modules.map((m) => m.domain);
export const widgetCategories: Category[] = modules.flatMap((m) => m.categories.map((c) => ({ ...c, domain: m.domain.slug })));
export const widgets: Entry[] = modules.flatMap((m) => m.entries.map((e) => ({ ...e, domain: m.domain.slug })));

/** 컴포넌트 탭의 묶음. 위젯 탭의 분야처럼 왼쪽 메뉴의 첫 단계예요. 묶음마다 src/catalog/components/<묶음>.ts 하나 */
export const componentGroups: Domain[] = [
  { slug: "base", name: "기본", order: 1 },
  { slug: "input", name: "입력·선택", order: 2 },
  { slug: "feedback", name: "피드백", order: 3 },
  { slug: "layer", name: "겹치는 층", order: 4 },
  { slug: "display", name: "표시", order: 5 },
  { slug: "chart", name: "차트", order: 6 },
];
type GroupModule = { categories: Category[]; entries: Entry[] };
const groupModules = import.meta.glob<GroupModule>("/src/catalog/components/*.ts", { eager: true });
const groupOf = (slug: string): GroupModule => groupModules[`/src/catalog/components/${slug}.ts`] ?? { categories: [], entries: [] };

export const componentCategories: Category[] = componentGroups.flatMap((g) => groupOf(g.slug).categories.map((c) => ({ ...c, domain: g.slug })));
export const components: Entry[] = componentGroups.flatMap((g) => groupOf(g.slug).entries.map((e) => ({ ...e, domain: g.slug })));

export const count = (list: Entry[], slug: string) => (slug === "all" ? list.length : list.filter((e) => e.category === slug).length);

/** 위젯 파일 본문. 처음 열 때만 읽어요. 컴포넌트 예시는 파일이 따로 없어 null 이에요 */
const sources = import.meta.glob("/src/widgets/*/*.tsx", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
export function loadSource(entry: Entry): Promise<string | null> {
  const load = entry.file ? sources[`/src/widgets/${entry.file}.tsx`] : undefined;
  return load ? load() : Promise.resolve(null);
}
