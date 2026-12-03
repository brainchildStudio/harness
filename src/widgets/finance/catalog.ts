// 금융 분야의 분류와 위젯 목록. 카탈로그(src/catalog/index.ts)가 src/widgets/*/catalog.ts 를 모아 사이드바와 갤러리를 만들어요.
import type { Category, Domain, Entry } from "@/catalog/types";
import { AccountBalanceWidget, CreditScoreWidget, FxTransferWidget, SavingsGoalWidget, SpendCalendarWidget, SpendingWidget, UpcomingBillsWidget, WatchlistWidget, CardPerksWidget, CashFlowWidget, FraudAlertWidget, FrequentSendWidget, SplitBillWidget, SubscriptionsWidget, DividendCalendarWidget, LoanRepayWidget, PensionGrowthWidget, PortfolioRebalanceWidget, TaxRefundWidget } from "@/widgets";

const W = ["widget.surface", "widget.radius", "trend.up", "trend.down", "series.1"];

export const domain: Domain = { slug: "finance", name: "금융", order: 1 };

export const categories: Category[] = [
  { slug: "asset", name: "자산" },
  { slug: "transfer", name: "송금" },
  { slug: "stock", name: "증권" },
  { slug: "card", name: "카드" },
  { slug: "spend", name: "소비" },
  { slug: "goal", name: "목표" },
];

