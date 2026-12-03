import { AmountDemo, BadgeDemo, BadgeVariantDemo, ButtonDemo, ButtonStateDemo, CardDemo, CtaDemo, FieldDemo, FieldStateDemo, ListDemo, TabsDemo } from "@/showcase/component-demos";
import type { Category, Entry } from "../types";

export const categories: Category[] = [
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
export const entries: Entry[] = [
  { id: "list", title: "리스트 행", description: "행 높이는 밀도를 따르고 44px 아래로 내려가지 않아요", size: "large", category: "list", place: [1, 1], tokens: ["row.min-height", "accent.soft", "text.muted", "widget.surface"], Component: ListDemo },
  { id: "cta", title: "하단 CTA", description: "화면 아래에 붙는 버튼 줄이에요", size: "large", category: "cta", place: [3, 1], tokens: ["cta.bg", "cta.line", "button.bg", "button.radius"], Component: CtaDemo },
  { id: "button", title: "버튼", description: "강조, 보조, 약한 버튼을 한 토큰 묶음에서 만들어요", size: "medium", category: "button", place: [1, 3], tokens: ["button.bg", "button.fg", "button.radius", "button.height", "button.weak-bg"], Component: ButtonDemo },
  { id: "amount", title: "금액", description: "자릿수가 굴러가는 숫자예요. 크기는 숫자 크기 다이얼을 따라요", size: "medium", category: "amount", place: [3, 3], tokens: ["amount.weight", "amount.tracking", "number.lg", "trend.up-text"], Component: AmountDemo },
  { id: "field", title: "입력창", description: "금액을 치면 천 단위가 붙고 한도를 넘으면 오류가 나요", size: "medium", category: "field", place: [1, 4], tokens: ["field.bg", "field.line", "field.radius", "field.height", "status.negative"], Component: FieldDemo },
  { id: "tabs", title: "탭", description: "밑줄 탭과 알약 탭이에요", size: "medium", category: "tabs", place: [3, 4], tokens: ["tab.active", "tab.line", "accent.soft", "line.strong"], Component: TabsDemo },
  { id: "badge", title: "배지", description: "상태와 등락을 짧게 알려요", size: "medium", category: "badge", place: [1, 5], tokens: ["badge.bg", "badge.fg", "badge.radius", "trend.up-soft", "trend.down-soft"], Component: BadgeDemo },
  { id: "card", title: "카드", description: "선 카드와 옅은 카드예요", size: "medium", category: "card", place: [3, 5], tokens: C(["card.line", "card.pad", "accent.soft"]), Component: CardDemo },
  { id: "button-states", title: "버튼 크기와 상태", description: "작게, 보통, 크게와 처리 중, 아이콘만 있는 버튼이에요. 송금을 누르면 고리가 돌다 돌아와요", size: "large", category: "button", tokens: ["button.bg", "button.height", "button.radius", "button.weak-bg", "button.secondary-border"], Component: ButtonStateDemo },
  { id: "badge-variants", title: "배지 변형", description: "상태 점이 붙은 배지와 채운 배지예요. 더하기를 누르면 숫자가 하나씩 늘어요", size: "small", category: "badge", tokens: ["badge.bg", "accent.default", "accent.on", "trend.up-soft"], Component: BadgeVariantDemo },
  { id: "field-states", title: "입력창 상태", description: "이메일을 고치면 확인됨과 오류가 바로 바뀌어요. 비활성 칸은 흐리게 보여요", size: "large", category: "field", tokens: ["field.bg", "field.line", "status.positive", "status.negative", "field.radius"], Component: FieldStateDemo },
];
