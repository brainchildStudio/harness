import { demo } from "../lazy";
import type { Category, Entry } from "../types";

export const categories: Category[] = [
  { slug: "notice", name: "알림" },
  { slug: "progress", name: "진행" },
  { slug: "loading", name: "로딩" },
  { slug: "hint", name: "안내" },
  { slug: "state", name: "상태" },
];

const TONE = ["status.positive", "status.warning", "status.negative", "accent.soft"];
export const entries: Entry[] = [
  { id: "notice", title: "알림 배너", description: "정보, 성공, 경고, 오류 톤을 옅은 면과 아이콘으로 알리고 닫기와 행동 버튼을 눌러 숨겨요", size: "medium", category: "notice", tokens: [...TONE, "text.muted", "surface.raised"], Component: demo(() => import("@/showcase/demos/feedback"), "NoticeDemo") },
  { id: "notice-stack", title: "알림 모음", description: "여러 배너를 쌓아 두고 하나를 닫으면 아래 배너가 부드럽게 올라와요", size: "large", category: "notice", tokens: [...TONE, "text.muted", "surface.raised"], Component: demo(() => import("@/showcase/demos/feedback"), "NoticeStackDemo") },
  { id: "toast", title: "토스트", description: "칸 안에서 아래부터 쌓이다가 몇 초 뒤 하나씩 사라지고 올리면 잠시 멈춰요", size: "large", category: "notice", tokens: ["elev.pop", "line.default", "status.positive", "status.negative", "accent.default"], Component: demo(() => import("@/showcase/demos/feedback"), "ToastDemo") },
  { id: "progress", title: "진행 막대", description: "업로드가 차오르는 선형 막대와 파일 수만큼 칸이 나뉜 막대예요", size: "medium", category: "progress", tokens: ["accent.default", "status.positive", "line.default", "text.subtle"], Component: demo(() => import("@/showcase/demos/feedback"), "ProgressDemo") },
  { id: "countdown", title: "남은 시간", description: "1초마다 줄어드는 막대로, 20초 아래면 경고 톤 10초 아래면 오류 톤으로 바뀌어요", size: "small", category: "progress", tokens: ["accent.default", "status.warning", "status.negative", "text.default"], Component: demo(() => import("@/showcase/demos/feedback"), "CountdownDemo") },
  { id: "stepper", title: "단계 표시", description: "이전과 다음을 누르면 가로와 세로 단계 표시가 함께 한 칸씩 나아가요", size: "large", category: "progress", tokens: ["accent.default", "accent.soft", "accent.on", "line.strong"], Component: demo(() => import("@/showcase/demos/feedback"), "StepperDemo") },
  { id: "skeleton", title: "스켈레톤", description: "불러오는 동안 빛이 훑는 빈 틀이 보이다가 내용으로 바뀌고 저절로 오가요", size: "medium", category: "loading", tokens: ["text.subtle", "surface.raised", "accent.soft", "accent.text"], Component: demo(() => import("@/showcase/demos/feedback"), "SkeletonDemo") },
  { id: "spinner", title: "스피너", description: "네 가지 크기와 톤으로 돌고 버튼을 누르면 버튼 안에서 저장 중으로 바뀌어요", size: "medium", category: "loading", tokens: ["accent.default", "status.positive", "status.warning", "status.negative", "button.bg"], Component: demo(() => import("@/showcase/demos/feedback"), "SpinnerDemo") },
  { id: "tooltip", title: "툴팁", description: "올리거나 포커스를 주면 포털로 떠서 칸 밖으로도 보이고 Esc 로 닫혀요", size: "medium", category: "hint", tokens: ["surface.inverse", "text.inverse", "elev.pop", "radius.1"], Component: demo(() => import("@/showcase/demos/feedback"), "TooltipDemo") },
  { id: "featured-icon", title: "강조 아이콘", description: "아이콘을 원이나 네모 틀로 감싸고 크기와 톤을 바꿔 보여 줘요", size: "medium", category: "hint", tokens: ["accent.default", "status.positive", "status.warning", "status.negative", "radius.3"], Component: demo(() => import("@/showcase/demos/feedback"), "FeaturedIconDemo") },
  { id: "empty-state", title: "빈 화면과 오류", description: "도형 그림 없이 아이콘과 글자로만 만들고 다시 시도하면 연결이 돌아와요", size: "large", category: "state", tokens: ["status.negative", "text.muted", "accent.soft", "button.weak-bg"], Component: demo(() => import("@/showcase/demos/feedback"), "EmptyDemo") },
];
