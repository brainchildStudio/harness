import { useRef, useState } from "react";
import { Widget } from "@/motion/widget";
import { useTicker } from "@/motion";
import { krw } from "@/format";
import {
  Accordion,
  Avatar,
  AvatarStack,
  Button,
  Crumbs,
  DataTable,
  Divider,
  NavBar,
  Pager,
  Rating,
  Segment,
  TabBar,
  Thumb,
} from "@/ui";
import type { AvatarStatus, Column } from "@/ui";
import { Home20Regular, Person20Regular, Search20Regular, Heart20Regular } from "@fluentui/react-icons";
import { Cap, DemoHead } from "./_kit";

type DemoProps = { index?: number };

const NAMES = ["서아", "도윤", "하준", "지안", "이서", "윤우", "채원", "민재", "유나"];
const STATUS: AvatarStatus[] = ["online", "away", "off"];
const STATUS_TEXT: Record<AvatarStatus, string> = { online: "접속 중", away: "자리 비움", off: "오프라인" };

/** 아바타: 크기 셋과 상태 점. 상태가 몇 초마다 돌아가요 */
export function AvatarDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);
  useTicker(() => setTick((t) => t + 1), 2400, { ref });
  const st = (k: number) => STATUS[(tick + k) % 3];
  return (
    <Widget size="medium" index={index} label="아바타">
      <DemoHead title="아바타" hint="이름 앞 글자로 만들고 상태 점이 바뀌어요" />
      <div ref={ref} className="mt-auto flex items-end gap-6">
        <div className="flex flex-col items-center gap-1">
          <Avatar name={NAMES[0]} size="lg" status={st(0)} />
          <Cap>{STATUS_TEXT[st(0)]}</Cap>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Avatar name={NAMES[1]} size="md" status={st(1)} />
          <Cap>{STATUS_TEXT[st(1)]}</Cap>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Avatar name={NAMES[2]} size="sm" status={st(2)} />
          <Cap>{STATUS_TEXT[st(2)]}</Cap>
        </div>
      </div>
    </Widget>
  );
}

/** 아바타 묶음: 겹쳐 놓고 넘치면 +N */
export function AvatarGroupDemo({ index }: DemoProps) {
  const [n, setN] = useState(5);
  return (
    <Widget size="small" index={index} label="아바타 묶음">
      <DemoHead title="아바타 묶음" hint="넘치면 +N" />
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <AvatarStack names={NAMES.slice(0, n)} max={3} />
        </div>
        <Button variant="weak" onClick={() => setN((v) => (v >= NAMES.length ? 2 : v + 1))}>
          {n}명 참여
        </Button>
      </div>
    </Widget>
  );
}

/** 별점: 눌러 매기는 별과 소수까지 채워 읽는 별 */
export function RatingDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mine, setMine] = useState(4);
  const [avg, setAvg] = useState(4.3);
  useTicker(() => setAvg((v) => Math.round((v >= 4.7 ? 3.9 : v + 0.2) * 10) / 10), 2000, { ref });
  return (
    <Widget size="medium" index={index} label="별점">
      <DemoHead title="별점" hint="누르면 매기고 평균은 소수까지 채워요" />
      <div ref={ref} className="mt-auto flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <Rating value={mine} onChange={setMine} label="내 별점" />
          <span className="tabular text-[14px] font-semibold text-heading">{mine ? `${mine}점` : "미평가"}</span>
        </div>
        <div className="flex items-center gap-3">
          <Rating value={avg} />
          <span className="tabular text-[14px] text-secondary">평균 {avg.toFixed(1)}</span>
        </div>
      </div>
    </Widget>
  );
}

/** 페이지네이션: 번호형, 좁은 폭, 점형 */
export function PagerDemo({ index }: DemoProps) {
  const [a, setA] = useState(5);
  const [b, setB] = useState(3);
  const [c, setC] = useState(2);
  return (
    <Widget size="large" index={index} label="페이지네이션">
      <DemoHead title="페이지네이션" hint="폭이 줄면 번호가 줄고 끝내 쪽수만 남아요" />
      <div className="mt-2 flex flex-1 flex-col justify-around">
        <div className="flex flex-col">
          <Cap>번호형 · 12쪽</Cap>
          <Pager page={a} total={12} onChange={setA} label="번호형 쪽 이동" />
        </div>
        <div className="flex flex-col">
          <Cap>좁은 폭 · 12쪽</Cap>
          <div style={{ width: 176 }}>
            <Pager page={b} total={12} onChange={setB} label="좁은 폭 쪽 이동" />
          </div>
        </div>
        <div className="flex flex-col">
          <Cap>점형 · 5쪽</Cap>
          <Pager page={c} total={5} onChange={setC} variant="dot" label="점형 쪽 이동" />
        </div>
      </div>
    </Widget>
  );
}

