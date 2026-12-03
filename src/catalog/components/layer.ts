import { demo } from "../lazy";
import type { Category, Entry } from "../types";

export const categories: Category[] = [
  { slug: "modal", name: "시트·다이얼로그" },
  { slug: "drawer", name: "서랍" },
  { slug: "popover", name: "팝오버" },
  { slug: "menu", name: "메뉴" },
  { slug: "palette", name: "팔레트" },
];

export const entries: Entry[] = [
  { id: "sheet", title: "바텀시트", description: "아래에서 올라오고 손잡이를 끌어 내리면 닫혀요", size: "large", category: "modal", tokens: ["card.bg", "scrim", "elev.pop", "line.strong", "accent.soft"], Component: demo(() => import("@/showcase/demos/layer"), "SheetDemo") },
  { id: "dialog", title: "다이얼로그", description: "송금 확인과 삭제 확인을 가운데 띄우고, 삭제는 취소에 먼저 포커스를 줘요", size: "medium", category: "modal", tokens: ["card.bg", "scrim", "elev.pop", "button.bg", "status.negative"], Component: demo(() => import("@/showcase/demos/layer"), "DialogDemo") },
  { id: "drawer", title: "서랍", description: "오른쪽이나 왼쪽에서 밀려 나오고 스크림을 누르면 닫혀요", size: "medium", category: "drawer", tokens: ["card.bg", "scrim", "elev.pop", "line.default", "accent.soft"], Component: demo(() => import("@/showcase/demos/layer"), "DrawerDemo") },
  { id: "popover", title: "팝오버", description: "버튼 옆에 뜨고 화면 밖으로 나가면 반대쪽으로 뒤집혀요", size: "small", category: "popover", tokens: ["card.bg", "elev.pop", "line.default", "accent.soft", "text.muted"], Component: demo(() => import("@/showcase/demos/layer"), "PopoverDemo") },
  { id: "hover-card", title: "호버 카드", description: "이름에 올리거나 포커스하면 작은 소개 카드가 떠요", size: "medium", category: "popover", tokens: ["card.bg", "elev.pop", "series.1", "series.2", "series.3"], Component: demo(() => import("@/showcase/demos/layer"), "HoverCardDemo") },
  { id: "notification", title: "알림 팝오버", description: "종 아이콘의 읽지 않음 개수가 7초마다 늘고, 항목을 누르면 읽음 처리돼요", size: "medium", category: "popover", tokens: ["card.bg", "elev.pop", "status.negative", "accent.default", "line.default"], Component: demo(() => import("@/showcase/demos/layer"), "NotificationDemo") },
  { id: "dropdown", title: "드롭다운 메뉴", description: "버튼 밑으로 펼쳐지고 방향키와 Enter 로 골라요", size: "small", category: "menu", tokens: ["card.bg", "elev.pop", "accent.soft", "trend.down-soft", "status.negative"], Component: demo(() => import("@/showcase/demos/layer"), "DropdownDemo") },
  { id: "context-menu", title: "컨텍스트 메뉴", description: "우클릭이나 길게 누르기로 누른 자리에서 열려요", size: "medium", category: "menu", tokens: ["card.bg", "elev.pop", "accent.soft", "line.default", "status.negative"], Component: demo(() => import("@/showcase/demos/layer"), "ContextMenuDemo") },
  { id: "palette", title: "커맨드 팔레트", description: "버튼으로 열고 입력으로 걸러 방향키와 Enter 로 실행해요", size: "large", category: "palette", tokens: ["card.bg", "scrim", "elev.pop", "accent.soft", "accent.text"], Component: demo(() => import("@/showcase/demos/layer"), "PaletteDemo") },
];
