import { AccountBalanceWidget, CreditScoreWidget, FxTransferWidget, PropertyValueWidget, SavingsGoalWidget, SpendCalendarWidget, SpendingWidget, UpcomingBillsWidget, WatchlistWidget } from "@/widgets";
import { AmountDemo, BadgeDemo, ButtonDemo, CardDemo, CtaDemo, FieldDemo, ListDemo, TabsDemo } from "@/showcase/component-demos";
import type { Category, Entry } from "./types";

export type { Category, Entry } from "./types";

const W = ["widget.surface", "widget.radius", "trend.up", "trend.down", "series.1"];

/** 금융 위젯 아홉 개. 면적 합이 16칸이라 전체 보기가 4x4 사각형으로 딱 맞아요. */
export const widgetCategories: Category[] = [
  { slug: "asset", name: "자산" },
  { slug: "transfer", name: "송금" },
  { slug: "stock", name: "증권" },
  { slug: "card", name: "카드" },
  { slug: "spend", name: "소비" },
  { slug: "goal", name: "목표" },
];

export const widgets: Entry[] = [
  { id: "spending", title: "카드 사용액", description: "한도를 눈금으로 둔 막대와 많이 쓴 순서의 목록이에요. 항목을 누르면 합계에서 빠져요", size: "large", category: "card", place: [1, 1], tokens: ["widget.surface", "widget.radius", "series.1", "series.2", "accent.default"], Component: SpendingWidget },
  { id: "watchlist", title: "관심 종목", description: "세 종목을 나란한 타일로 견줘요. 시세가 움직이고 등락률과 금액을 바꿔 봐요", size: "medium", category: "stock", place: [3, 1], tokens: W, Component: WatchlistWidget },
  { id: "fx", title: "해외송금", description: "같은 금액을 세 경로로 보내면 받는 돈이 얼마나 다른지 막대로 견줘요", size: "medium", category: "transfer", place: [3, 2], tokens: ["widget.surface", "series.2", "trend.up", "trend.down", "button.radius"], Component: FxTransferWidget },
  { id: "bills", title: "납부 예정", description: "가장 가까운 납부일을 D-day 로 크게 보이고 나머지 일정을 줄 세워요", size: "medium", category: "spend", place: [1, 3], tokens: ["widget.surface", "accent.default", "series.3", "button.bg", "button.radius"], Component: UpcomingBillsWidget },
  { id: "balance", title: "통장 잔액", description: "월급일까지 남은 날을 눈금으로, 하루에 쓸 수 있는 돈을 숫자로 보여요. 눌러서 가릴 수 있어요", size: "small", category: "asset", place: [3, 3], tokens: ["widget.surface", "accent.default", "trend.up", "series.2"], Component: AccountBalanceWidget },
  { id: "credit", title: "신용점수", description: "점수가 등급 계단 위에 놓여요. 누르면 점수에 영향을 준 요인이 나와요", size: "small", category: "asset", place: [4, 3], tokens: ["widget.surface", "series.4", "status.positive", "status.warning"], Component: CreditScoreWidget },
  { id: "property", title: "집 시세", description: "차트를 훑으면 그 달의 시세를 읽을 수 있어요", size: "medium", category: "asset", place: [1, 4], tokens: ["widget.surface", "series.3", "trend.up", "trend.down"], Component: PropertyValueWidget },
  { id: "savings", title: "여행 적금", description: "적금을 비행 길로 그렸어요. 입금하면 비행기가 앞으로 나가요", size: "small", category: "goal", place: [3, 4], tokens: ["widget.surface", "series.2", "button.bg", "accent.soft"], Component: SavingsGoalWidget },
  { id: "calendar", title: "하루 소비", description: "날짜마다 방울 하나, 많이 쓴 날일수록 커요. 훑으면 그날 금액이 나와요", size: "small", category: "spend", place: [4, 4], tokens: ["widget.surface", "series.2", "series.3"], Component: SpendCalendarWidget },
];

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
