import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Box20Regular, Copy20Regular, Delete20Regular, Edit20Regular, ErrorCircle20Regular, Mail20Regular, Search20Regular, Checkmark20Regular, Wifi120Regular, Star20Regular, Shield20Regular } from "@fluentui/react-icons";
import { usePresets, useTicker, Widget } from "@/motion";
import { Button } from "@/ui/Button";
import { Segment } from "@/ui/Segment";
import { Notice, type NoticeTone } from "@/ui/Notice";
import { ToastStack, useToastStack } from "@/ui/ToastStack";
import { ProgressBar, SegmentProgress } from "@/ui/ProgressBars";
import { Stepper } from "@/ui/Stepper";
import { Skeleton } from "@/ui/Skeleton";
import { Spinner } from "@/ui/Spinner";
import { Tooltip } from "@/ui/HintTip";
import { EmptyState } from "@/ui/EmptyState";
import { FeaturedIcon, type FeaturedTone } from "@/ui/FeaturedIcon";
import { DemoHead, Cap } from "./_kit";

type DemoProps = { index?: number };

/* ---------- 알림 배너 (medium): 톤을 고르고 닫았다가 다시 불러와요 ---------- */
const NOTICE_TONES = ["정보", "성공", "경고", "오류"] as const;
const NOTICE_BY: Record<(typeof NOTICE_TONES)[number], { tone: NoticeTone; title: string; body: string; action?: string }> = {
  정보: { tone: "info", title: "새 기능", body: "카드 한도를 앱에서 바로 바꿀 수 있어요", action: "보기" },
  성공: { tone: "success", title: "송금 완료", body: "서아에게 50,000원을 보냈어요" },
  경고: { tone: "warning", title: "한도 임박", body: "이번 달 한도의 90%를 썼어요", action: "확인" },
  오류: { tone: "error", title: "연결 실패", body: "잠시 뒤 다시 시도해 주세요", action: "재시도" },
};