export const entries: Entry[] = [
  { id: "spending", file: "finance/spending", title: "카드 사용액", description: "한도를 눈금으로 둔 막대와 많이 쓴 순서의 목록이에요. 항목을 누르면 합계에서 빠져요", size: "large", category: "card", place: [1, 1], tokens: ["widget.surface", "widget.radius", "series.1", "series.2", "accent.default"], Component: SpendingWidget },
  { id: "watchlist", file: "finance/watchlist", title: "관심 종목", description: "세 종목을 나란한 타일로 견줘요. 시세가 움직이고 등락률과 금액을 바꿔 봐요", size: "medium", category: "stock", place: [3, 1], tokens: W, Component: WatchlistWidget },
  { id: "fx", file: "finance/fx-transfer", title: "해외송금", description: "같은 금액을 세 경로로 보내면 받는 돈이 얼마나 다른지 막대로 견줘요", size: "medium", category: "transfer", place: [3, 2], tokens: ["widget.surface", "series.2", "trend.up", "trend.down", "button.radius"], Component: FxTransferWidget },
  { id: "bills", file: "finance/upcoming-bills", title: "납부 예정", description: "가장 가까운 납부일을 D-day 로 크게 보이고 나머지 일정을 줄 세워요", size: "medium", category: "spend", place: [1, 3], tokens: ["widget.surface", "accent.default", "series.3", "button.bg", "button.radius"], Component: UpcomingBillsWidget },
  { id: "balance", file: "finance/account-balance", title: "통장 잔액", description: "월급일까지 남은 날을 눈금으로, 하루에 쓸 수 있는 돈을 숫자로 보여요. 눌러서 가릴 수 있어요", size: "small", category: "asset", place: [3, 3], tokens: ["widget.surface", "accent.default", "trend.up", "series.2"], Component: AccountBalanceWidget },
  { id: "credit", file: "finance/credit-score", title: "신용점수", description: "점수가 등급 계단 위에 놓여요. 누르면 점수에 영향을 준 요인이 나와요", size: "small", category: "asset", place: [4, 3], tokens: ["widget.surface", "series.4", "status.positive", "status.warning"], Component: CreditScoreWidget },
  { id: "savings", file: "finance/savings-goal", title: "여행 적금", description: "적금을 비행 길로 그렸어요. 입금하면 비행기가 앞으로 나가요", size: "small", category: "goal", place: [3, 4], tokens: ["widget.surface", "series.2", "button.bg", "accent.soft"], Component: SavingsGoalWidget },
  { id: "calendar", file: "finance/spend-calendar", title: "하루 소비", description: "날짜마다 방울 하나, 많이 쓴 날일수록 커요. 훑으면 그날 금액이 나와요", size: "small", category: "spend", place: [4, 4], tokens: ["widget.surface", "series.2", "series.3"], Component: SpendCalendarWidget },
  { id: "cash-flow", file: "finance/cash-flow", title: "현금 흐름", description: "이번 달 들어온 돈은 위로, 나간 돈은 아래로 한 축에 세워요. 달을 훑거나 누르면 순입금과 저축률이 굴러가요", size: "medium", category: "asset", tokens: ["widget.surface", "series.2", "series.3", "accent.soft", "status.negative"], Component: CashFlowWidget },
  { id: "fraud-alert", file: "finance/fraud-alert", title: "이상 거래", description: "낯선 결제 한 건을 알려요. 「내가 쓴 것」이나 「막기」를 고르면 상태와 숫자가 바뀌어요", size: "small", category: "card", tokens: ["widget.surface", "status.negative", "accent.soft", "button.bg", "button.radius"], Component: FraudAlertWidget },
  { id: "frequent-send", file: "finance/frequent-send", title: "자주 보내는 사람", description: "최근 보낸 사람 넷이 한 줄로 있고, 송금이 도착할 때마다 그 사람 아바타에 파동이 번지며 아래 내역이 새로 올라와요. 사람을 누르면 금액 칩이 나와 바로 보낼 수 있어요", size: "small", category: "transfer", tokens: ["widget.surface", "series.1", "series.2", "accent.soft", "button.radius"], Component: FrequentSendWidget },
  { id: "split-bill", file: "finance/split-bill", title: "나눠 내기", description: "모임 비용을 나눠 받아요. 몇 초마다 한 명씩 입금이 도착해 고리가 차오르고 받은 돈이 굴러가요. 사람을 누르면 직접 받은 것으로 표시하고, 모두 받으면 다음 모임으로 넘어가요", size: "medium", category: "transfer", tokens: ["widget.surface", "accent.default", "accent.soft", "status.positive"], Component: SplitBillWidget },
  { id: "card-perks", file: "finance/card-perks", title: "카드 실적", description: "이번 달 사용액이 반원 눈금 위로 차올라요. 결제가 실시간으로 들어와 숫자가 굴러가고, 눈금의 점을 누르면 그 혜택 구간까지 남은 금액을 보여 줘요", size: "small", category: "card", tokens: ["widget.surface", "accent.default", "status.positive", "button.radius"], Component: CardPerksWidget },
  { id: "subscriptions", file: "finance/subscriptions", title: "구독 정리", description: "하루씩 지나가는 선이 결제일을 만나면 그 구독 값이 합계에 쌓여요. 구독을 끄면 결제일 점이 사라지고 합계가 줄어요. 안 쓴 지 오래된 구독에는 표시가 붙어요", size: "medium", category: "spend", tokens: ["widget.surface", "accent.default", "status.warning", "status.positive"], Component: SubscriptionsWidget },
  { id: "rebalance", file: "finance/portfolio-rebalance", title: "비중 맞추기", description: "지금 비중과 목표 비중을 같은 길이의 띠 두 줄로 놓았어요. 시세에 따라 위 띠가 흔들리고, 맞추기를 누르면 목표로 모이면서 사고팔 금액이 0 에 가까워져요", size: "medium", category: "stock", tokens: ["widget.surface", "series.1", "series.2", "trend.up-text", "button.radius"], Component: PortfolioRebalanceWidget },
  { id: "dividends", file: "finance/dividend-calendar", title: "배당 달력", description: "다음 배당까지 남은 시간이 초 단위로 줄고 쌓이는 몫이 늘어요. 열두 달을 점과 줄기로 세웠고, 달을 누르면 그 달 금액이 굴러 나와요", size: "medium", category: "stock", tokens: ["widget.surface", "series.5", "accent.soft", "line.strong"], Component: DividendCalendarWidget },
  { id: "loan", file: "finance/loan-repay", title: "대출 상환", description: "갚은 비율을 고리로, 남은 회차와 다음 상환일까지 남은 시간을 숫자로 보여요. 이자가 초마다 쌓이고, 상환을 누르면 한 회차가 줄면서 이자가 0 으로 돌아가요", size: "small", category: "asset", tokens: ["widget.surface", "series.4", "accent.soft", "button.radius"], Component: LoanRepayWidget },
  { id: "pension", file: "finance/pension-growth", title: "연금 쌓기", description: "연 수익률이 시장에 따라 흔들리고 65세에 쌓일 금액과 곡선이 따라 움직여요. 월 납입은 양쪽 버튼으로 바꿔요", size: "small", category: "goal", tokens: ["widget.surface", "series.6", "accent.soft", "accent.text"], Component: PensionGrowthWidget },
  { id: "tax-refund", file: "finance/tax-refund", title: "연말정산", description: "영수증이 몇 초마다 한 장씩 도착해 항목 고리를 채우고 예상 환급액이 굴러 올라가요. 고리를 누르면 그 항목이 한도까지 채워져요", size: "medium", category: "goal", tokens: ["widget.surface", "series.1", "series.3", "accent.text"], Component: TaxRefundWidget },
];
