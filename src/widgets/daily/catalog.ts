// 일상 분야의 분류와 위젯 목록. 카탈로그(src/catalog/index.ts)가 src/widgets/*/catalog.ts 를 모아 사이드바와 갤러리를 만들어요.
import type { Category, Domain, Entry } from "@/catalog/types";
import { MusicWidget } from "./music";
import { SleepWidget } from "./sleep";
import { SmartHomeWidget } from "./smart-home";
import { StepsWidget } from "./steps";
import { WeatherWidget } from "./weather";

export const domain: Domain = { slug: "daily", name: "일상", order: 3 };

export const categories: Category[] = [
  { name: "날씨", slug: "weather" },
  { name: "건강", slug: "health" },
  { name: "미디어", slug: "media" },
  { name: "스마트홈", slug: "home" },
];

export const entries: Entry[] = [
  { id: "weather", file: "daily/weather", title: "날씨", description: "시간별 기온 곡선이 그려지고 구름이 흘러요. 비가 내리고 지금 기온이 조금씩 변해요. 기온과 강수 확률을 바꿔 볼 수 있어요", size: "medium", category: "weather", tokens: ["widget.surface", "series.1", "series.2", "accent.default"], Component: WeatherWidget },
  { id: "sleep", file: "daily/sleep", title: "수면", description: "지난밤 수면 단계를 색 띠로 보여요. 띠를 누르면 그 단계의 시간이 굴러가고, 심박이 실시간으로 떠요", size: "medium", category: "health", tokens: ["widget.surface", "series.1", "series.5", "series.6", "status.negative"], Component: SleepWidget },
  { id: "steps", file: "daily/steps", title: "걸음", description: "오늘 걸음 수가 계속 오르고 고리가 차요. 목표를 넘으면 고리 색이 바뀌고 불꽃이 퍼져요", size: "small", category: "health", tokens: ["widget.surface", "series.2", "status.positive", "line.default"], Component: StepsWidget },
  { id: "music", file: "daily/music", title: "음악", description: "재생 중인 곡의 진행 막대와 음량 막대가 움직여요. 다음 곡을 누르면 재생 목록이 자리를 바꿔요", size: "large", category: "media", tokens: ["widget.surface", "series.5", "accent.default", "accent.soft", "button.radius"], Component: MusicWidget },
  { id: "smart-home", file: "daily/smart-home", title: "스마트홈", description: "방마다 조명과 온도를 타일로 놓았어요. 타일을 누르면 켜고 꺼지고, 전력 사용량이 실시간으로 변해요", size: "large", category: "home", tokens: ["widget.surface", "series.3", "series.4", "accent.soft", "button.radius"], Component: SmartHomeWidget },
];
