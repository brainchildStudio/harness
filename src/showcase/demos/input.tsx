import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Alert20Regular, Bookmark20Filled, Bookmark20Regular, DarkTheme20Regular, Flash20Regular, Heart20Filled, Heart20Regular, Location20Regular, Alert20Filled, Checkmark16Filled } from "@fluentui/react-icons";
import { AnimatedNumber, jitter, usePresets, useTicker, Widget } from "@/motion";
import { Button } from "@/ui/Button";
import { Delta } from "@/ui/Amount";
import { Segment } from "@/ui/Segment";
import { cn } from "@/ui/cn";
import { Switch } from "@/ui/Switch";
import { Checkbox, RadioGroup } from "@/ui/Check";
import { Toggle, ToggleGroup } from "@/ui/Toggle";
import { RangeSlider, Slider } from "@/ui/Slider";
import { Select } from "@/ui/Select";
import { Combobox } from "@/ui/Combobox";
import { MultiSelect } from "@/ui/MultiSelect";
import { OtpField, OtpTimer } from "@/ui/OtpField";
import { RecentSearches, SearchField } from "@/ui/SearchField";
import { Mark } from "@/ui/FloatPanel";
import { TextArea } from "@/ui/TextArea";
import { Calendar, DatePicker, addDays, dayDiff, fmtShort, nextRange, type DateRange } from "@/ui/Calendar";
import { FileDrop, UploadList, UploadRing, UploadRow, useFakeUploads } from "@/ui/FileDrop";
import { krw, krwShort } from "@/format";
import { Cap, DemoHead } from "./_kit";

type DemoProps = { index?: number };

const rowLabel = "text-[14px] font-semibold text-heading";