const FAQ = [
  { id: "a", title: "환불은 언제 되나요", body: "신청 뒤 영업일 기준 3일 안에 결제 수단으로 돌아가요." },
  { id: "b", title: "주소를 바꾸고 싶어요", body: "배송 전에는 주문 상세에서 바로 바꿀 수 있어요." },
  { id: "c", title: "영수증은 어디서 받나요", body: "내 정보의 결제 내역에서 내려받아요." },
  { id: "d", title: "포인트는 언제 쌓이나요", body: "구매를 확정한 다음 날 들어와요." },
  { id: "e", title: "탈퇴하면 기록은 어떻게 되나요", body: "30일 동안 보관한 뒤 모두 지워요." },
];

/** 아코디언: 높이가 자라며 열리고, 하나만 또는 여러 개 */
export function AccordionDemo({ index }: DemoProps) {
  const [mode, setMode] = useState<"하나만" | "여러 개">("하나만");
  return (
    <Widget size="large" index={index} label="아코디언">
      <DemoHead title="아코디언" hint="머리글을 누르면 높이가 자라며 열려요" extra={<Segment options={["하나만", "여러 개"] as const} value={mode} onChange={setMode} label="열기 방식" />} />
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto">
        <Accordion key={mode} items={FAQ} multiple={mode === "여러 개"} defaultOpen={["a"]} />
      </div>
    </Widget>
  );
}

/** 브레드크럼: 짧은 길과 가운데를 줄인 긴 길 */
export function CrumbsDemo({ index }: DemoProps) {
  return (
    <Widget size="medium" index={index} label="브레드크럼">
      <DemoHead title="브레드크럼" hint="길면 가운데를 줄이고 누르면 펴져요" />
      <div className="mt-auto flex flex-col">
        <Crumbs items={[{ label: "홈" }, { label: "여행" }, { label: "일본 소도시 안내" }]} />
        <Crumbs
          items={[{ label: "홈" }, { label: "여행" }, { label: "일본" }, { label: "후쿠오카" }, { label: "맛집" }, { label: "라멘 가게" }]}
          collapseAt={4}
        />
      </div>
    </Widget>
  );
}

type Tab = "home" | "find" | "box" | "alert" | "set";
const TOP = [
  { value: "home" as Tab, label: "홈" },
  { value: "find" as Tab, label: "탐색" },
  { value: "box" as Tab, label: "보관함" },
  { value: "alert" as Tab, label: "알림", badge: 2 },
  { value: "set" as Tab, label: "설정" },
];

/** 내비게이션 메뉴: 상단 가로 메뉴. 밑줄이 미끄러져 따라와요 */
export function NavMenuDemo({ index }: DemoProps) {
  const [tab, setTab] = useState<Tab>("find");
  const now = TOP.find((t) => t.value === tab)!.label;
  return (
    <Widget size="medium" index={index} label="내비게이션 메뉴">
      <DemoHead title="상단 메뉴" hint="좁으면 가로로 밀어서 봐요" />
      <div className="mt-auto flex flex-col gap-2">
        <NavBar items={TOP} value={tab} onChange={setTab} />
        <div className="text-[14px] text-secondary" aria-live="polite">
          지금 화면은 <span className="font-semibold text-heading">{now}</span>
        </div>
      </div>
    </Widget>
  );
}

type Bot = "home" | "find" | "me";
const BOT = [
  { value: "home" as Bot, label: "홈", icon: <Home20Regular /> },
  { value: "find" as Bot, label: "검색", icon: <Search20Regular /> },
  { value: "me" as Bot, label: "내 정보", icon: <Person20Regular />, badge: 1 },
];

/** 하단 탭바: 아이콘, 이름, 새 소식 점 */
export function TabBarDemo({ index }: DemoProps) {
  const [tab, setTab] = useState<Bot>("home");
  return (
    <Widget size="small" index={index} label="하단 탭바">
      <DemoHead title="하단 탭바" hint="지금 탭을 알약이 감싸요" />
      <div className="mt-auto overflow-hidden rounded-[var(--radius-3)] ring-1 ring-line ring-inset">
        <TabBar items={BOT} value={tab} onChange={setTab} />
      </div>
    </Widget>
  );
}

