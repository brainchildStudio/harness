import { demo } from "../lazy";
import type { Category, Entry } from "../types";

export const categories: Category[] = [
  { slug: "toggle", name: "스위치·체크" },
  { slug: "slider", name: "슬라이더" },
  { slug: "select", name: "셀렉트" },
  { slug: "text", name: "텍스트" },
  { slug: "date", name: "날짜" },
  { slug: "file", name: "파일" },
];

export const entries: Entry[] = [
  { id: "switch", title: "스위치", description: "눌러서 켜고 끄면 손잡이가 스프링으로 미끄러지고 아래 글자도 같이 바뀌어요", size: "small", category: "toggle", tokens: ["accent.default", "line.strong", "status.positive", "elev.thumb"], Component: demo(() => import("@/showcase/demos/input"), "SwitchDemo") },
  { id: "switch-tiles", title: "설정 타일", description: "켠 타일은 옅은 브랜드 색으로 바뀌고 켜 둔 개수를 세어 줘요", size: "medium", category: "toggle", tokens: ["accent.default", "accent.soft", "surface.raised", "line.default"], Component: demo(() => import("@/showcase/demos/input"), "SwitchTilesDemo") },
  { id: "checkbox", title: "체크박스", description: "전체 동의는 일부만 고르면 가운데 줄이 되고 필수를 다 고르면 버튼이 열려요", size: "large", category: "toggle", tokens: ["accent.default", "accent.on", "line.strong", "surface.raised"], Component: demo(() => import("@/showcase/demos/input"), "CheckDemo") },
  { id: "radio-card", title: "라디오 카드", description: "나란한 카드 중 하나를 고르면 테두리가 브랜드 색으로 켜져요", size: "medium", category: "toggle", tokens: ["accent.default", "accent.soft", "surface.raised", "line.default"], Component: demo(() => import("@/showcase/demos/input"), "RadioCardDemo") },
  { id: "radio-list", title: "라디오 목록", description: "점이 커지며 하나만 골라지고 방향키로 옮기면 바로 선택돼요", size: "small", category: "toggle", tokens: ["accent.default", "line.strong", "text.muted"], Component: demo(() => import("@/showcase/demos/input"), "RadioListDemo") },
  { id: "toggle", title: "토글", description: "아이콘 단추를 누르면 채운 아이콘으로 바뀌고 켜 둔 개수가 세어져요", size: "small", category: "toggle", tokens: ["accent.default", "accent.soft", "accent.text", "line.default"], Component: demo(() => import("@/showcase/demos/input"), "ToggleDemo") },
  { id: "toggle-group", title: "토글 묶음", description: "요일과 알림 방식을 여러 개 켜고 꺼서 고르면 개수가 바로 바뀌어요", size: "medium", category: "toggle", tokens: ["accent.default", "accent.on", "accent.soft", "line.default"], Component: demo(() => import("@/showcase/demos/input"), "ToggleGroupDemo") },
  { id: "segment", title: "세그먼트", description: "알약 안에서 기간과 보기를 바꾸면 숫자가 굴러가며 달라져요", size: "medium", category: "toggle", tokens: ["accent.soft", "accent.text", "line.default", "text.muted"], Component: demo(() => import("@/showcase/demos/input"), "SegmentDemo") },
  { id: "slider", title: "금액 슬라이더", description: "끌거나 방향키로 5만 원씩 옮기면 금액 숫자가 굴러가요", size: "medium", category: "slider", tokens: ["accent.default", "surface.sunken", "elev.thumb", "text.muted"], Component: demo(() => import("@/showcase/demos/input"), "SliderDemo") },
  { id: "ratio", title: "비율 슬라이더", description: "퍼센트를 옮기면 나머지 몫이 함께 줄고 늘어요", size: "small", category: "slider", tokens: ["series.2", "surface.sunken", "elev.thumb", "text.subtle"], Component: demo(() => import("@/showcase/demos/input"), "RatioDemo") },
  { id: "range", title: "범위 슬라이더", description: "두 손잡이로 구간을 고르면 분포 막대와 상품 수가 따라 바뀌고 분포는 천천히 출렁여요", size: "large", category: "slider", tokens: ["accent.default", "line.strong", "surface.sunken", "elev.thumb"], Component: demo(() => import("@/showcase/demos/input"), "RangeDemo") },
  { id: "select", title: "셀렉트", description: "입력 모양과 알약 모양이 있고 목록은 칸 밖으로 펼쳐져 방향키로 고를 수 있어요", size: "medium", category: "select", tokens: ["field.bg", "field.line", "field.radius", "elev.pop", "accent.soft"], Component: demo(() => import("@/showcase/demos/input"), "SelectDemo") },
  { id: "combobox", title: "콤보박스", description: "글자를 치면 일치하는 종목만 남고 고르면 시세가 실시간으로 움직여요", size: "large", category: "select", tokens: ["field.bg", "field.line", "elev.pop", "accent.text", "accent.default"], Component: demo(() => import("@/showcase/demos/input"), "ComboDemo") },
  { id: "multiselect", title: "멀티 셀렉트", description: "고른 항목이 칩으로 쌓이고 X 로 하나씩 빼며 최대 개수에서 멈춰요", size: "medium", category: "select", tokens: ["field.bg", "field.line", "accent.soft", "accent.text", "elev.pop"], Component: demo(() => import("@/showcase/demos/input"), "MultiDemo") },
  { id: "otp", title: "인증번호", description: "여섯 칸에 숫자를 치면 다음 칸으로 넘어가고 남은 시간이 1초마다 줄어요", size: "medium", category: "text", tokens: ["field.bg", "field.line", "status.negative", "status.warning", "accent.default"], Component: demo(() => import("@/showcase/demos/input"), "OtpDemo") },
  { id: "search", title: "검색창", description: "지우기 단추와 최근 검색어를 두고 인기 검색어는 몇 초마다 순위가 바뀌어요", size: "large", category: "text", tokens: ["field.bg", "field.line", "accent.soft", "trend.up-text", "line.default"], Component: demo(() => import("@/showcase/demos/input"), "SearchDemo") },
  { id: "textarea", title: "텍스트 영역", description: "글자 수를 세다가 한도에 다가가면 경고색이 되고 넘으면 넘은 글자 수를 알려요", size: "medium", category: "text", tokens: ["field.bg", "field.line", "status.warning", "status.negative"], Component: demo(() => import("@/showcase/demos/input"), "TextAreaDemo") },
  { id: "textarea-ring", title: "원형 글자 수", description: "글자를 치면 작은 원이 차오르고 한도에 가까워지면 색이 바뀌어요", size: "small", category: "text", tokens: ["accent.default", "line.default", "status.warning", "field.bg"], Component: demo(() => import("@/showcase/demos/input"), "TextRingDemo") },
  { id: "calendar", title: "달력", description: "월을 넘기며 시작일과 종료일을 누르면 사이가 띠로 이어지고 박 수를 세어요", size: "large", category: "date", tokens: ["accent.default", "accent.on", "accent.soft", "accent.text"], Component: demo(() => import("@/showcase/demos/input"), "CalendarDemo") },
  { id: "date-picker", title: "날짜 고르기", description: "입력칸을 누르면 달력이 칸 밖에 뜨고 빠른 선택으로 바로 고를 수 있어요", size: "medium", category: "date", tokens: ["field.bg", "field.line", "elev.pop", "accent.default"], Component: demo(() => import("@/showcase/demos/input"), "DatePickerDemo") },
  { id: "file-drop", title: "파일 올리기", description: "끌어다 놓으면 진행 막대가 차오르고 용량이 큰 파일은 오류로 멈춰 다시 시도할 수 있어요", size: "large", category: "file", tokens: ["accent.default", "status.positive", "status.negative", "line.strong", "accent.soft"], Component: demo(() => import("@/showcase/demos/input"), "FileDropDemo") },
  { id: "upload-ring", title: "동그란 업로드", description: "누르면 둘레가 차오르며 올라가고 끝나면 체크로 바뀌어요", size: "small", category: "file", tokens: ["accent.default", "status.positive", "trend.up-soft", "line.default"], Component: demo(() => import("@/showcase/demos/input"), "UploadRingDemo") },
];