/* ---------- 스위치 (small): 켜면 아래 글자도 같이 바뀌어요 ---------- */
export function SwitchDemo({ index }: DemoProps) {
  const [quiet, setQuiet] = useState(true);
  const [auto, setAuto] = useState(false);
  return (
    <Widget size="small" index={index} label="스위치">
      <DemoHead title="스위치" hint="눌러서 켜고 꺼요" />
      <div className="mt-auto flex flex-col">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <div className="min-w-0">
            <div className={rowLabel}>방해 금지</div>
            <div className="text-[12px] text-tertiary">{quiet ? "켜짐" : "꺼짐"}</div>
          </div>
          <Switch label="방해 금지" checked={quiet} onChange={setQuiet} />
        </div>
        <div className="flex min-h-11 items-center justify-between gap-2">
          <div className="min-w-0">
            <div className={rowLabel}>자동 송금</div>
            <div className="text-[12px] text-tertiary">{auto ? "매월 25일" : "사용 안 함"}</div>
          </div>
          <Switch label="자동 송금" checked={auto} onChange={setAuto} tone="positive" mark />
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 설정 타일 (medium): 켜진 타일은 옅은 브랜드 색으로 바뀌어요 ---------- */
const TILES = [
  { id: "push", label: "푸시 알림", icon: <Alert20Regular /> },
  { id: "place", label: "위치 확인", icon: <Location20Regular /> },
  { id: "dark", label: "어두운 화면", icon: <DarkTheme20Regular /> },
  { id: "save", label: "절전", icon: <Flash20Regular /> },
];
export function SwitchTilesDemo({ index }: DemoProps) {
  const [on, setOn] = useState<Record<string, boolean>>({ push: true, place: false, dark: true, save: false });
  const count = Object.values(on).filter(Boolean).length;
  return (
    <Widget size="medium" index={index} label="설정 타일">
      <DemoHead title="설정 타일" hint={`${count}개 켜 둠`} />
      <div className="mt-2 grid flex-1 grid-cols-2 grid-rows-2 gap-2">
        {TILES.map((t) => (
          <div key={t.id} className="h-setting !flex-row !items-center gap-2" data-on={on[t.id] ? "true" : "false"}>
            <span className={cn("text-[18px]", on[t.id] ? "text-accent-text" : "text-tertiary")}>{t.icon}</span>
            <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-heading">{t.label}</span>
            <Switch size="sm" label={t.label} checked={on[t.id]} onChange={(v) => setOn((s) => ({ ...s, [t.id]: v }))} />
          </div>
        ))}
      </div>
    </Widget>
  );
}

/* ---------- 체크박스 (large): 전체 동의는 일부만 골라도 가운데 줄로 보여요 ---------- */
const TERMS = [
  { id: "svc", label: "서비스 이용약관", sub: "계정과 송금 이용 조건", need: true },
  { id: "priv", label: "개인정보 수집과 이용", sub: "본인 확인에 써요", need: true },
  { id: "mkt", label: "혜택 소식 받기", sub: "이벤트와 쿠폰 안내", need: false },
  { id: "night", label: "야간 알림 받기", sub: "오후 9시부터 오전 8시", need: false },
];
export function CheckDemo({ index }: DemoProps) {
  const [on, setOn] = useState<Record<string, boolean>>({ svc: true, priv: false, mkt: false, night: false });
  const n = TERMS.filter((t) => on[t.id]).length;
  const all = n === TERMS.length ? true : n === 0 ? false : "mixed";
  const ready = TERMS.filter((t) => t.need).every((t) => on[t.id]);
  return (
    <Widget size="large" index={index} label="체크박스">
      <DemoHead title="체크박스" hint="일부만 고르면 전체 칸이 가운데 줄이 돼요" />
      <div className="mt-2 rounded-xl bg-raised px-3 ring-1 ring-line ring-inset">
        <Checkbox checked={all} label="전체 동의" onChange={(v) => setOn(Object.fromEntries(TERMS.map((t) => [t.id, v])))} aside={`${n}/${TERMS.length}`} />
      </div>
      <div className="mt-1 flex flex-col">
        {TERMS.map((t) => (
          <Checkbox key={t.id} checked={on[t.id]} label={t.label} sub={t.sub} aside={t.need ? "필수" : "선택"} onChange={(v) => setOn((s) => ({ ...s, [t.id]: v }))} />
        ))}
      </div>
      <div className="mt-auto">
        <Button block disabled={!ready}>
          다음
        </Button>
      </div>
    </Widget>
  );
}

/* ---------- 라디오 카드 (medium) ---------- */
export function RadioCardDemo({ index }: DemoProps) {
  const [v, setV] = useState("now");
  return (
    <Widget size="medium" index={index} label="라디오 카드">
      <DemoHead title="라디오 카드" hint="방향키로 옮기면 바로 골라져요" />
      <div className="mt-auto">
        <RadioGroup
          label="송금 시점"
          variant="card"
          value={v}
          onChange={setV}
          options={[
            { value: "now", label: "즉시", sub: "수수료 500원" },
            { value: "today", label: "오늘 중", sub: "수수료 무료" },
            { value: "later", label: "예약", sub: "날짜 고르기" },
          ]}
        />
      </div>
    </Widget>
  );
}

/* ---------- 라디오 목록 (small) ---------- */
export function RadioListDemo({ index }: DemoProps) {
  const [v, setV] = useState("me");
  return (
    <Widget size="small" index={index} label="라디오 목록">
      <DemoHead title="라디오" hint="하나만 골라요" />
      <div className="mt-auto">
        <RadioGroup
          label="수수료 부담"
          value={v}
          onChange={setV}
          options={[
            { value: "me", label: "내가 부담" },
            { value: "you", label: "받는 분" },
            { value: "half", label: "반반" },
          ]}
        />
      </div>
    </Widget>
  );
}

/* ---------- 토글 (small): 아이콘만 있는 누름 단추. 켜면 채운 아이콘으로 바뀌어요 ---------- */
export function ToggleDemo({ index }: DemoProps) {
  const [like, setLike] = useState(true);
  const [mark, setMark] = useState(false);
  const [bell, setBell] = useState(false);
  const n = [like, mark, bell].filter(Boolean).length;
  return (
    <Widget size="small" index={index} label="토글">
      <DemoHead title="토글" hint="눌러 둔 상태를 보여요" />
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex gap-1">
          <Toggle label="좋아요" pressed={like} onChange={setLike} icon={like ? <Heart20Filled /> : <Heart20Regular />} />
          <Toggle label="저장" pressed={mark} onChange={setMark} icon={mark ? <Bookmark20Filled /> : <Bookmark20Regular />} />
          <Toggle label="알림" pressed={bell} onChange={setBell} icon={bell ? <Alert20Filled /> : <Alert20Regular />} />
        </div>
        <div className="text-[12px] text-tertiary">
          켜 둔 것 <span className="tabular font-semibold text-heading">{n}</span>개
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 토글 묶음 (medium): 여러 개를 함께 골라요 ---------- */
const WEEK = ["월", "화", "수", "목", "금", "토", "일"].map((d) => ({ value: d, label: `${d}요일`, short: d }));
export function ToggleGroupDemo({ index }: DemoProps) {
  const [days, setDays] = useState(["월", "수", "금"]);
  const [ways, setWays] = useState(["push"]);
  return (
    <Widget size="medium" index={index} label="토글 묶음">
      <DemoHead title="토글 묶음" hint="여러 개를 함께 골라요" />
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Cap>반복 요일</Cap>
          <Cap>
            <span className="tabular">{days.length}</span>일 선택
          </Cap>
        </div>
        <div className="-mt-1 flex gap-1">
          <ToggleGroup label="반복 요일" options={WEEK} value={days} onChange={setDays} />
        </div>
        <ToggleGroup
          label="알림 방식"
          shape="bar"
          options={[
            { value: "push", label: "푸시" },
            { value: "sms", label: "문자" },
            { value: "mail", label: "메일" },
          ]}
          value={ways}
          onChange={setWays}
        />
      </div>
    </Widget>
  );
}

/* ---------- 세그먼트 (medium): 기존 Segment 로 기간과 보기를 바꾸면 숫자가 굴러가요 ---------- */
const PERIODS = ["1주", "1개월", "3개월"] as const;
const SPENT: Record<(typeof PERIODS)[number], number> = { "1주": 184_300, "1개월": 812_500, "3개월": 2_460_900 };
export function SegmentDemo({ index }: DemoProps) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("1개월");
  const [view, setView] = useState<"금액" | "건수">("금액");
  const total = SPENT[period];
  const cnt = Math.round(total / 19_000);
  return (
    <Widget size="medium" index={index} label="세그먼트">
      <DemoHead title="세그먼트" hint="알약 안에서 하나를 골라요" extra={<Segment label="보기" options={["금액", "건수"] as const} value={view} onChange={setView} />} />
      <div className="mt-auto flex items-end justify-between gap-2">
        <div>
          <Cap>쓴 {view}</Cap>
          <div className="num-sm">
            <AnimatedNumber value={view === "금액" ? total : cnt} format={{ maximumFractionDigits: 0 }} suffix={view === "금액" ? "원" : "건"} />
          </div>
        </div>
        <Segment label="기간" options={PERIODS} value={period} onChange={setPeriod} />
      </div>
    </Widget>
  );
}

/* ---------- 금액 슬라이더 (medium) ---------- */
export function SliderDemo({ index }: DemoProps) {
  const [v, setV] = useState(1_250_000);
  return (
    <Widget size="medium" index={index} label="금액 슬라이더">
      <DemoHead title="금액 슬라이더" hint="끌거나 방향키로 5만 원씩 옮겨요" />
      <div className="mt-auto">
        <div className="num-sm">
          <AnimatedNumber value={v} format={{ maximumFractionDigits: 0 }} suffix="원" />
        </div>
        <Slider
          label="송금 금액"
          min={0}
          max={3_000_000}
          step={50_000}
          value={v}
          onChange={setV}
          format={krw}
          marks={[
            { value: 0, label: "0" },
            { value: 1_000_000, label: "100만" },
            { value: 2_000_000, label: "200만" },
            { value: 3_000_000, label: "300만" },
          ]}
        />
      </div>
    </Widget>
  );
}

/* ---------- 비율 슬라이더 (small) ---------- */
export function RatioDemo({ index }: DemoProps) {
  const [v, setV] = useState(60);
  return (
    <Widget size="small" index={index} label="비율 슬라이더">
      <DemoHead title="비율" hint="나눠 담는 몫" />
      <div className="mt-auto">
        <div className="num-md">
          <AnimatedNumber value={v} suffix="%" />
        </div>
        <Slider label="주식 비율" tone="series" value={v} onChange={setV} step={5} format={(n) => `${n}%`} />
        <div className="flex justify-between text-[12px] text-tertiary">
          <span>
            주식 <span className="tabular">{v}</span>
          </span>
          <span>
            채권 <span className="tabular">{100 - v}</span>
          </span>
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 범위 슬라이더 (large): 값이 가격대별 분포 위에서 움직이고 분포는 천천히 출렁여요 ---------- */
const BINS = [3, 5, 8, 12, 16, 22, 26, 24, 20, 17, 21, 18, 13, 10, 12, 9, 7, 6, 4, 3, 2, 3, 2, 1];
export function RangeDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [price, setPrice] = useState<[number, number]>([100_000, 600_000]);
  const [months, setMonths] = useState<[number, number]>([3, 9]);
  const [bins, setBins] = useState(BINS);
  useTicker(() => setBins((b) => b.map((_, i) => Math.max(1, Math.round(jitter(BINS[i] * 10, 0.12)) / 10))), 1600, { ref });
  const lo = price[0] / 50_000;
  const hi = price[1] / 50_000;
  const hit = useMemo(() => Math.round(bins.reduce((s, b, i) => (i >= lo && i < hi ? s + b : s), 0) * 3), [bins, lo, hi]);
  const top = Math.max(...bins);
  return (
    <Widget size="large" index={index} label="범위 슬라이더">
      <div ref={ref} className="flex h-full flex-col">
        <DemoHead title="범위 슬라이더" hint="손잡이 둘로 구간을 골라요" />
        <div className="mt-3 flex items-end justify-between">
          <div>
            <Cap>상품 수</Cap>
            <div className="num-sm">
              <AnimatedNumber value={hit} suffix="개" />
            </div>
          </div>
          <div className="text-right text-[12px] text-tertiary">
            <span className="tabular font-semibold text-heading">{krwShort(price[0])}</span> - <span className="tabular font-semibold text-heading">{krwShort(price[1])}</span>원
          </div>
        </div>
        <div className="mt-2 flex h-[72px] items-end gap-1 px-3" aria-hidden>
          {bins.map((b, i) => (
            <div key={i} className="min-w-0 flex-1 rounded-t-sm transition-[height,background-color] duration-slow" style={{ height: `${(b / top) * 100}%`, background: i >= lo && i < hi ? "var(--accent-default)" : "var(--line-strong)" }} />
          ))}
        </div>
        <RangeSlider label="가격" min={0} max={1_200_000} step={50_000} value={price} onChange={setPrice} format={krw} />
        <div className="mt-auto">
          <div className="mb-1 flex justify-between">
            <Cap>가입 기간</Cap>
            <span className="tabular text-[12px] font-semibold text-heading">
              {months[0]}개월 - {months[1]}개월
            </span>
          </div>
          <RangeSlider label="기간" min={1} max={12} value={months} onChange={setMonths} format={(n) => `${n}개월`} />
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 셀렉트 (medium): 입력 모양과 알약 모양 ---------- */
const ACCOUNTS = [
  { value: "life", label: "생활비 통장", hint: "1,284,500원" },
  { value: "safe", label: "비상금", hint: "3,200,000원" },
  { value: "trip", label: "여행 적금", hint: "540,000원" },
  { value: "rent", label: "월세 통장", hint: "720,000원" },
  { value: "gift", label: "선물 통장", hint: "86,000원" },
  { value: "none", label: "연결 안 함" },
];
export function SelectDemo({ index }: DemoProps) {
  const [acc, setAcc] = useState<string | null>("life");
  const [period, setPeriod] = useState<string | null>("m1");
  const [sort, setSort] = useState<string | null>("new");
  return (
    <Widget size="medium" index={index} label="셀렉트">
      <DemoHead title="셀렉트" hint="목록은 칸 밖으로 펼쳐져요" />
      <div className="mt-auto flex flex-col gap-3">
        <Select label="출금 계좌" options={ACCOUNTS} value={acc} onChange={setAcc} />
        <div className="flex items-center gap-2">
          <Cap>보기</Cap>
          <Select
            variant="pill"
            label="기간"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "w1", label: "1주" },
              { value: "m1", label: "1개월" },
              { value: "m3", label: "3개월" },
              { value: "m6", label: "6개월" },
            ]}
          />
          <Select
            variant="pill"
            label="정렬"
            value={sort}
            onChange={setSort}
            options={[
              { value: "new", label: "최신순" },
              { value: "big", label: "금액순" },
              { value: "name", label: "이름순" },
            ]}
          />
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 콤보박스 (large): 종목을 검색해 고르면 아래에 시세가 살아 움직여요 ---------- */
const STOCKS = [
  { value: "hanul", label: "한울전자", hint: "104220", p: 72_400 },
  { value: "bada", label: "바다물산", hint: "230115", p: 41_850 },
  { value: "haneul", label: "하늘로직스", hint: "057340", p: 128_300 },
  { value: "gaon", label: "가온바이오", hint: "310480", p: 19_700 },
  { value: "sol", label: "솔빛에너지", hint: "187920", p: 55_100 },
  { value: "dure", label: "두레푸드", hint: "094560", p: 33_250 },
  { value: "arum", label: "아름모빌리티", hint: "402610", p: 88_900 },
  { value: "nuri", label: "누리통신", hint: "019870", p: 26_450 },
  { value: "iroom", label: "이룸건설", hint: "066730", p: 14_300 },
  { value: "pure", label: "푸른제약", hint: "275340", p: 61_200 },
];
export function ComboDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<string | null>("hanul");
  const stock = STOCKS.find((s) => s.value === sel) ?? null;
  const [px, setPx] = useState(stock?.p ?? 0);
  const [line, setLine] = useState<number[]>(() => Array.from({ length: 24 }, (_, i) => 50 + Math.sin(i / 2.6) * 14 + (i % 5) * 2));
  const [base, setBase] = useState(stock?.p ?? 0);
  const pick = (v: string | null) => {
    setSel(v);
    const s = STOCKS.find((x) => x.value === v);
    if (s) {
      setPx(s.p);
      setBase(s.p);
      setLine(Array.from({ length: 24 }, (_, i) => 50 + Math.sin((i + s.p / 1000) / 2.6) * 14 + (i % 5) * 2));
    }
  };
  useTicker(
    () => {
      setPx((p) => Math.round(jitter(p, 0.004)));
      setLine((l) => [...l.slice(1), Math.min(90, Math.max(10, l[l.length - 1] + (Math.random() - 0.5) * 14))]);
    },
    1800,
    { ref, paused: !stock },
  );
  const pts = line.map((y, i) => `${(i / (line.length - 1)) * 100},${100 - y}`).join(" ");
  const chg = base ? (px - base) / base + 0.0124 : 0;
  return (
    <Widget size="large" index={index} label="콤보박스">
      <div ref={ref} className="flex h-full flex-col">
        <DemoHead title="콤보박스" hint="입력한 글자가 든 종목만 남아요" />
        <div className="mt-3">
          <Combobox label="종목 검색" placeholder="이름이나 코드로 찾기" options={STOCKS} value={sel} onChange={pick} />
        </div>
        <div className="mt-3 flex min-h-0 flex-1 flex-col rounded-xl bg-raised p-3 ring-1 ring-line ring-inset">
          {stock ? (
            <>
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-full bg-accent-soft text-[14px] font-bold text-accent-text">{stock.label.slice(0, 1)}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-semibold text-heading">{stock.label}</div>
                  <div className="tabular text-[12px] text-tertiary">{stock.hint}</div>
                </div>
                <Delta value={chg} />
              </div>
              <div className="num-md mt-3">
                <AnimatedNumber value={px} format={{ maximumFractionDigits: 0 }} suffix="원" willChange />
              </div>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-auto h-16 w-full" aria-hidden>
                <polyline points={pts} fill="none" stroke="var(--accent-default)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </>
          ) : (
            <div className="grid flex-1 place-items-center text-center text-[12px] text-tertiary">종목을 고르면 실시간 시세가 보여요</div>
          )}
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 멀티 셀렉트 (medium): 칩으로 쌓이고 X 로 빼요 ---------- */
const TOPICS = [
  { value: "save", label: "적금" },
  { value: "fund", label: "펀드" },
  { value: "stock", label: "주식" },
  { value: "pay", label: "간편결제" },
  { value: "loan", label: "대출" },
  { value: "ins", label: "보험" },
  { value: "tax", label: "세금" },
  { value: "fx", label: "환전" },
];
export function MultiDemo({ index }: DemoProps) {
  const [v, setV] = useState(["save", "fx"]);
  return (
    <Widget size="medium" index={index} label="멀티 셀렉트">
      <DemoHead title="멀티 셀렉트" hint="고른 것은 칩으로 쌓여요" />
      <div className="mt-auto flex flex-col gap-2">
        <MultiSelect label="관심 분야" options={TOPICS} value={v} onChange={setV} max={4} placeholder="관심 분야 고르기" />
        <div className="flex justify-between">
          <Cap>최대 4개까지 담아요</Cap>
          <Cap>
            <span className="tabular font-semibold text-heading">{v.length}</span>/4
          </Cap>
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 인증번호 (medium): 남은 시간이 1초마다 줄고 틀리면 흔들려요 ---------- */
const OTP_TOTAL = 180;
export function OtpDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState("");
  const [left, setLeft] = useState(OTP_TOTAL);
  const [bad, setBad] = useState(false);
  const ok = code === "482916";
  useTicker(() => setLeft((s) => Math.max(0, s - 1)), 1000, { ref, paused: ok });
  const change = (v: string) => {
    setBad(v.length === 6 && v !== "482916");
    setCode(v);
  };
  return (
    <Widget size="medium" index={index} label="인증번호">
      <div ref={ref} className="flex h-full flex-col">
        <DemoHead title="인증번호" hint="482916 을 넣어 보세요" />
        <div className="mt-auto flex flex-col gap-3">
          <OtpField value={code} onChange={change} invalid={bad} disabled={left === 0 && !ok} />
          {ok ? (
            <div className="flex min-h-11 items-center gap-2 text-[14px] font-semibold text-trend-up-text" role="status">
              <Checkmark16Filled aria-hidden /> 인증이 끝났어요
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <OtpTimer remaining={left} total={OTP_TOTAL} />
              </div>
              <Button
                variant="weak"
                disabled={left > OTP_TOTAL - 30}
                onClick={() => {
                  setLeft(OTP_TOTAL);
                  setCode("");
                  setBad(false);
                }}
              >
                재전송
              </Button>
            </div>
          )}
          {bad ? (
            <div className="-mt-2 text-[12px] text-status-negative" role="alert">
              번호가 달라요. 다시 확인해 주세요
            </div>
          ) : null}
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 검색창 (large): 최근 검색은 지우고, 인기 검색어는 순위가 바뀌어요 ---------- */
const POOL = [
  { name: "한옥카페 서울숲점", v: -4_800 },
  { name: "지하철 정기권", v: -55_000 },
  { name: "서아에게 송금", v: -30_000 },
  { name: "월세 이체", v: -450_000 },
  { name: "도윤 용돈", v: -20_000 },
  { name: "적금 자동이체", v: -300_000 },
  { name: "보험료 납부", v: -87_400 },
  { name: "급여 입금", v: 3_200_000 },
];
const HOT = ["환전", "적금 금리", "해외 송금", "카드 한도", "자동이체", "연말정산"];
export function SearchDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const p = usePresets();
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState(["월세", "서아", "적금"]);
  const [hot, setHot] = useState(HOT);
  useTicker(
    () =>
      setHot((h) => {
        const i = Math.floor(Math.random() * (h.length - 1));
        const n = [...h];
        [n[i], n[i + 1]] = [n[i + 1], n[i]];
        return n;
      }),
    2600,
    { ref, paused: !!q },
  );
  const found = q.trim() ? POOL.filter((x) => x.name.includes(q.trim())) : [];
  const save = (t: string) => setRecent((r) => [t, ...r.filter((x) => x !== t)].slice(0, 5));
  return (
    <Widget size="large" index={index} label="검색창">
      <div ref={ref} className="flex h-full flex-col">
        <DemoHead title="검색창" hint="지우기 단추와 최근 검색어예요" />
        <div className="mt-3">
          <SearchField label="거래 검색" placeholder="거래 내역 검색" value={q} onChange={setQ} onSubmit={save} />
        </div>
        {q.trim() ? (
          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            <div className="text-[12px] text-tertiary">
              검색 결과 <span className="tabular font-semibold text-heading">{found.length}</span>건
            </div>
            {found.length === 0 ? (
              <div className="grid flex-1 place-items-center text-[12px] text-tertiary">찾는 거래가 없어요</div>
            ) : (
              <ul className="m-0 flex list-none flex-col p-0">
                {found.slice(0, 4).map((x) => (
                  <li key={x.name} className="flex min-h-11 items-center justify-between gap-2 border-b border-line text-[14px] last:border-b-0">
                    <span className="min-w-0 truncate">
                      <Mark text={x.name} q={q.trim()} />
                    </span>
                    <span className={cn("tabular shrink-0 text-[12px] font-semibold", x.v > 0 ? "text-trend-up-text" : "text-heading")}>
                      {x.v > 0 ? "+" : ""}
                      {krw(x.v)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <>
            <div className="mt-3">
              <RecentSearches items={recent} onPick={setQ} onRemove={(t) => setRecent((r) => r.filter((x) => x !== t))} onClear={() => setRecent([])} />
            </div>
            <div className="mt-3 min-h-0">
              <div className="mb-1 text-[12px] font-semibold text-secondary">인기 검색어</div>
              <ul className="m-0 grid list-none grid-cols-2 gap-x-3 p-0">
                {hot.map((t, i) => (
                  <motion.li key={t} {...p.reorder} className="min-w-0">
                    <button type="button" className="hit-44 relative flex h-10 w-full cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left text-[14px] text-heading" onClick={() => setQ(t)}>
                      <span className="tabular w-4 text-[12px] font-bold text-accent-text">{i + 1}</span>
                      <span className="truncate">{t}</span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </Widget>
  );
}

/* ---------- 텍스트 영역 (medium): 한도에 다가가면 경고색, 넘으면 넘은 글자 수 ---------- */
export function TextAreaDemo({ index }: DemoProps) {
  const [v, setV] = useState("전세 보증금 반환 일정을 확인하고 싶어요. 계약 만료는 다음 달이에요.");
  return (
    <Widget size="medium" index={index} label="텍스트 영역">
      <DemoHead title="텍스트 영역" hint="글자 수를 세고 넘으면 알려요" />
      <div className="mt-auto">
        <TextArea label="문의 내용" max={80} rows={2} value={v} onChange={setV} placeholder="궁금한 점을 적어 주세요" />
      </div>
    </Widget>
  );
}

/* ---------- 원형 글자 수 (small) ---------- */
export function TextRingDemo({ index }: DemoProps) {
  const [v, setV] = useState("");
  return (
    <Widget size="small" index={index} label="한 줄 메모">
      <DemoHead title="메모" hint="차오르는 원으로 세요" />
      <div className="mt-auto">
        <TextArea label="한 줄 메모" max={40} rows={2} counter="ring" value={v} onChange={setV} placeholder="오늘의 한 줄" />
      </div>
    </Widget>
  );
}

/* ---------- 달력 (large): 시작일과 종료일을 눌러 범위를 만들어요 ---------- */
export function CalendarDemo({ index }: DemoProps) {
  const today = useMemo(() => new Date(), []);
  const [r, setR] = useState<DateRange>({ from: addDays(today, 2), to: addDays(today, 5) });
  const nights = r.from && r.to ? dayDiff(r.from, r.to) : 0;
  const hint = r.from ? (r.to ? `${fmtShort(r.from)} - ${fmtShort(r.to)} · ${nights}박` : `${fmtShort(r.from)} - 종료일 고르기`) : "시작일을 골라요";
  return (
    <Widget size="large" index={index} label="달력">
      <DemoHead title="달력" hint={hint} extra={<Button variant="weak" onClick={() => setR({ from: null, to: null })}>초기화</Button>} />
      <div className="mt-2">
        <Calendar label="여행 기간" from={r.from} to={r.to} onPick={(d) => setR((cur) => nextRange(cur, d))} />
      </div>
    </Widget>
  );
}

/* ---------- 날짜 고르기 (medium): 입력칸을 누르면 달력이 떠요 ---------- */
export function DatePickerDemo({ index }: DemoProps) {
  const today = useMemo(() => new Date(), []);
  const [d, setD] = useState<Date | null>(addDays(today, 1));
  const quick = [
    { k: "오늘", at: today },
    { k: "내일", at: addDays(today, 1) },
    { k: "다음 주", at: addDays(today, 7) },
  ];
  return (
    <Widget size="medium" index={index} label="날짜 고르기">
      <DemoHead title="날짜 고르기" hint="달력은 칸 밖에 떠요" />
      <div className="mt-auto flex flex-col gap-3">
        <DatePicker label="송금일" value={d} onChange={setD} min={today} />
        <Segment label="빠른 선택" options={quick.map((x) => x.k)} value={quick.find((x) => d && x.at.toDateString() === d.toDateString())?.k ?? ""} onChange={(k) => setD(quick.find((x) => x.k === k)!.at)} />
      </div>
    </Widget>
  );
}

/* ---------- 파일 올리기 (large): 끌어다 놓으면 진행 막대가 차올라요 ---------- */
const SAMPLES = [
  { name: "급여명세서.pdf", size: 320 * 1024 },
  { name: "신분증_앞면.jpg", size: 1_800_000 },
  { name: "거래내역.xlsx", size: 640 * 1024 },
  { name: "큰_영상.mov", size: 24 * 1024 * 1024 },
];
export function FileDropDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const n = useRef(0);
  const up = useFakeUploads(ref, [
    { name: "영수증_1203.pdf", size: 482 * 1024, pct: 100, state: "done" },
    { name: "통장사본.png", size: 2_100_000, pct: 38, state: "uploading" },
    { name: "계약서_스캔.zip", size: 14 * 1024 * 1024, pct: 45, state: "error" },
  ]);
  return (
    <Widget size="large" index={index} label="파일 올리기">
      <div ref={ref} className="flex h-full flex-col">
        <DemoHead title="파일 올리기" hint="끌어 놓거나 눌러서 골라요" extra={<Button variant="weak" onClick={() => up.add([SAMPLES[n.current++ % SAMPLES.length]])}>샘플 추가</Button>} />
        <div className="mt-2">
          <FileDrop onFiles={up.add} hint="10MB 까지 올릴 수 있어요" />
        </div>
        <div className="mt-3 min-h-0 flex-1">
          <UploadList>
            {up.items.slice(0, 3).map((it) => (
              <UploadRow key={it.id} item={it} onRemove={() => up.remove(it.id)} onRetry={() => up.retry(it.id)} />
            ))}
          </UploadList>
        </div>
      </div>
    </Widget>
  );
}

/* ---------- 동그란 업로드 (small): 누르면 둘레가 차오르고 끝나면 체크가 돼요 ---------- */
export function UploadRingDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [run, setRun] = useState(false);
  useTicker(
    () =>
      setPct((v) => {
        const n = Math.min(100, v + 6 + Math.round(Math.random() * 6));
        if (n >= 100) setRun(false);
        return n;
      }),
    260,
    { ref, paused: !run },
  );
  const press = () => {
    if (run || pct >= 100) {
      setRun(false);
      setPct(0);
    } else setRun(true);
  };
  return (
    <Widget size="small" index={index} label="프로필 올리기">
      <div ref={ref} className="flex h-full flex-col">
        <DemoHead title="프로필" hint="눌러서 올려요" />
        <div className="mt-auto flex items-center gap-3">
          <UploadRing initials="서아" pct={pct} label={pct >= 100 ? "프로필 사진 올리기 완료, 눌러서 처음으로" : run ? "올리기 취소" : "프로필 사진 올리기"} onPress={press} />
          <div className="text-[12px] text-tertiary">
            {pct >= 100 ? (
              "올렸어요"
            ) : (
              <>
                <AnimatedNumber value={pct} suffix="%" className="text-[14px] font-semibold text-heading" />
                <div>{run ? "올리는 중" : "대기"}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </Widget>
  );
}
