import { demo } from "../lazy";
import type { Category, Entry } from "../types";

export const categories: Category[] = [
  { slug: "doughnut", name: "도넛" },
  { slug: "column", name: "막대" },
  { slug: "line", name: "선" },
  { slug: "area", name: "영역" },
  { slug: "candle", name: "캔들" },
  { slug: "radial", name: "방사형" },
];

export const entries: Entry[] = [
  { id: "chart-donut-total", title: "도넛", description: "조각이나 범례를 누르면 그 조각이 커지고 가운데 값이 바뀌어요. 처음에는 0도에서 각도가 자라며 나타나요", size: "large", category: "doughnut", tokens: ["series.1", "series.2", "series.3", "line.default", "accent.soft", "text.muted"], Component: demo(() => import("@/showcase/demos/chart"), "DonutTotalDemo") },
  { id: "chart-donut-half", title: "반원 도넛", description: "목표 대비 모은 금액을 둥근 끝 호로 쌓고, 가운데 숫자를 누르면 다음 항목으로 넘어가요", size: "medium", category: "doughnut", tokens: ["series.1", "series.2", "series.3", "line.default", "accent.soft"], Component: demo(() => import("@/showcase/demos/chart"), "DonutHalfDemo") },
  { id: "chart-column-month", title: "세로 막대", description: "12개월 막대를 누르거나 끌어 하나를 고르면 값이 굴러가고 나머지는 흐려져요", size: "large", category: "column", tokens: ["series.1", "line.default", "trend.up-text", "text.subtle"], Component: demo(() => import("@/showcase/demos/chart"), "ColumnMonthDemo") },
  { id: "chart-column-stack", title: "누적 막대", description: "세 종류를 쌓은 막대에 목표 점선을 그어, 고른 날의 합계를 보여 줘요", size: "medium", category: "column", tokens: ["series.1", "series.2", "series.3", "line.default", "text.default"], Component: demo(() => import("@/showcase/demos/chart"), "ColumnStackDemo") },
  { id: "chart-line-compare", title: "선 비교", description: "부드러운 선 두 개를 겹쳐 놓고, 끌면 십자선과 두 값, 차이가 나와요", size: "large", category: "line", tokens: ["series.1", "series.2", "line.default", "text.muted"], Component: demo(() => import("@/showcase/demos/chart"), "LineCompareDemo") },
  { id: "chart-spark-live", title: "라이브 스파크라인", description: "몇 초마다 새 점이 들어오고 마지막 점이 숨 쉬듯 퍼져요", size: "small", category: "line", tokens: ["series.1", "trend.up-text", "trend.down-text"], Component: demo(() => import("@/showcase/demos/chart"), "SparkLiveDemo") },
  { id: "chart-area-period", title: "영역", description: "1주, 1개월, 3개월 탭을 누르면 영역 곡선이 새 모양으로 이어서 바뀌어요", size: "medium", category: "area", tokens: ["series.1", "line.default", "accent.soft", "accent.text"], Component: demo(() => import("@/showcase/demos/chart"), "AreaPeriodDemo") },
  { id: "chart-fade-bars", title: "그라데이션 막대", description: "위에서 아래로 옅어지는 알약 막대가 몇 초마다 한 칸씩 밀려 새 값이 들어와요", size: "medium", category: "area", tokens: ["series.2", "text.muted"], Component: demo(() => import("@/showcase/demos/chart"), "FadeBarsDemo") },
  { id: "chart-candle-live", title: "캔들", description: "오름은 빈 봉, 내림은 찬 봉으로 그리고 가장 오른쪽 봉이 계속 움직여요. 끌면 시가, 고가, 저가, 종가가 나와요", size: "large", category: "candle", tokens: ["trend.up", "trend.down", "trend.up-text", "accent.soft", "line.default"], Component: demo(() => import("@/showcase/demos/chart"), "CandleLiveDemo") },
  { id: "chart-radial-rings", title: "방사형 막대", description: "겹친 고리 네 개가 270도까지 차오르고, 몇 초마다 한 고리가 조금씩 늘어요", size: "medium", category: "radial", tokens: ["series.1", "series.2", "series.3", "series.4", "line.default", "accent.soft"], Component: demo(() => import("@/showcase/demos/chart"), "RadialRingsDemo") },
  { id: "chart-gauge-live", title: "게이지", description: "반원 게이지에서 바늘이 부하 값을 따라 움직이고, 구간 이름도 글자로 알려요", size: "small", category: "radial", tokens: ["status.positive", "status.warning", "status.negative", "text.default"], Component: demo(() => import("@/showcase/demos/chart"), "GaugeLiveDemo") },
];