type Order = { id: string; name: string; qty: number; price: number };
const ORDERS: Order[] = [
  { id: "1", name: "귤 한 상자", qty: 2, price: 24_000 },
  { id: "2", name: "보리차 티백", qty: 5, price: 9_800 },
  { id: "3", name: "손수건", qty: 3, price: 5_500 },
  { id: "4", name: "연필 세트", qty: 12, price: 3_200 },
  { id: "5", name: "스프링 노트", qty: 8, price: 2_400 },
];
const COLS: Column<Order>[] = [
  { key: "name", header: "상품", sortable: true, min: 96 },
  { key: "qty", header: "수량", align: "right", sortable: true },
  { key: "price", header: "금액", align: "right", sortable: true, render: (r) => krw(r.price) },
];

/** 표: 열 머리로 정렬, 행 선택, 오른쪽 정렬 숫자 */
export function TableDemo({ index }: DemoProps) {
  const [sel, setSel] = useState<string[]>(["2"]);
  const sum = ORDERS.filter((o) => sel.includes(o.id)).reduce((s, o) => s + o.price * o.qty, 0);
  return (
    <Widget size="large" index={index} label="표">
      <DemoHead title="표" hint="열 머리를 누르면 정렬하고 체크로 행을 골라요" />
      <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2">
        <DataTable columns={COLS} rows={ORDERS} rowKey={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} caption="주문 상품 표" />
        <div className="flex items-center justify-between text-[12px] text-tertiary">
          <span className="tabular">{sel.length}개 선택</span>
          <span className="tabular text-[14px] font-semibold text-heading">{krw(sum)}</span>
        </div>
      </div>
    </Widget>
  );
}

/** 구분선: 세로 선으로 나눈 숫자와 글자 낀 선 */
export function DividerDemo({ index }: DemoProps) {
  return (
    <Widget size="small" index={index} label="구분선">
      <DemoHead title="구분선" hint="가로, 세로, 글자 낀 선" />
      <div className="my-auto flex flex-col gap-5">
        <div className="flex items-stretch gap-3">
          <div className="flex flex-col">
            <span className="tabular text-[18px] font-semibold text-heading">8,420</span>
            <Cap>걸음</Cap>
          </div>
          <Divider orientation="vertical" />
          <div className="flex flex-col">
            <span className="tabular text-[18px] font-semibold text-heading">12</span>
            <Cap>층</Cap>
          </div>
        </div>
        <Divider strong>또는</Divider>
        <Divider />
      </div>
    </Widget>
  );
}

/** 썸네일: 도형으로 그린 이미지 자리. 비율, 재생 표시, 선택 테두리 */
export function ThumbDemo({ index }: DemoProps) {
  const [sel, setSel] = useState<string[]>(["v"]);
  const flip = (k: string) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  const t = (k: string) => ({ selected: sel.includes(k), onSelect: () => flip(k) });
  return (
    <Widget size="large" index={index} label="썸네일">
      <DemoHead title="썸네일" hint="누르면 선택 테두리가 생겨요" />
      <div className="mx-auto mt-2 grid w-full max-w-[340px] grid-cols-4 items-start gap-2">
        <div className="col-span-2">
          <Thumb art={0} seed={0} ratio="16/9" play duration="2:14" label="노을 영상" {...t("v")} />
        </div>
        <Thumb art={3} seed={2} ratio="1/1" label="점 무늬" {...t("d")} />
        <Thumb art={5} seed={4} ratio="3/4" label="줄무늬" {...t("s")} />
        <div className="col-span-2">
          <Thumb art={1} seed={1} ratio="4/3" label="물결" {...t("w")} />
        </div>
        <div className="col-span-2">
          <Thumb art={4} seed={3} ratio="4/3" play duration="0:48" label="산 영상" {...t("m")} />
        </div>
      </div>
      <div className="mx-auto mt-auto flex w-full max-w-[340px] items-center gap-2 pt-2 text-[12px] text-tertiary">
        <Heart20Regular aria-hidden="true" />
        <span className="tabular">{sel.length}개 선택</span>
      </div>
    </Widget>
  );
}
