import { demo } from "../lazy";
import type { Category, Entry } from "../types";

export const categories: Category[] = [
  { slug: "people", name: "사람" },
  { slug: "nav", name: "탐색" },
  { slug: "data", name: "목록·표" },
  { slug: "deco", name: "장식" },
];

export const entries: Entry[] = [
  { id: "avatar", title: "아바타", description: "이름 앞 글자로 만든 동그란 얼굴이고 상태 점이 몇 초마다 바뀌어요", size: "medium", category: "people", tokens: ["series.1", "series.1-text", "status.positive", "status.warning", "surface.raised"], Component: demo(() => import("@/showcase/demos/display"), "AvatarDemo") },
  { id: "avatar-group", title: "아바타 묶음", description: "얼굴을 겹쳐 놓고 넘치는 사람은 +N 한 칸으로 줄여요", size: "small", category: "people", tokens: ["series.3", "series.3-text", "text.muted", "line.strong"], Component: demo(() => import("@/showcase/demos/display"), "AvatarGroupDemo") },
  { id: "rating", title: "별점", description: "누르면 점수가 매겨지고 평균은 소수까지 별을 부분만 채워서 읽어요", size: "medium", category: "people", tokens: ["status.warning", "line.strong", "text.muted"], Component: demo(() => import("@/showcase/demos/display"), "RatingDemo") },
  { id: "pagination", title: "페이지네이션", description: "번호형과 점형이 있고 폭이 줄면 번호가 줄다 쪽수만 남아요", size: "large", category: "nav", tokens: ["accent.soft", "accent.text", "accent.default", "line.strong"], Component: demo(() => import("@/showcase/demos/display"), "PagerDemo") },
  { id: "breadcrumb", title: "브레드크럼", description: "단계가 길면 가운데를 줄임표 하나로 접고 누르면 모두 펴져요", size: "medium", category: "nav", tokens: ["text.muted", "text.default", "text.subtle"], Component: demo(() => import("@/showcase/demos/display"), "CrumbsDemo") },
  { id: "nav-menu", title: "상단 메뉴", description: "가로로 늘어선 메뉴이고 지금 메뉴 밑줄이 미끄러져 따라와요", size: "medium", category: "nav", tokens: ["accent.default", "accent.text", "accent.soft", "line.default"], Component: demo(() => import("@/showcase/demos/display"), "NavMenuDemo") },
  { id: "tab-bar", title: "하단 탭바", description: "아이콘과 이름을 두고 지금 탭을 알약이 감싸며 새 소식은 점으로 알려요", size: "small", category: "nav", tokens: ["accent.soft", "accent.text", "status.negative", "surface.raised"], Component: demo(() => import("@/showcase/demos/display"), "TabBarDemo") },
  { id: "accordion", title: "아코디언", description: "머리글을 누르면 높이가 자라며 열리고 하나만 또는 여러 개를 열 수 있어요", size: "large", category: "data", tokens: ["line.default", "text.muted", "accent.text"], Component: demo(() => import("@/showcase/demos/display"), "AccordionDemo") },
  { id: "table", title: "표", description: "열 머리를 누르면 정렬되고 체크로 행을 골라 합계가 바뀌어요", size: "large", category: "data", tokens: ["surface.raised", "line.default", "accent.soft", "accent.default", "radius.3"], Component: demo(() => import("@/showcase/demos/display"), "TableDemo") },
  { id: "divider", title: "구분선", description: "가로, 세로, 글자가 낀 선으로 내용을 나눠요", size: "small", category: "deco", tokens: ["line.default", "line.strong", "text.subtle"], Component: demo(() => import("@/showcase/demos/display"), "DividerDemo") },
  { id: "thumbnail", title: "썸네일", description: "사진 대신 그라데이션과 도형으로 그린 이미지 자리이고 누르면 선택 테두리가 생겨요", size: "large", category: "deco", tokens: ["series.1", "series.2", "elev.thumb", "accent.default", "surface.sunken"], Component: demo(() => import("@/showcase/demos/display"), "ThumbDemo") },
];
