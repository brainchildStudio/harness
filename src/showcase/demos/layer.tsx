import { useRef, useState } from "react";
import {
  Archive20Regular,
  ArrowDownload20Regular,
  Copy20Regular,
  Delete20Regular,
  Edit20Regular,
  Home20Regular,
  Link20Regular,
  Money20Regular,
  Person20Regular,
  Receipt20Regular,
  Settings20Regular,
  Share20Regular,
  Wallet20Regular,
} from "@fluentui/react-icons";
import { Widget } from "@/motion/widget";
import { useTicker } from "@/motion/live";
import { Button } from "@/ui/Button";
import { cn } from "@/ui/cn";
import { BottomSheet, Dialog, Drawer } from "@/ui/Modal";
import { HoverCard, NotificationBell, Popover, type NoticeItem } from "@/ui/Popover";
import { ContextMenu, DropdownMenu, type MenuEntry } from "@/ui/Menu";
import { CommandPalette, type PaletteCommand } from "@/ui/CommandPalette";
import { Cap, DemoHead } from "./_kit";

type DemoProps = { index?: number };

const ACCOUNTS = [
  { id: "a", name: "생활비 통장", sub: "1234 ****", icon: <Wallet20Regular /> },
  { id: "b", name: "모으기 통장", sub: "5678 ****", icon: <Money20Regular /> },
  { id: "c", name: "서아 계좌", sub: "9012 ****", icon: <Person20Regular /> },
  { id: "d", name: "공과금 통장", sub: "3456 ****", icon: <Receipt20Regular /> },
];

/** 바텀시트: 손잡이를 끌어 내리면 닫혀요 */
export function SheetDemo({ index }: DemoProps) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState("a");
  const cur = ACCOUNTS.find((a) => a.id === pick)!;
  return (
    <Widget size="large" index={index} label="바텀시트">
      <DemoHead title="바텀시트" hint="손잡이를 끌어 내리면 닫혀요" />
      <div className="mt-4 rounded-[var(--radius-3)] bg-raised p-4 ring-1 ring-line ring-inset">
        <Cap>받는 계좌</Cap>
        <div className="mt-1 flex items-center gap-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-[18px] text-accent-text">
            {cur.icon}
          </span>
          <div className="min-w-0">
            <div className="truncate text-[16px] font-semibold text-heading">{cur.name}</div>
            <div className="text-[12px] text-tertiary tabular">{cur.sub}</div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3 px-1">
        <div>
          <Cap>보낼 금액</Cap>
          <div className="num-md text-heading tabular">50,000원</div>
        </div>
        <Cap>수수료 0원</Cap>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <Button variant="weak" block onClick={() => setOpen(true)}>
          계좌 고르기
        </Button>
        <Cap>끌어 내리거나 Esc 로 닫아요</Cap>
      </div>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="계좌 고르기" contained>
        <div role="radiogroup" aria-label="받는 계좌" className="flex flex-col">
          {ACCOUNTS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={pick === a.id}
              onClick={() => {
                setPick(a.id);
                setOpen(false);
              }}
              className={cn("flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[var(--radius-2)] px-3 text-left text-[14px]", pick === a.id ? "bg-accent-soft text-accent-text" : "text-heading")}
            >
              <span aria-hidden className="text-[18px]">
                {a.icon}
              </span>
              <span className="flex-1 truncate font-semibold">{a.name}</span>
              <span className="text-[12px] text-tertiary tabular">{a.sub}</span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </Widget>
  );
}

/** 다이얼로그: 확인과 삭제 확인 */
export function DialogDemo({ index }: DemoProps) {
  const [which, setWhich] = useState<null | "send" | "del">(null);
  const [log, setLog] = useState("아직 아무것도 하지 않았어요");
  return (
    <Widget size="medium" index={index} label="다이얼로그">
      <DemoHead title="다이얼로그" hint="삭제는 취소에 먼저 포커스가 가요" />
      <div className="my-auto flex flex-col gap-3">
        <div className="flex gap-2">
          <Button onClick={() => setWhich("send")}>송금 확인</Button>
          <Button variant="danger" onClick={() => setWhich("del")}>
            삭제 확인
          </Button>
        </div>
        <div className="truncate text-[12px] text-tertiary" aria-live="polite">
          {log}
        </div>
      </div>
      <Dialog open={which === "send"} onClose={() => setWhich(null)} title="50,000원을 보낼까요" description="서아 계좌로 바로 이체돼요" confirmLabel="송금" onConfirm={() => setLog("50,000원을 보냈어요")} contained />
      <Dialog open={which === "del"} onClose={() => setWhich(null)} title="내역을 지울까요" description="지운 내역은 되돌릴 수 없어요" confirmLabel="삭제" tone="danger" onConfirm={() => setLog("내역을 지웠어요")} contained />
    </Widget>
  );
}

