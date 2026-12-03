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
  { id: "spending", file: "finance/spending", title: "카드 사용액", description: "한도를 한 바퀴로 둔 고리와 방금 도착한 결제 목록이에요. 몇 초마다 새 결제가 들어와 호가 자라고 합계가 굴러가요. 범례를 누르면 그 항목이 빠져요", size: "large", category: "card", place: [1, 1], tokens: ["widget.surface", "widget.radius", "series.1", "series.2", "accent.default"], Component: SpendingWidget },
  { id: "watchlist", file: "finance/watchlist", title: "관심 종목", description: "세 종목의 시세가 계속 흔들리고 꼬리 선이 한 칸씩 밀려요. 오르면 붉은 바탕, 내리면 푸른 바탕으로 바뀌고 등락률과 금액을 바꿔 볼 수 있어요", size: "medium", category: "stock", place: [3, 1], tokens: W, Component: WatchlistWidget },
  { id: "fx", file: "finance/fx-transfer", title: "해외송금", description: "원달러 환율이 계속 흔들리고, 같은 금액을 세 길로 보냈을 때 받는 돈의 막대가 따라 움직여요. 보낼 금액을 늘리고 줄여 봐요", size: "medium", category: "transfer", place: [3, 2], tokens: ["widget.surface", "series.2", "trend.up", "trend.down", "button.radius"], Component: FxTransferWidget },
  { id: "bills", file: "finance/upcoming-bills", title: "납부 예정", description: "가장 가까운 납부일까지 남은 시간이 초 단위로 줄어들어요. 30일 타임라인의 점을 누르면 그 납부로 바뀌고, 납부를 누르면 다음 일정으로 넘어가요", size: "medium", category: "spend", place: [1, 3], tokens: ["widget.surface", "accent.default", "series.3", "button.bg", "button.radius"], Component: UpcomingBillsWidget },
  { id: "balance", file: "finance/account-balance", title: "통장 잔액", description: "입출금이 생길 때마다 잔액이 굴러가고 바닥의 선이 이어져요. 월급까지 남은 날로 하루에 쓸 돈을 보여 주고, 눌러서 가릴 수 있어요", size: "small", category: "asset", place: [3, 3], tokens: ["widget.surface", "accent.default", "trend.up", "series.2"], Component: AccountBalanceWidget },
  { id: "credit", file: "finance/credit-score", title: "신용점수", description: "점수가 다섯 등급 반원 위에 놓여요. 점수를 올리는 행동을 하나씩 시험할 때마다 바늘이 올라갔다 내려오고, 눌러서 멈출 수 있어요", size: "small", category: "asset", place: [4, 3], tokens: ["widget.surface", "series.4", "status.positive", "status.warning"], Component: CreditScoreWidget },
  { id: "savings", file: "finance/savings-goal", title: "여행 적금", description: "적금을 비행 길로 그렸어요. 잔돈이 몇 초마다 쌓여 비행기가 길을 따라 나아가고, 입금을 누르면 한 번에 더 가요", size: "small", category: "goal", place: [3, 4], tokens: ["widget.surface", "series.2", "button.bg", "accent.soft"], Component: SavingsGoalWidget },
  { id: "calendar", file: "finance/spend-calendar", title: "하루 소비", description: "날짜마다 방울 하나, 많이 쓴 날일수록 커요. 오늘 방울은 결제가 들어올 때마다 부풀고, 훑거나 화살표로 날을 골라 금액을 봐요", size: "small", category: "spend", place: [4, 4], tokens: ["widget.surface", "series.2", "series.3"], Component: SpendCalendarWidget },
  { id: "cash-flow", file: "finance/cash-flow", title: "현금 흐름", description: "들어온 돈은 위로, 나간 돈은 아래로 한 축에 세워요. 이번 달 기둥이 새 입출금마다 자라고 순입금과 저축률이 굴러가요. 달을 눌러 비교해요", size: "medium", category: "asset", tokens: ["widget.surface", "series.2", "series.3", "accent.soft", "status.negative"], Component: CashFlowWidget },
  { id: "fraud-alert", file: "finance/fraud-alert", title: "이상 거래", description: "낯선 결제가 도착하면 열두 초 안에 답을 기다려요. 줄어드는 띠로 남은 시간을 보여 주고, 답이 없으면 임시 보류한 뒤 다음 건이 와요", size: "small", category: "card", tokens: ["widget.surface", "status.negative", "accent.soft", "button.bg", "button.radius"], Component: FraudAlertWidget },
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
