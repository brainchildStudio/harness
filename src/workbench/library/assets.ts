import { componentCategories, componentGroups, components, domains, widgetCategories, widgets, type Entry } from "@/catalog";

/** 둘러보기의 에셋 종류 넷 */
export type Kind = "widgets" | "components" | "icons" | "tokens";

/**
 * 고른 에셋 하나. 주소의 ?asset= 값과 일대일이에요.
 *  widget.<분야>.<id>      위젯 한 점          component.<묶음>.<id>  컴포넌트 한 점
 *  widgets[.<분야>[.<분류>]]  위젯 묶음 견본      components[...]        컴포넌트 묶음 견본
 *  icons[.<절>]  tokens[.<절>]
 */
type ShelfAsset = { group?: string; cat?: string; id?: string };
export type Asset = ({ kind: "widgets" } & ShelfAsset) | ({ kind: "components" } & ShelfAsset) | { kind: "icons"; section: string } | { kind: "tokens"; section: string };

/** 쇼케이스의 ICON_SECTIONS, TOKEN_SECTIONS 와 같은 목록이에요. 그쪽 파일은 css 를 끌고 와서 쉘에서는 값만 옮겨 뒀고, 테스트가 같은지 지켜요 */
export const ICON_PARTS = [
  { slug: "grid", label: "아이콘 그리드" },
  { slug: "process", label: "만드는 과정" },
  { slug: "tokens", label: "3D 토큰" },
  { slug: "lint", label: "clay-lint" },
] as const;
export const TOKEN_PARTS = [
  { slug: "color", label: "색" },
  { slug: "type", label: "글자" },
  { slug: "shape", label: "간격과 모서리" },
  { slug: "motion", label: "모션" },
  { slug: "fixes", label: "대비 보정" },
] as const;

export const shelfOf = (kind: "widgets" | "components") =>
  kind === "widgets" ? { groups: domains, cats: widgetCategories, items: widgets } : { groups: componentGroups, cats: componentCategories, items: components };

/** 첫 화면에 여는 위젯 한 점 */
export const DEFAULT_ASSET: Asset = { kind: "widgets", group: widgets[0]?.domain, id: widgets[0]?.id };

export function assetKey(a: Asset): string {
  if (a.kind === "icons" || a.kind === "tokens") return a.section === "all" ? a.kind : `${a.kind}.${a.section}`;
  if (a.id) return `${a.kind === "widgets" ? "widget" : "component"}.${a.group}.${a.id}`;
  return [a.kind, a.group, a.cat].filter(Boolean).join(".");
}

/** 주소 값을 에셋으로. 없는 값이면 null */
export function parseAsset(key: string | null): Asset | null {
  if (!key) return null;
  const [head = "", p1, p2] = key.split(".");
  if (head === "icons" || head === "tokens") {
    const parts: readonly { slug: string }[] = head === "icons" ? ICON_PARTS : TOKEN_PARTS;
    if (!p1) return { kind: head, section: "all" };
    return parts.some((p) => p.slug === p1) ? { kind: head, section: p1 } : null;
  }
  const one = head === "widget" ? "widgets" : head === "component" ? "components" : null;
  if (one) {
    const found = shelfOf(one).items.find((e) => e.domain === p1 && e.id === p2);
    return found ? { kind: one, group: p1, id: p2 } : null;
  }
  if (head !== "widgets" && head !== "components") return null;
  const shelf = shelfOf(head);
  if (!p1) return { kind: head };
  if (!shelf.groups.some((g) => g.slug === p1)) return null;
  if (!p2) return { kind: head, group: p1 };
  return shelf.cats.some((c) => c.domain === p1 && c.slug === p2) ? { kind: head, group: p1, cat: p2 } : null;
}

export function entryOf(a: Asset): Entry | null {
  if (a.kind === "icons" || a.kind === "tokens" || !a.id) return null;
  return shelfOf(a.kind).items.find((e) => e.domain === a.group && e.id === a.id) ?? null;
}

/** 묶음 견본이 보여 주는 에셋들. 한 점이면 그 하나 */
export function entriesOf(a: Asset): Entry[] {
  if (a.kind === "icons" || a.kind === "tokens") return [];
  const one = entryOf(a);
  if (one) return [one];
  const { group, cat } = a;
  return shelfOf(a.kind).items.filter((e) => (!group || e.domain === group) && (!cat || e.category === cat));
}

export const kindNoun = (kind: Kind) => (kind === "widgets" ? "위젯" : kind === "components" ? "컴포넌트" : kind === "icons" ? "아이콘" : "토큰");

/** 중앙 판 머리와 상태줄에 적는 이름 */
export function assetTitle(a: Asset): string {
  if (a.kind === "icons" || a.kind === "tokens") {
    const parts: readonly { slug: string; label: string }[] = a.kind === "icons" ? ICON_PARTS : TOKEN_PARTS;
    return a.section === "all" ? (a.kind === "icons" ? "아이콘 전체" : "토큰 전체") : (parts.find((p) => p.slug === a.section)?.label ?? kindNoun(a.kind));
  }
  const one = entryOf(a);
  if (one) return one.title;
  const shelf = shelfOf(a.kind);
  const { group: gs, cat: cs } = a;
  const group = shelf.groups.find((g) => g.slug === gs)?.name;
  const cat = shelf.cats.find((c) => c.domain === gs && c.slug === cs)?.name;
  return [group ?? `${kindNoun(a.kind)} 전체`, cat].filter(Boolean).join(" · ");
}

/** 왼쪽 찾기 입력이 쓰는 한 줄 */
export const matches = (e: Entry, q: string) => `${e.title} ${e.description} ${e.id}`.toLowerCase().includes(q.trim().toLowerCase());