const FILTERS = ["입금", "출금", "이체", "자동이체", "카드"];
const MENU_ROWS = [
  { icon: <Home20Regular />, name: "홈" },
  { icon: <Wallet20Regular />, name: "자산" },
  { icon: <Settings20Regular />, name: "설정" },
];

/** 서랍: 오른쪽과 왼쪽에서 나와요 */
export function DrawerDemo({ index }: DemoProps) {
  const [side, setSide] = useState<null | "right" | "left">(null);
  const [on, setOn] = useState<string[]>(["입금"]);
  const last = useRef<"right" | "left">("right");
  if (side) last.current = side;
  return (
    <Widget size="medium" index={index} label="서랍">
      <DemoHead title="서랍" hint="옆에서 나오고 바깥을 누르면 닫혀요" />
      <div className="my-auto flex flex-col gap-3">
        <div className="flex gap-2">
          <Button variant="weak" onClick={() => setSide("right")}>
            필터
          </Button>
          <Button variant="weak" onClick={() => setSide("left")}>
            메뉴
          </Button>
        </div>
        <Cap>
          선택한 필터 <span className="tabular">{on.length}</span>개
        </Cap>
      </div>
      <Drawer open={side !== null} onClose={() => setSide(null)} title={last.current === "right" ? "내역 필터" : "메뉴"} side={last.current} contained>
        {last.current === "right" ? (
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const is = on.includes(f);
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={is}
                  onClick={() => setOn((s) => (is ? s.filter((x) => x !== f) : [...s, f]))}
                  className={cn("h-11 cursor-pointer rounded-full px-4 text-[14px] font-semibold ring-1 ring-inset", is ? "bg-accent-soft text-accent-text ring-accent" : "text-secondary ring-line")}
                >
                  {f}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col">
            {MENU_ROWS.map((r) => (
              <button key={r.name} type="button" onClick={() => setSide(null)} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-2)] px-2 text-[14px] text-heading hover:bg-accent-soft">
                <span aria-hidden className="text-[18px]">
                  {r.icon}
                </span>
                {r.name}
              </button>
            ))}
          </div>
        )}
      </Drawer>
    </Widget>
  );
}

const SORTS = ["최근순", "금액순", "이름순"];

