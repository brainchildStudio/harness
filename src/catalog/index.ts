import { AccountBalanceWidget, ConversionFunnelWidget, CreditScoreWidget, CustomerReviewsWidget, FlashSaleWidget, LiveOrdersMapWidget, LiveSalesWidget, LowStockWidget, OrderHeatmapWidget, PaymentApprovalsWidget, ReturnReasonsWidget, ShipCutoffWidget, TopProductsWidget, FxTransferWidget, PropertyValueWidget, SavingsGoalWidget, SpendCalendarWidget, SpendingWidget, UpcomingBillsWidget, WatchlistWidget, CardPerksWidget, CashFlowWidget, FraudAlertWidget, FrequentSendWidget, SplitBillWidget, SubscriptionsWidget, DividendCalendarWidget, LoanRepayWidget, PensionGrowthWidget, PortfolioRebalanceWidget, TaxRefundWidget } from "@/widgets";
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
  { slug: "shop", name: "쇼핑" },
];

export const widgets: Entry[] = [
  { id: "spending", file: "spending", title: "카드 사용액", description: "한도를 눈금으로 둔 막대와 많이 쓴 순서의 목록이에요. 항목을 누르면 합계에서 빠져요", size: "large", category: "card", place: [1, 1], tokens: ["widget.surface", "widget.radius", "series.1", "series.2", "accent.default"], Component: SpendingWidget },
  { id: "watchlist", file: "watchlist", title: "관심 종목", description: "세 종목을 나란한 타일로 견줘요. 시세가 움직이고 등락률과 금액을 바꿔 봐요", size: "medium", category: "stock", place: [3, 1], tokens: W, Component: WatchlistWidget },
  { id: "fx", file: "fx-transfer", title: "해외송금", description: "같은 금액을 세 경로로 보내면 받는 돈이 얼마나 다른지 막대로 견줘요", size: "medium", category: "transfer", place: [3, 2], tokens: ["widget.surface", "series.2", "trend.up", "trend.down", "button.radius"], Component: FxTransferWidget },
  { id: "bills", file: "upcoming-bills", title: "납부 예정", description: "가장 가까운 납부일을 D-day 로 크게 보이고 나머지 일정을 줄 세워요", size: "medium", category: "spend", place: [1, 3], tokens: ["widget.surface", "accent.default", "series.3", "button.bg", "button.radius"], Component: UpcomingBillsWidget },
  { id: "balance", file: "account-balance", title: "통장 잔액", description: "월급일까지 남은 날을 눈금으로, 하루에 쓸 수 있는 돈을 숫자로 보여요. 눌러서 가릴 수 있어요", size: "small", category: "asset", place: [3, 3], tokens: ["widget.surface", "accent.default", "trend.up", "series.2"], Component: AccountBalanceWidget },
  { id: "credit", file: "credit-score", title: "신용점수", description: "점수가 등급 계단 위에 놓여요. 누르면 점수에 영향을 준 요인이 나와요", size: "small", category: "asset", place: [4, 3], tokens: ["widget.surface", "series.4", "status.positive", "status.warning"], Component: CreditScoreWidget },
  { id: "property", file: "property-value", title: "집 시세", description: "차트를 훑으면 그 달의 시세를 읽을 수 있어요", size: "medium", category: "asset", place: [1, 4], tokens: ["widget.surface", "series.3", "trend.up", "trend.down"], Component: PropertyValueWidget },
  { id: "savings", file: "savings-goal", title: "여행 적금", description: "적금을 비행 길로 그렸어요. 입금하면 비행기가 앞으로 나가요", size: "small", category: "goal", place: [3, 4], tokens: ["widget.surface", "series.2", "button.bg", "accent.soft"], Component: SavingsGoalWidget },
  { id: "calendar", file: "spend-calendar", title: "하루 소비", description: "날짜마다 방울 하나, 많이 쓴 날일수록 커요. 훑으면 그날 금액이 나와요", size: "small", category: "spend", place: [4, 4], tokens: ["widget.surface", "series.2", "series.3"], Component: SpendCalendarWidget },
  { id: "cash-flow", file: "cash-flow", title: "현금 흐름", description: "이번 달 들어온 돈은 위로, 나간 돈은 아래로 한 축에 세워요. 달을 훑거나 누르면 순입금과 저축률이 굴러가요", size: "medium", category: "asset", tokens: ["widget.surface", "series.2", "series.3", "accent.soft", "status.negative"], Component: CashFlowWidget },
  { id: "fraud-alert", file: "fraud-alert", title: "이상 거래", description: "낯선 결제 한 건을 알려요. 「내가 쓴 것」이나 「막기」를 고르면 상태와 숫자가 바뀌어요", size: "small", category: "card", tokens: ["widget.surface", "status.negative", "accent.soft", "button.bg", "button.radius"], Component: FraudAlertWidget },
  { id: "frequent-send", file: "frequent-send", title: "자주 보내는 사람", description: "최근 보낸 사람을 누르면 금액 칩이 나와요. 칩을 누를 때마다 보낼 금액이 굴러 올라가요", size: "small", category: "transfer", tokens: ["widget.surface", "series.1", "series.2", "accent.soft", "button.radius"], Component: FrequentSendWidget },
  { id: "split-bill", file: "split-bill", title: "나눠 내기", description: "모임 비용을 사람 수로 나눠요. 돈을 받은 사람을 하나씩 누르면 받은 돈이 차오르고 막대가 채워져요", size: "medium", category: "transfer", tokens: ["widget.surface", "accent.default", "accent.soft", "status.positive"], Component: SplitBillWidget },
  { id: "card-perks", file: "card-perks", title: "카드 실적", description: "이번 달 사용액을 혜택 구간 셋의 눈금에 놓아요. 결제를 더하면 눈금이 차고 남은 금액이 줄어요", size: "small", category: "card", tokens: ["widget.surface", "accent.default", "status.positive", "button.radius"], Component: CardPerksWidget },
  { id: "subscriptions", file: "subscriptions", title: "구독 정리", description: "매달 나가는 구독 목록이에요. 안 쓴 지 오래된 것에 표시가 붙고, 끄면 합계와 1년 절약액이 줄고 늘어요", size: "medium", category: "spend", tokens: ["widget.surface", "accent.default", "status.warning", "status.positive"], Component: SubscriptionsWidget },
  { id: "rebalance", file: "portfolio-rebalance", title: "비중 맞추기", description: "지금 비중과 목표 비중을 막대로 나란히 놓았어요. 맞추기를 누르면 막대가 목표로 움직이고 사고팔 금액이 보여요", size: "medium", category: "stock", tokens: ["widget.surface", "series.1", "series.2", "trend.up-text", "button.radius"], Component: PortfolioRebalanceWidget },
  { id: "dividends", file: "dividend-calendar", title: "배당 달력", description: "열두 달 중 배당 받는 달에 점이 켜져요. 달을 누르면 그 달 금액이 굴러 나와요", size: "medium", category: "stock", tokens: ["widget.surface", "series.5", "accent.soft", "line.strong"], Component: DividendCalendarWidget },
  { id: "loan", file: "loan-repay", title: "대출 상환", description: "갚은 비율과 남은 회차, 다음 상환일을 보여요. 상환을 누르면 한 회차씩 줄어요", size: "small", category: "asset", tokens: ["widget.surface", "series.4", "accent.soft", "button.radius"], Component: LoanRepayWidget },
  { id: "pension", file: "pension-growth", title: "연금 쌓기", description: "월 납입을 줄이거나 늘리면 은퇴 나이에 쌓일 금액이 굴러가요", size: "small", category: "goal", tokens: ["widget.surface", "series.6", "accent.soft", "accent.text"], Component: PensionGrowthWidget },
  { id: "tax-refund", file: "tax-refund", title: "연말정산", description: "공제 항목마다 채운 정도를 막대로 보여요. 항목을 누르면 한도까지 채워지고 예상 환급액이 굴러 올라가요", size: "medium", category: "goal", tokens: ["widget.surface", "series.1", "series.3", "accent.text"], Component: TaxRefundWidget },
  { id: "live-sales", file: "ecommerce/live-sales", title: "실시간 매출", description: "주문이 들어올 때마다 오늘 매출 숫자가 굴러 올라가고 시간대 막대가 자라요", size: "small", category: "shop", tokens: ["accent.default","accent.on","widget.radius"], Component: LiveSalesWidget },
  { id: "funnel", file: "ecommerce/conversion-funnel", title: "구매 전환", description: "방문부터 결제 완료까지 다섯 단계를 막대로 보여요. 단계에 올리면 그 단계 수가 위에 나와요", size: "medium", category: "shop", tokens: ["widget.surface","accent.default","line.default"], Component: ConversionFunnelWidget },
  { id: "low-stock", file: "ecommerce/low-stock", title: "재고 부족", description: "품절이 가까운 상품 하나의 남은 수량이 줄어들고, 발주를 누르면 입고 예정으로 바뀌어요", size: "small", category: "shop", tokens: ["widget.surface","status.negative","status.warning","status.positive"], Component: LowStockWidget },
  { id: "top-products", file: "ecommerce/top-products", title: "인기 상품", description: "매출 상위 다섯 상품이에요. 기간을 바꾸면 순위가 바뀌며 자리를 옮겨요", size: "large", category: "shop", tokens: ["widget.surface","series.1","series.2","status.positive","status.negative"], Component: TopProductsWidget },
  { id: "flash-sale", file: "ecommerce/flash-sale", title: "타임특가", description: "남은 시간이 초 단위로 줄고 판매율 막대가 차올라요. 마지막 1시간에는 빛이 켜져요", size: "small", category: "shop", tokens: ["status.warning","status.negative","series.2"], Component: FlashSaleWidget },
  { id: "order-heatmap", file: "ecommerce/order-heatmap", title: "주문 시간대", description: "요일과 두 시간 단위로 주문이 몰리는 때를 칸 색으로 보여요. 칸에 올리면 건수가 나와요", size: "medium", category: "shop", tokens: ["widget.surface","accent.default","line.default"], Component: OrderHeatmapWidget },
  { id: "payments", file: "ecommerce/payment-approvals", title: "결제 승인율", description: "반원 게이지에 승인율과 목표선을 놓았어요. 누르면 결제 수단이 바뀌어요", size: "small", category: "shop", tokens: ["widget.surface","status.positive","status.warning"], Component: PaymentApprovalsWidget },
  { id: "ship-cutoff", file: "ecommerce/ship-cutoff", title: "오늘 출고", description: "택배 수거 시각과 지금 시각을 한 띠에 놓고 포장할 남은 주문을 보여요", size: "medium", category: "shop", tokens: ["widget.surface","series.5","status.warning","status.positive"], Component: ShipCutoffWidget },
  { id: "returns", file: "ecommerce/return-reasons", title: "반품 사유", description: "사유별 비율을 고리로 나눠 그려요. 누르면 다음 사유가 두꺼워져요", size: "small", category: "shop", tokens: ["widget.surface","series.1","series.2","series.3","status.negative"], Component: ReturnReasonsWidget },
  { id: "live-orders", file: "ecommerce/live-orders-map", title: "실시간 주문", description: "주문이 들어오면 점 지도에 핀이 떨어지고 아래 목록이 갱신돼요", size: "large", category: "shop", tokens: ["widget.surface","accent.default","status.positive"], Component: LiveOrdersMapWidget },
  { id: "reviews", file: "ecommerce/customer-reviews", title: "고객 리뷰", description: "별점 분포와 리뷰 카드 하나를 보여요. 막대를 누르면 별점으로 걸러져요", size: "large", category: "shop", tokens: ["widget.surface","status.warning","status.negative","status.positive"], Component: CustomerReviewsWidget },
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

/** 위젯 파일 본문. 처음 열 때만 읽어요. 컴포넌트 예시는 파일이 따로 없어 null 이에요 */
const sources = import.meta.glob("/src/widgets/*/*.tsx", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
export function loadSource(entry: Entry): Promise<string | null> {
  const load = entry.file ? sources[`/src/widgets/${entry.file.includes("/") ? entry.file : `finance/${entry.file}`}.tsx`] : undefined;
  return load ? load() : Promise.resolve(null);
}
