// 우리 앱 분야의 분류와 위젯 목록. 만든 앱의 핵심 장면을 위젯으로 옮겼어요.
import type { Category, Domain, Entry } from "@/catalog/types";
import { FlightBoardWidget } from "./flight-board";
import { KanaQuizWidget } from "./kana-quiz";
import { NeighborhoodPricesWidget } from "./neighborhood-prices";
import { RunMetronomeWidget } from "./run-metronome";
import { StarCardWidget } from "./star-card";

export const domain: Domain = { slug: "apps", name: "우리 앱", order: 2 };

export const categories: Array<Category> = [
  { slug: "travel", name: "여행" },
  { slug: "fortune", name: "운세" },
  { slug: "run", name: "러닝" },
  { slug: "home", name: "집" },
  { slug: "study", name: "학습" },
];

export const entries: Entry[] = [
  { id: "flight-board", file: "apps/flight-board", title: "또쿠오카 출발 보드", description: "후쿠오카행 항공편 출발까지 남은 시간이 줄고 환율이 흔들려요. 탑승구 판이 넘어가며 바뀌면 상태가 알려져요", size: "medium", category: "travel", tokens: ["widget.surface", "accent.soft", "series.2", "trend.up", "trend.down"], Component: FlightBoardWidget },
  { id: "star-card", file: "apps/star-card", title: "아카샤 오늘의 별", description: "별자리 궤도에서 별이 돌아요. 카드를 누르면 뒤집혀 오늘의 한 줄과 행운 지수가 나와요", size: "large", category: "fortune", tokens: ["widget.surface", "accent.default", "accent.soft", "series.2", "series.4"], Component: StarCardWidget },
  { id: "run-metronome", file: "apps/run-metronome", title: "런팝 메트로놈", description: "BPM 에 맞춰 박자 점이 뛰고 페이스 선이 이어 그려져요. 버튼으로 BPM 을 올리고 내려요", size: "small", category: "run", tokens: ["widget.surface", "series.1", "accent.soft", "line.strong"], Component: RunMetronomeWidget },
  { id: "neighborhood-prices", file: "apps/neighborhood-prices", title: "이사각 동네 시세", description: "동네 칸의 시세가 돌아가며 갱신돼요. 칸을 고르면 최근 거래가가 선으로 그려져요", size: "large", category: "home", tokens: ["widget.surface", "trend.up", "trend.down", "accent.default"], Component: NeighborhoodPricesWidget },
  { id: "kana-quiz", file: "apps/kana-quiz", title: "멘치 가나 퀴즈", description: "히라가나 카드가 넘어가요. 소리를 고르면 맞음과 틀림이 갈리고 연속 정답이 굴러가요. 시간 막대가 줄어요", size: "medium", category: "study", tokens: ["widget.surface", "series.6", "trend.up", "trend.down"], Component: KanaQuizWidget },
];