/** 팝오버: 트리거 옆에 뜨고 화면 밖이면 뒤집혀요 */
export function PopoverDemo({ index }: DemoProps) {
  const [sort, setSort] = useState(SORTS[0]);
  return (
    <Widget size="small" index={index} label="팝오버">
      <DemoHead title="팝오버" hint="바깥을 누르면 닫혀요" />
      <div className="mt-auto flex flex-col gap-2">
        <Popover
          label="한도 안내"
          trigger={(t) => (
            <Button {...t} variant="weak" block>
              한도 안내
            </Button>
          )}
        >
          <div className="px-4">
            <div className="text-[14px] font-semibold text-heading">하루 한도</div>
            <p className="mt-1 text-[14px] text-secondary">한 번에 3,000,000원까지 보낼 수 있어요</p>
          </div>
        </Popover>
        <Popover
          label="정렬"
          align="start"
          trigger={(t) => (
            <Button {...t} variant="secondary" block>
              {sort}
            </Button>
          )}
        >
          {(close) => (
            <div role="radiogroup" aria-label="정렬" className="flex flex-col px-1 py-0">
              {SORTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={sort === s}
                  onClick={() => {
                    setSort(s);
                    close();
                  }}
                  className={cn("flex min-h-11 cursor-pointer items-center rounded-[var(--radius-2)] px-3 text-left text-[14px]", sort === s ? "bg-accent-soft font-semibold text-accent-text" : "text-heading")}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </Popover>
      </div>
    </Widget>
  );
}

const PEOPLE = [
  { name: "서아", role: "디자인", todo: 4, tint: "bg-series-1" },
  { name: "도윤", role: "개발", todo: 7, tint: "bg-series-2" },
  { name: "하준", role: "기획", todo: 2, tint: "bg-series-3" },
];

/** 호버 카드: 올리거나 포커스하면 작은 카드가 떠요 */
export function HoverCardDemo({ index }: DemoProps) {
  return (
    <Widget size="medium" index={index} label="호버 카드">
      <DemoHead title="호버 카드" hint="올리거나 포커스하면 카드가 떠요" />
      <div className="my-auto flex flex-wrap gap-2">
        {PEOPLE.map((p) => (
          <HoverCard
            key={p.name}
            label={`${p.name} 소개`}
            card={
              <div className="flex w-56 items-center gap-3 px-4">
                <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full text-[16px] font-semibold text-white dark:text-canvas", p.tint)}>
                  {p.name[0]}
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-heading">{p.name}</div>
                  <div className="text-[12px] text-secondary">
                    {p.role} 팀 · 할 일 <span className="tabular">{p.todo}</span>개
                  </div>
                </div>
              </div>
            }
          >
            <button type="button" className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full pr-4 pl-1 text-[14px] font-semibold text-heading ring-1 ring-line ring-inset">
              <span aria-hidden className={cn("grid size-8 place-items-center rounded-full text-[14px] text-white dark:text-canvas", p.tint)}>
                {p.name[0]}
              </span>
              {p.name}
            </button>
          </HoverCard>
        ))}
      </div>
    </Widget>
  );
}

const NEW_NOTICES = [
  { title: "송금이 끝났어요", body: "서아에게 50,000원" },
  { title: "자동이체 예정", body: "내일 공과금 82,400원" },
  { title: "한도가 늘었어요", body: "하루 한도 3,000,000원" },
  { title: "혜택이 도착했어요", body: "캐시백 1,200원" },
];

/** 알림 팝오버: 종 아이콘, 읽지 않음 개수, 누르면 읽음 처리. 몇 초마다 새 알림이 와요 */
export function NotificationDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const [items, setItems] = useState<NoticeItem[]>([
    { id: "n0", title: "로그인 알림", body: "새 기기에서 로그인했어요", time: "방금", read: false },
    { id: "n-1", title: "카드 결제", body: "한옥카페 4,800원", time: "12분", read: false },
    { id: "n-2", title: "급여 입금", body: "3,200,000원", time: "어제", read: true },
  ]);
  useTicker(
    () => {
      const n = NEW_NOTICES[seq.current % NEW_NOTICES.length];
      seq.current += 1;
      setItems((s) => [{ id: `n${seq.current}-${Date.now()}`, ...n, time: "방금", read: false }, ...s].slice(0, 6));
    },
    7000,
    { ref },
  );
  const unread = items.filter((n) => !n.read).length;
  return (
    <Widget size="medium" index={index} label="알림 팝오버">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <DemoHead
          title="알림 팝오버"
          hint="누르면 읽음 처리돼요"
          extra={
            <NotificationBell
              items={items}
              onRead={(id) => setItems((s) => s.map((n) => ({ ...n, read: n.read || n.id === id })))}
              onReadAll={() => setItems((s) => s.map((n) => ({ ...n, read: true })))}
            />
          }
        />
        <div className="my-auto">
          <div className="text-[12px] text-tertiary">읽지 않은 알림</div>
          <div className="truncate text-[14px] font-semibold text-heading">
            <span className="tabular">{unread}</span>개 · {items[0]?.title}
          </div>
        </div>
      </div>
    </Widget>
  );
}

/** 드롭다운 메뉴: 방향키로 옮기고 Enter 로 골라요 */
export function DropdownDemo({ index }: DemoProps) {
  const [did, setDid] = useState("아직 고르지 않았어요");
  const items: MenuEntry[] = [
    { id: "edit", label: "이름 바꾸기", icon: <Edit20Regular />, shortcut: "R", onSelect: () => setDid("이름 바꾸기를 골랐어요") },
    { id: "copy", label: "링크 복사", icon: <Link20Regular />, shortcut: "L", onSelect: () => setDid("링크 복사를 골랐어요") },
    { id: "share", label: "공유", icon: <Share20Regular />, onSelect: () => setDid("공유를 골랐어요") },
    { id: "s1", type: "sep" },
    { id: "del", label: "삭제", icon: <Delete20Regular />, danger: true, onSelect: () => setDid("삭제를 골랐어요") },
  ];
  return (
    <Widget size="small" index={index} label="드롭다운 메뉴">
      <DemoHead title="드롭다운 메뉴" hint="방향키로 옮겨요" />
      <div className="mt-auto flex flex-col gap-2">
        <DropdownMenu
          label="더보기"
          items={items}
          trigger={(t) => (
            <Button {...t} variant="weak" block>
              더보기
            </Button>
          )}
        />
        <div className="line-clamp-2 min-h-8 text-[12px] text-tertiary" aria-live="polite">
          {did}
        </div>
      </div>
    </Widget>
  );
}

/** 컨텍스트 메뉴: 우클릭, 길게 누르기, Shift+F10 */
export function ContextMenuDemo({ index }: DemoProps) {
  const [did, setDid] = useState("파일 위에서 열어 보세요");
  const act = (t: string) => () => setDid(t);
  const items: MenuEntry[] = [
    { id: "l", type: "label", label: "영수증.pdf" },
    { id: "dl", label: "내려받기", icon: <ArrowDownload20Regular />, onSelect: act("내려받기를 골랐어요") },
    { id: "cp", label: "복사", icon: <Copy20Regular />, shortcut: "Ctrl C", onSelect: act("복사를 골랐어요") },
    { id: "ar", label: "보관", icon: <Archive20Regular />, onSelect: act("보관을 골랐어요") },
    { id: "s", type: "sep" },
    { id: "rm", label: "삭제", icon: <Delete20Regular />, danger: true, onSelect: act("삭제를 골랐어요") },
  ];
  return (
    <Widget size="medium" index={index} label="컨텍스트 메뉴">
      <DemoHead title="컨텍스트 메뉴" hint="우클릭이나 길게 눌러 열어요" />
      <ContextMenu items={items} label="파일 메뉴" areaLabel="영수증 파일, 메뉴는 Shift 와 F10" className="my-auto flex min-h-11 items-center gap-3 rounded-[var(--radius-3)] bg-raised px-3 py-2 ring-1 ring-line ring-inset">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[var(--radius-2)] bg-accent-soft text-[18px] text-accent-text">
          <Receipt20Regular />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-semibold text-heading">영수증.pdf</div>
          <div className="truncate text-[12px] text-tertiary" aria-live="polite">
            {did}
          </div>
        </div>
      </ContextMenu>
    </Widget>
  );
}

const COMMANDS: PaletteCommand[] = [
  { id: "send", label: "송금하기", group: "자주 쓰는", icon: <Money20Regular />, hint: "G S", keywords: "이체 보내기" },
  { id: "assets", label: "내 자산 보기", group: "자주 쓰는", icon: <Wallet20Regular />, hint: "G A", keywords: "잔액" },
  { id: "receipt", label: "영수증 모으기", group: "자주 쓰는", icon: <Receipt20Regular />, keywords: "내역" },
  { id: "home", label: "홈으로 가기", group: "이동", icon: <Home20Regular />, hint: "G H" },
  { id: "me", label: "내 정보", group: "이동", icon: <Person20Regular /> },
  { id: "set", label: "설정 열기", group: "이동", icon: <Settings20Regular />, keywords: "환경" },
  { id: "link", label: "링크 복사", group: "도구", icon: <Link20Regular /> },
  { id: "arc", label: "내역 보관", group: "도구", icon: <Archive20Regular /> },
];

/** 커맨드 팔레트: 버튼으로 열고 입력으로 걸러요 */
export function PaletteDemo({ index }: DemoProps) {
  const [open, setOpen] = useState(false);
  const [hist, setHist] = useState<PaletteCommand[]>([]);
  const ran = hist[0] ?? null;
  const run = (c: PaletteCommand) => setHist((h) => [c, ...h.filter((x) => x.id !== c.id)].slice(0, 3));
  return (
    <Widget size="large" index={index} label="커맨드 팔레트">
      <DemoHead title="커맨드 팔레트" hint="입력으로 걸러 방향키와 Enter 로 골라요" />
      <div className="mt-4 rounded-[var(--radius-3)] bg-raised p-4 ring-1 ring-line ring-inset">
        <Cap>마지막으로 실행한 명령</Cap>
        <div className="mt-1 flex items-center gap-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-[18px] text-accent-text">
            {ran?.icon ?? <Settings20Regular />}
          </span>
          <div className="truncate text-[16px] font-semibold text-heading" aria-live="polite">
            {ran?.label ?? "아직 없어요"}
          </div>
        </div>
      </div>
      <div className="mt-4" aria-hidden />
      <Cap>자주 쓰는 명령</Cap>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {COMMANDS.slice(0, 4).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => run(c)}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-2)] bg-raised px-3 text-left text-[14px] font-medium text-heading ring-1 ring-line ring-inset"
          >
            <span aria-hidden className="grid size-5 shrink-0 place-items-center text-[16px] text-accent-text">
              {c.icon}
            </span>
            <span className="min-w-0 flex-1 truncate">{c.label}</span>
            {c.hint ? <kbd className="tabular text-[12px] text-tertiary">{c.hint}</kbd> : null}
          </button>
        ))}
      </div>
      <div className="mt-3 text-[12px] text-tertiary" aria-live="polite">
        {hist.length > 1 ? `최근 ${hist.slice(1).map((c) => c.label).join(", ")}` : "실행하면 최근 명령이 여기에 쌓여요"}
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <Button variant="weak" block onClick={() => setOpen(true)}>
          명령 찾기
        </Button>
      </div>
      <CommandPalette open={open} onClose={() => setOpen(false)} commands={COMMANDS} onRun={run} contained />
    </Widget>
  );
}