export function NoticeDemo({ index }: DemoProps) {
  const p = usePresets();
  const [tone, setTone] = useState<(typeof NOTICE_TONES)[number]>("정보");
  const [shown, setShown] = useState(true);
  const n = NOTICE_BY[tone];
  return (
    <Widget size="medium" index={index} label="알림 배너">
      <DemoHead
        title="알림 배너"
        hint="톤을 고르고 닫아 보세요"
        extra={
          <Segment
            label="알림 톤"
            options={NOTICE_TONES}
            value={tone}
            onChange={(v) => {
              setTone(v);
              setShown(true);
            }}
          />
        }
      />
      <div className="mt-auto flex h-[64px] items-center">
        <AnimatePresence mode="wait" initial={false}>
          {shown ? (
            <motion.div key={tone} className="w-full" {...p.presence}>
              <Notice tone={n.tone} title={n.title} action={n.action ? { label: n.action, onAction: () => setShown(false) } : undefined} onClose={() => setShown(false)}>
                {n.body}
              </Notice>
            </motion.div>
          ) : (
            <motion.div key="again" className="w-full" {...p.presence}>
              <Button variant="weak" block onClick={() => setShown(true)}>
                배너 다시 보기
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Widget>
  );
}

/* ---------- 알림 모음 (large): 닫으면 나머지가 올라와요 ---------- */
const STACK: { id: string; tone: NoticeTone; title: string; body?: string; action?: string }[] = [
  { id: "a", tone: "info", title: "12월 혜택 안내", body: "체크카드 결제 3회마다 포인트가 쌓여요", action: "보기" },
  { id: "b", tone: "success", title: "자동이체를 등록했어요" },
  { id: "c", tone: "warning", title: "비밀번호 변경 후 90일이 지났어요" },
  { id: "d", tone: "error", title: "송금을 보내지 못했어요", body: "받는 계좌 정보를 다시 확인해 주세요", action: "수정" },
];

export function NoticeStackDemo({ index }: DemoProps) {
  const p = usePresets();
  const [gone, setGone] = useState<string[]>([]);
  const left = STACK.filter((s) => !gone.includes(s.id));
  return (
    <Widget size="large" index={index} label="알림 모음">
      <DemoHead title="알림 모음" hint="닫으면 아래 배너가 올라와요" />
      <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2">
        <AnimatePresence initial={false}>
          {left.map((s) => (
            <motion.div key={s.id} className="w-full" layout={p.reorder.layout} {...p.presence}>
              <Notice tone={s.tone} title={s.title} action={s.action ? { label: s.action, onAction: () => setGone((g) => [...g, s.id]) } : undefined} onClose={() => setGone((g) => [...g, s.id])}>
                {s.body}
              </Notice>
            </motion.div>
          ))}
        </AnimatePresence>
        {left.length === 0 ? (
          <div className="grid flex-1 place-items-center text-[14px] text-secondary">모두 확인했어요</div>
        ) : null}
        <div className="mt-auto flex items-center justify-between pt-1">
          <Cap>남은 알림 {left.length}개</Cap>
          <Button variant="weak" disabled={gone.length === 0} onClick={() => setGone([])}>
            모두 다시 보기
          </Button>
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 토스트 (large): 칸 안에 쌓이고 저절로 사라져요 ---------- */
const AUTO = [
  { tone: "info" as const, message: "새 알림이 도착했어요" },
  { tone: "success" as const, message: "도윤이 모임에 참여했어요" },
  { tone: "warning" as const, message: "배터리가 20% 남았어요" },
];

export function ToastDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { items, push, dismiss } = useToastStack(4);
  const n = useRef(0);
  useTicker(() => push(AUTO[n.current++ % AUTO.length]), 5200, { ref });
  useEffect(() => {
    push(AUTO[n.current++ % AUTO.length]);
    push(AUTO[n.current++ % AUTO.length]);
  }, []);
  return (
    <Widget size="large" index={index} label="토스트">
      <DemoHead title="토스트" hint="쌓이다가 몇 초 뒤 사라져요" />
      <div ref={ref} className="mt-3 flex min-h-0 flex-1 flex-col">
        <div className="relative flex min-h-0 flex-1 flex-col justify-end overflow-hidden rounded-[var(--radius-2)] p-2 ring-1 ring-line ring-inset">
          {items.length === 0 ? <div className="absolute inset-0 grid place-items-center text-[12px] text-tertiary">아래 버튼을 눌러 보세요</div> : null}
          <ToastStack items={items} onDismiss={dismiss} />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant="weak" onClick={() => push({ tone: "success", message: "변경 내용을 저장했어요" })}>
            저장
          </Button>
          <Button variant="weak" onClick={() => push({ tone: "info", message: "링크를 복사했어요", action: { label: "취소", onAction: () => {} } })}>
            복사
          </Button>
          <Button variant="weak" onClick={() => push({ tone: "error", message: "저장하지 못했어요" })}>
            오류
          </Button>
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 진행 막대 (medium): 업로드가 차오르고 단계 막대가 따라가요 ---------- */
const FILE_STEPS = 5;

export function ProgressDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(32);
  useTicker(() => setV((x) => (x >= 100 ? 0 : Math.min(100, x + 4 + Math.round(Math.random() * 6)))), 700, { ref });
  const done = v >= 100;
  return (
    <Widget size="medium" index={index} label="진행 막대">
      <DemoHead title="진행 막대" hint="선형과 칸으로 나뉜 막대예요" extra={<Button variant="weak" size="sm" onClick={() => setV(0)}>처음부터</Button>} />
      <div ref={ref} className="mt-auto flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between">
            <span className="text-[14px] text-heading">여행사진_모음.zip</span>
            <span className="tabular inline-block min-w-[4ch] text-right text-[14px] font-semibold text-heading">{Math.round(v)}%</span>
          </div>
          <ProgressBar value={v} label="업로드 진행률" tone={done ? "success" : "accent"} />
        </div>
        <div className="flex flex-col gap-1">
          <Cap>
            <span className="tabular">{Math.min(FILE_STEPS, Math.ceil(v / (100 / FILE_STEPS)))}</span> / {FILE_STEPS}개 파일
          </Cap>
          <SegmentProgress count={FILE_STEPS} value={(v / 100) * FILE_STEPS} label="파일 진행" tone={done ? "success" : "accent"} />
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 남은 시간 (small): 줄어드는 막대, 임박하면 톤이 바뀌어요 ---------- */
const TOTAL = 60;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function CountdownDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(42);
  useTicker(() => setLeft((s) => (s <= 0 ? TOTAL : s - 1)), 1000, { ref });
  const tone = left <= 10 ? "error" : left <= 20 ? "warning" : "accent";
  return (
    <Widget size="small" index={index} label="남은 시간">
      <DemoHead title="남은 시간" hint="인증 번호 입력" />
      <div ref={ref} className="mt-auto flex flex-col gap-2">
        <div className="text-[22px] font-semibold tabular text-heading">{fmt(left)}</div>
        <ProgressBar value={(left / TOTAL) * 100} label="남은 시간" tone={tone} size="sm" />
        <Button variant="weak" onClick={() => setLeft((s) => Math.min(TOTAL, s + 30))}>
          30초 연장
        </Button>
      </div>
    </Widget>
  );
}

/* ---------- 단계 표시 (large): 이전, 다음으로 가로와 세로가 함께 움직여요 ---------- */
const STEPS = [
  { label: "계좌", desc: "받을 계좌를 골라요" },
  { label: "한도", desc: "하루 이체 한도를 정해요" },
  { label: "확인", desc: "입력한 내용을 살펴봐요" },
  { label: "완료", desc: "신청이 끝나요" },
];

export function StepperDemo({ index }: DemoProps) {
  const [cur, setCur] = useState(1);
  return (
    <Widget size="large" index={index} label="단계 표시">
      <DemoHead title="단계 표시" hint="이전과 다음으로 진행해요" />
      <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4">
        <Stepper steps={STEPS} current={cur} label="가입 단계" />
        <Stepper steps={STEPS} current={cur} orientation="vertical" label="가입 단계 설명" className="px-1" />
        <div className="mt-auto flex items-center justify-between gap-2">
          <Button variant="weak" disabled={cur === 0} onClick={() => setCur((c) => Math.max(0, c - 1))}>
            이전
          </Button>
          <Button disabled={cur === STEPS.length} onClick={() => setCur((c) => Math.min(STEPS.length, c + 1))}>
            {cur >= STEPS.length - 1 ? "완료" : "다음"}
          </Button>
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 스켈레톤 (medium): 불러오는 중과 불러온 뒤가 저절로 오가요 ---------- */
const FEED = [
  { who: "서아", init: "서", line: "점심 같이 먹을래요?", sub: "방금 전" },
  { who: "도윤", init: "도", line: "회의 자료를 올렸어요", sub: "5분 전" },
];

export function SkeletonDemo({ index }: DemoProps) {
  const p = usePresets();
  const ref = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  useTicker(() => setLoaded((l) => !l), 2800, { ref });
  return (
    <Widget size="medium" index={index} label="스켈레톤">
      <DemoHead
        title="스켈레톤"
        hint="자리를 잡아 두고 채워요"
        extra={<Segment label="불러오기 상태" options={["로딩", "완료"] as const} value={loaded ? "완료" : "로딩"} onChange={(v) => setLoaded(v === "완료")} />}
      />
      <div ref={ref} className="mt-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul key={String(loaded)} className="m-0 flex list-none flex-col gap-2 p-0" aria-busy={!loaded} {...p.presence}>
            {FEED.map((f) => (
              <li key={f.who} className="flex items-center gap-3">
                {loaded ? (
                  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-[14px] font-semibold text-accent-text">
                    {f.init}
                  </span>
                ) : (
                  <Skeleton shape="circle" />
                )}
                {loaded ? (
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-[14px] font-semibold text-heading">{f.who}</div>
                    <div className="truncate text-[12px] text-secondary">
                      {f.line} · {f.sub}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton width="30%" />
                    <Skeleton width="72%" />
                  </div>
                )}
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </Widget>
  );
}

/* ---------- 스피너 (medium): 크기와 톤, 그리고 버튼 안 로딩 ---------- */
export function SpinnerDemo({ index }: DemoProps) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const id = window.setTimeout(() => setBusy(false), 1800);
    return () => window.clearTimeout(id);
  }, [busy]);
  return (
    <Widget size="medium" index={index} label="스피너">
      <DemoHead title="스피너" hint="크기와 톤, 버튼 안 로딩이에요" />
      <div className="mt-auto flex items-center justify-between gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
            <Spinner size="xl" />
          </div>
          <div className="flex items-center gap-3">
            <Spinner size="sm" tone="neutral" />
            <Spinner size="sm" tone="success" />
            <Spinner size="sm" tone="warning" />
            <Spinner size="sm" tone="error" />
          </div>
        </div>
        <Button data-loading={busy ? "true" : undefined} aria-busy={busy} onClick={() => setBusy(true)} icon={busy ? <Spinner size="sm" tone="current" label="저장 중" /> : undefined}>
          {busy ? "저장 중" : "저장"}
        </Button>
      </div>
    </Widget>
  );
}

/* ---------- 툴팁 (medium): 올리기, 포커스, Esc ---------- */
const TIPS = [
  { icon: <Edit20Regular />, label: "이름 바꾸기", name: "이름 바꾸기" },
  { icon: <Copy20Regular />, label: "링크 복사", name: "링크 복사" },
  { icon: <Delete20Regular />, label: "삭제", name: "삭제" },
];

export function TooltipDemo({ index }: DemoProps) {
  return (
    <Widget size="medium" index={index} label="툴팁">
      <DemoHead title="툴팁" hint="올리거나 Tab 으로 가 보세요. Esc 로 닫아요" />
      <div className="mt-auto flex items-center gap-3">
        {TIPS.map((t, i) => (
          <Tooltip key={t.name} content={t.label} side={i === 1 ? "bottom" : "top"}>
            <button type="button" aria-label={t.name} className="grid size-11 cursor-pointer place-items-center rounded-full text-secondary ring-1 ring-line transition-colors duration-mid ring-inset hover:text-heading">
              {t.icon}
            </button>
          </Tooltip>
        ))}
        <span className="mx-1 h-6 w-px bg-line" aria-hidden />
        <Tooltip content="환전 때마다 0.1%가 붙어요">
          <button type="button" className="hit-44 relative cursor-help text-[14px] text-heading underline decoration-dotted underline-offset-4">
            수수료 0.1%
          </button>
        </Tooltip>
      </div>
    </Widget>
  );
}

/* ---------- 빈 화면, 오류 (large): 다시 시도하면 두 번째에 불러와져요 ---------- */
const EMPTY_KINDS = ["비었음", "검색", "오류"] as const;

export function EmptyDemo({ index }: DemoProps) {
  const p = usePresets();
  const [kind, setKind] = useState<(typeof EMPTY_KINDS)[number]>("오류");
  const [tries, setTries] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const id = window.setTimeout(() => {
      setBusy(false);
      setTries((t) => t + 1);
    }, 1400);
    return () => window.clearTimeout(id);
  }, [busy]);
  const recovered = kind === "오류" && tries % 2 === 1 && !busy;
  let view;
  if (kind === "비었음") view = <EmptyState icon={<Box20Regular />} title="저장한 모임이 없어요" description="마음에 드는 모임을 담아 두면 여기에 모여요" action={{ label: "모임 둘러보기", onAction: () => {} }} />;
  else if (kind === "검색") view = <EmptyState icon={<Search20Regular />} title="검색 결과가 없어요" description="철자를 확인하거나 다른 말로 찾아 보세요" action={{ label: "검색어 지우기", onAction: () => {} }} />;
  else if (recovered) view = <EmptyState tone="success" icon={<Checkmark20Regular />} title="다시 연결했어요" description="최신 내용을 불러왔어요" action={{ label: "처음 상태로", onAction: () => setTries(0) }} />;
  else view = <EmptyState tone="error" icon={busy ? <Spinner size="md" tone="error" /> : <Wifi120Regular />} title="불러오지 못했어요" description={tries === 0 ? "연결이 불안정해요. 잠시 뒤 다시 시도해 주세요" : "아직 연결되지 않았어요. 한 번 더 시도해 주세요"} action={{ label: busy ? "연결 중" : "다시 시도", busy, onAction: () => setBusy(true) }} />;
  return (
    <Widget size="large" index={index} label="빈 화면과 오류 상태">
      <DemoHead title="빈 화면과 오류" hint="그림 없이 아이콘과 글자로만 만들어요" />
      <div className="mt-2">
        <Segment
          label="상태 종류"
          options={EMPTY_KINDS}
          value={kind}
          onChange={(v) => {
            setKind(v);
            setTries(0);
            setBusy(false);
          }}
        />
      </div>
      <div className="grid min-h-0 flex-1 place-items-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${kind}-${recovered}`} {...p.presence}>
            {view}
          </motion.div>
        </AnimatePresence>
      </div>
    </Widget>
  );
}

/* ---------- 강조 아이콘 (medium): 크기, 톤, 모양 ---------- */
const SIZES = ["sm", "md", "lg", "xl"] as const;
const TONES: { tone: FeaturedTone; icon: React.ReactNode }[] = [
  { tone: "accent", icon: <Star20Regular /> },
  { tone: "success", icon: <Checkmark20Regular /> },
  { tone: "warning", icon: <Shield20Regular /> },
  { tone: "error", icon: <ErrorCircle20Regular /> },
  { tone: "neutral", icon: <Mail20Regular /> },
];

export function FeaturedIconDemo({ index }: DemoProps) {
  const [shape, setShape] = useState<"원" | "네모">("원");
  const sh = shape === "원" ? "circle" : "square";
  return (
    <Widget size="medium" index={index} label="강조 아이콘">
      <DemoHead title="강조 아이콘" hint="크기와 톤, 모양을 바꿔 써요" extra={<Segment label="틀 모양" options={["원", "네모"] as const} value={shape} onChange={setShape} />} />
      <div className="mt-auto flex flex-col gap-3">
        <div className="flex items-end gap-3">
          {SIZES.map((s) => (
            <FeaturedIcon key={s} size={s} shape={sh} icon={<Star20Regular />} />
          ))}
          <Cap>크기 4단계</Cap>
        </div>
        <div className="flex items-center gap-3">
          {TONES.map((t) => (
            <FeaturedIcon key={t.tone} size="sm" shape={sh} tone={t.tone} variant="solid" icon={t.icon} />
          ))}
        </div>
      </div>
    </Widget>
  );
}
