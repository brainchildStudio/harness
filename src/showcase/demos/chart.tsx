import { useMemo, useRef, useState } from "react";
import { AnimatedNumber, jitter, useLiveSeries, useTicker, Widget } from "@/motion";
import { resample, seeded, useTweenList, type Tone } from "@/ui/chart-kit";
import { CandleChart, DonutChart, FadeBars, Gauge, HalfDonut, LineChart, RadialBars, Segment, ColumnChart, Sparkline, Delta, type Candle, type Ring, type Slice } from "@/ui";
import { Cap, DemoHead } from "./_kit";

type DemoProps = { index?: number };

const man = (n: number) => `${(Math.round(n * 10) / 10).toLocaleString("ko-KR")}만원`;
const dot = (t: Tone) => <span className="h-ch-dot" style={{ background: `var(--series-${t})` }} />;

/* ───── 도넛 (큰 칸) ───── */

const SPEND: Slice[] = [
  { key: "food", label: "식비", value: 428000, tone: 1 },
  { key: "shop", label: "쇼핑", value: 312000, tone: 2 },
  { key: "fun", label: "문화", value: 164000, tone: 3 },
  { key: "move", label: "교통", value: 126000, tone: 4 },
  { key: "etc", label: "기타", value: 92000, tone: 5 },
  { key: "sub", label: "구독", value: 58000, tone: 6 },
];

/** 도넛: 조각이나 범례를 누르면 그 조각이 커지고 가운데 값이 바뀌어요 */
export function DonutTotalDemo({ index }: DemoProps) {
  const [on, setOn] = useState<number | null>(null);
  const total = SPEND.reduce((a, b) => a + b.value, 0);
  const cur = on === null ? null : SPEND[on];
  const value = (cur ? cur.value : total) / 10000;
  const pct = cur ? Math.round((cur.value / total) * 100) : 100;
  return (
    <Widget size="large" index={index} label="지출 도넛">
      <DemoHead title="도넛" hint="조각을 누르면 가운데 값이 바뀌어요" />
      <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2">
        <DonutChart
          data={SPEND}
          active={on}
          onActive={setOn}
          label="이번 달 지출 도넛 차트. 방향키로 조각을 골라요"
          announce={cur ? `${cur.label} ${man(value)}, ${pct}퍼센트` : `전체 ${man(value)}`}
          center={
            <div className="flex flex-col items-center leading-tight">
              <span className="text-[12px] text-tertiary">{cur ? cur.label : "이번 달 지출"}</span>
              <span className="text-[22px] font-semibold text-heading">
                <AnimatedNumber value={value} format={{ maximumFractionDigits: 1 }} suffix="만원" />
              </span>
              <span className="tabular text-[12px] text-secondary">{pct}%</span>
            </div>
          }
        />
        <div className="grid grid-cols-2 gap-x-1">
          {SPEND.map((d, i) => (
            <button key={d.key} type="button" className="h-ch-chip" aria-pressed={on === i} onClick={() => setOn(on === i ? null : i)}>
              {dot(d.tone)}
              <span className="flex-1 truncate text-left">{d.label}</span>
              <span className="tabular">{Math.round((d.value / total) * 100)}%</span>
            </button>
          ))}
        </div>
      </div>
    </Widget>
  );
}

/* ───── 반원 도넛 (중간 칸) ───── */

const SAVE: Slice[] = [
  { key: "bank", label: "적금", value: 90, tone: 1 },
  { key: "invest", label: "투자", value: 50, tone: 2 },
  { key: "safe", label: "비상금", value: 30, tone: 3 },
];
const GOAL = 200;

/** 반원 도넛: 목표 200만원 중 얼마나 모았는지. 가운데 숫자를 누르면 다음 항목으로 넘어가요 */
export function DonutHalfDemo({ index }: DemoProps) {
  const [on, setOn] = useState<number | null>(null);
  const done = SAVE.reduce((a, b) => a + b.value, 0);
  const cur = on === null ? null : SAVE[on];
  const next = () => setOn((v) => (v === null ? 0 : v + 1 >= SAVE.length ? null : v + 1));
  return (
    <Widget size="medium" index={index} label="저축 목표 반원 도넛">
      <DemoHead title="반원 도넛" hint="목표 200만원 중 모은 금액이에요" />
      <div className="mt-2 flex min-h-0 flex-1 gap-3">
        <HalfDonut
          data={SAVE}
          goal={GOAL}
          active={on}
          onActive={setOn}
          label="저축 목표 반원 도넛 차트. 방향키로 항목을 골라요"
          announce={cur ? `${cur.label} ${cur.value}만원` : `목표의 ${Math.round((done / GOAL) * 100)}퍼센트`}
          center={
            <button type="button" aria-label="다음 항목 보기" onClick={next} className="flex min-h-11 min-w-20 cursor-pointer flex-col items-center justify-end leading-tight">
              <span className="text-[22px] font-semibold text-heading">
                {cur ? <AnimatedNumber value={cur.value} suffix="만원" /> : <AnimatedNumber value={Math.round((done / GOAL) * 100)} suffix="%" />}
              </span>
              <span className="text-[12px] text-tertiary">{cur ? cur.label : "달성"}</span>
            </button>
          }
        />
        <ul className="flex w-24 shrink-0 flex-col justify-center gap-1 text-[12px]">
          {SAVE.map((d, i) => (
            <li key={d.key} className={`flex items-center gap-2 rounded-[var(--radius-1)] px-1 ${on === i ? "bg-accent-soft text-accent-text" : "text-secondary"}`}>
              {dot(d.tone)}
              <span className="flex-1">{d.label}</span>
              <span className="tabular">{d.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </Widget>
  );
}

/* ───── 세로 막대 ───── */

const SALES = [320, 410, 380, 520, 610, 580, 700, 660, 720, 810, 760, 890];
const MONTHS = SALES.map((_, i) => String(i + 1));
const SALES_SERIES = SALES.map((v) => [v]);

/** 12개월 막대: 누르거나 끌면 그 달만 진하게 남고 값이 굴러가요 */
export function ColumnMonthDemo({ index }: DemoProps) {
  const [pick, setPick] = useState(11);
  const prev = pick > 0 ? SALES[pick - 1] : SALES[0];
  return (
    <Widget size="large" index={index} label="월별 매출 막대">
      <DemoHead title="세로 막대" hint="누르거나 끌어서 한 달을 골라요" />
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-[22px] font-semibold text-heading">
          <AnimatedNumber value={SALES[pick]} suffix="만원" />
        </span>
        <span className="text-[12px] text-tertiary">{pick + 1}월 매출</span>
        {pick > 0 ? <Delta value={(SALES[pick] - prev) / prev} /> : null}
      </div>
      <div className="mt-2 flex min-h-0 flex-1 flex-col">
        <ColumnChart
          series={SALES_SERIES}
          labels={MONTHS}
          tones={[1]}
          picked={pick}
          onPick={setPick}
          label="월별 매출 막대 차트. 좌우 방향키로 달을 골라요"
          announce={`${pick + 1}월 매출 ${SALES[pick]}만원`}
        />
      </div>
      <Cap>단위 만원, 가로는 월</Cap>
    </Widget>
  );
}

const MOVE = [
  [22, 18, 12],
  [30, 14, 20],
  [18, 26, 8],
  [34, 10, 24],
  [26, 22, 16],
  [14, 30, 22],
  [20, 12, 10],
];
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];

/** 누적 막대와 목표선: 걷기, 달리기, 운동 시간을 쌓고 60분 선을 넘었는지 봐요 */
export function ColumnStackDemo({ index }: DemoProps) {
  const [pick, setPick] = useState<number | null>(3);
  const sum = pick === null ? 0 : MOVE[pick].reduce((a, b) => a + b, 0);
  return (
    <Widget size="medium" index={index} label="주간 활동 누적 막대">
      <DemoHead
        title="누적 막대"
        hint="점선은 하루 목표 60분이에요"
        extra={
          <span className="text-[14px] font-semibold text-heading">
            <AnimatedNumber value={sum} suffix="분" />
          </span>
        }
      />
      <div className="mt-1 flex min-h-0 flex-1 flex-col">
        <ColumnChart
          series={MOVE}
          labels={DAYS}
          tones={[1, 2, 3]}
          picked={pick}
          onPick={setPick}
          target={60}
          targetLabel="목표"
          label="주간 활동 누적 막대 차트. 좌우 방향키로 요일을 골라요"
          announce={pick === null ? "" : `${DAYS[pick]}요일 ${sum}분`}
        />
        <div className="flex gap-3 pt-1">
          {["걷기", "달리기", "운동"].map((t, i) => (
            <span key={t} className="h-ch-key">
              {dot((i + 1) as Tone)}
              {t}
            </span>
          ))}
        </div>
      </div>
    </Widget>
  );
}

/* ───── 선 ───── */

const wave = (n: number, seed: number, base: number, step: number) => {
  const rnd = seeded(seed);
  let v = base;
  return Array.from({ length: n }, () => (v += step * (0.4 + rnd())));
};
const THIS = wave(30, 11, 0, 3.8);
const LAST = wave(30, 29, 0, 3.2);

/** 선 두 개 비교: 이번 달과 지난달 누적 지출. 끌면 십자선과 두 값이 나와요 */
export function LineCompareDemo({ index }: DemoProps) {
  const [pick, setPick] = useState<number | null>(null);
  const i = pick ?? 29;
  const gap = THIS[i] - LAST[i];
  return (
    <Widget size="large" index={index} label="누적 지출 선 비교">
      <DemoHead title="선 비교" hint="끌면 그날의 값을 보여 줘요" />
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="flex flex-col">
          <span className="h-ch-key">{dot(1)}이번 달</span>
          <span className="text-[18px] font-semibold text-heading">
            <AnimatedNumber value={Math.round(THIS[i])} suffix="만원" />
          </span>
        </div>
        <div className="flex flex-col">
          <span className="h-ch-key">{dot(2)}지난달</span>
          <span className="text-[18px] font-semibold text-heading">
            <AnimatedNumber value={Math.round(LAST[i])} suffix="만원" />
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[12px] text-tertiary">{i + 1}일 차이</span>
          <span className="text-[18px] font-semibold text-heading">
            <AnimatedNumber value={Math.round(gap)} format={{ signDisplay: "always" }} suffix="만원" />
          </span>
        </div>
      </div>
      <div className="mt-2 flex min-h-0 flex-1 flex-col">
        <LineChart
          lines={[
            { key: "this", values: THIS, tone: 1 },
            { key: "last", values: LAST, tone: 2, dashed: true },
          ]}
          ticks={[
            { at: 0, text: "1일" },
            { at: 0.5, text: "15일" },
            { at: 1, text: "30일" },
          ]}
          picked={pick}
          onPick={setPick}
          label="누적 지출 선 차트. 좌우 방향키로 날짜를 골라요"
          announce={`${i + 1}일 이번 달 ${Math.round(THIS[i])}만원, 지난달 ${Math.round(LAST[i])}만원`}
        />
      </div>
      <div className="flex gap-3 pt-1">
        <span className="h-ch-key">실선 이번 달</span>
        <span className="h-ch-key">점선 지난달</span>
      </div>
    </Widget>
  );
}

/** 라이브 스파크라인: 몇 초마다 새 점이 들어와요 */
export function SparkLiveDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useMemo(() => {
    const rnd = seeded(5);
    let v = 1240;
    return Array.from({ length: 28 }, () => (v += (rnd() - 0.5) * 90));
  }, []);
  const series = useLiveSeries(first, (s) => [...s.slice(1), jitter(s[s.length - 1] * 0.7 + 1240 * 0.3, 0.05)], 1600, { ref });
  const now = Math.round(series[series.length - 1]);
  return (
    <Widget size="small" index={index} label="초당 요청 스파크라인">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <DemoHead title="스파크라인" hint="초당 요청 수" />
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[22px] font-semibold text-heading">
            <AnimatedNumber value={now} willChange />
          </span>
          <Delta value={(now - first[0]) / first[0]} />
        </div>
        <Sparkline values={series} label="초당 요청 수 스파크라인" />
      </div>
    </Widget>
  );
}

/* ───── 영역 ───── */

const PERIODS = ["1주", "1개월", "3개월"] as const;
type Period = (typeof PERIODS)[number];
const RAW: Record<Period, number[]> = {
  "1주": wave(7, 3, 1180, 9),
  "1개월": wave(30, 8, 1120, 4),
  "3개월": wave(90, 21, 980, 2.4),
};
const TICKS: Record<Period, string[]> = {
  "1주": ["월", "수", "금", "일"],
  "1개월": ["1일", "10일", "20일", "30일"],
  "3개월": ["10월", "11월", "12월", "오늘"],
};

/** 영역: 기간을 바꾸면 곡선이 새 모양으로 이어서 바뀌어요 */
export function AreaPeriodDemo({ index }: DemoProps) {
  const [period, setPeriod] = useState<Period>("1개월");
  const [pick, setPick] = useState<number | null>(null);
  const values = useMemo(() => resample(RAW[period], 36), [period]);
  const i = pick ?? values.length - 1;
  const first = values[0];
  const ticks = TICKS[period].map((text, k, a) => ({ at: k / (a.length - 1), text }));
  return (
    <Widget size="medium" index={index} label="자산 추이 영역">
      <DemoHead title="영역" hint="기간 탭으로 데이터가 바뀌어요" extra={<Segment options={PERIODS} value={period} onChange={(p) => { setPeriod(p); setPick(null); }} label="기간" />} />
      <div className="mt-1 flex items-center gap-2">
        <span className="text-[18px] font-semibold text-heading">
          <AnimatedNumber value={Math.round(values[i])} suffix="만원" />
        </span>
        <Delta value={(values[i] - first) / first} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <AreaTween values={values} ticks={ticks} picked={pick} onPick={setPick} />
      </div>
    </Widget>
  );
}

/** 값 목록 트윈을 거쳐 영역 차트로 */
function AreaTween({ values, ticks, picked, onPick }: { values: number[]; ticks: { at: number; text: string }[]; picked: number | null; onPick: (i: number | null) => void }) {
  const shown = useTweenList(values);
  return (
    <LineChart
      lines={[{ key: "asset", values: shown, tone: 1, area: true }]}
      ticks={ticks}
      picked={picked}
      onPick={onPick}
      domain="fit"
      label="자산 추이 영역 차트. 좌우 방향키로 시점을 골라요"
      announce={picked === null ? "" : `${Math.round(values[picked])}만원`}
    />
  );
}

/* ───── 그라데이션 ───── */

/** 위에서 아래로 옅어지는 막대. 몇 초마다 한 칸씩 밀려 새 막대가 들어와요 */
export function FadeBarsDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const first = useMemo(() => {
    const rnd = seeded(17);
    return Array.from({ length: 24 }, (_, i) => 40 + 50 * Math.sin(i / 3.6) ** 2 + rnd() * 30);
  }, []);
  const series = useLiveSeries(first, (s, n) => [...s.slice(1), 40 + 50 * Math.sin((24 + n) / 3.6) ** 2 + Math.random() * 30], 2400, { ref });
  const i = pick ?? series.length - 1;
  return (
    <Widget size="medium" index={index} label="시간대별 접속 그라데이션 막대">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <DemoHead title="그라데이션 막대" hint="시간대별 접속자 수예요" />
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-[18px] font-semibold text-heading">
            <AnimatedNumber value={Math.round(series[i] * 12)} suffix="명" willChange />
          </span>
          <span className="text-[12px] text-tertiary">{pick === null ? "지금" : `${series.length - 1 - pick}칸 전`}</span>
        </div>
        <FadeBars values={series} tone={2} picked={pick} onPick={setPick} label="시간대별 접속자 그라데이션 막대. 좌우 방향키로 고르세요" announce={`${Math.round(series[i] * 12)}명`} />
      </div>
    </Widget>
  );
}

/* ───── 캔들 ───── */

function makeCandles(n: number): Candle[] {
  const rnd = seeded(41);
  let c = 2440;
  return Array.from({ length: n }, () => {
    const o = c;
    c = o + (rnd() - 0.46) * 34;
    return { o, c, h: Math.max(o, c) + rnd() * 14, l: Math.min(o, c) - rnd() * 14 };
  });
}

/** 캔들: 오름은 빈 봉, 내림은 찬 봉. 가장 오른쪽 봉이 살아 움직이고 끌면 시가·고가·저가·종가가 나와요 */
export function CandleLiveDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const initial = useMemo(() => makeCandles(26), []);
  const candles = useLiveSeries(
    initial,
    (s, n) => {
      const last = s[s.length - 1];
      if (n % 7 === 0) {
        const o = last.c;
        const c = jitter(o, 0.004);
        return [...s.slice(1), { o, c, h: Math.max(o, c), l: Math.min(o, c) }];
      }
      const c = jitter(last.c, 0.003);
      return [...s.slice(0, -1), { ...last, c, h: Math.max(last.h, c), l: Math.min(last.l, c) }];
    },
    1200,
    { ref },
  );
  const i = pick ?? candles.length - 1;
  const k = candles[i];
  const fmt = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  const cells: [string, number][] = [
    ["시가", k.o],
    ["고가", k.h],
    ["저가", k.l],
    ["종가", k.c],
  ];
  return (
    <Widget size="large" index={index} label="캔들 차트">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <DemoHead title="캔들" hint="끌면 그 봉의 값을 보여 줘요" extra={<Delta value={(k.c - k.o) / k.o} />} />
        <div className="mt-3 grid grid-cols-4 gap-2">
          {cells.map(([name, v]) => (
            <div key={name} className="flex flex-col">
              <span className="text-[12px] text-tertiary">{name}</span>
              <span className="text-[14px] font-semibold text-heading">
                <AnimatedNumber value={v} format={fmt} willChange />
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex min-h-0 flex-1 flex-col">
          <CandleChart candles={candles} picked={pick} onPick={setPick} label="캔들 차트. 좌우 방향키로 봉을 골라요" announce={`시가 ${k.o.toFixed(1)}, 고가 ${k.h.toFixed(1)}, 저가 ${k.l.toFixed(1)}, 종가 ${k.c.toFixed(1)}`} />
        </div>
        <div className="flex gap-4 pt-1">
          <span className="h-ch-key">
            <span className="inline-block size-3 rounded-[2px] border-2" style={{ borderColor: "var(--trend-up)", background: "var(--surface-raised)" }} />
            빈 봉 오름
          </span>
          <span className="h-ch-key">
            <span className="inline-block size-3 rounded-[2px]" style={{ background: "var(--trend-down)" }} />
            찬 봉 내림
          </span>
        </div>
      </div>
    </Widget>
  );
}

/* ───── 방사형 ───── */

const RINGS0: Ring[] = [
  { key: "walk", label: "걷기", value: 7200, max: 10000, tone: 1 },
  { key: "move", label: "운동", value: 38, max: 60, tone: 2 },
  { key: "stand", label: "서기", value: 9, max: 12, tone: 3 },
  { key: "sleep", label: "수면", value: 6.2, max: 8, tone: 4 },
];

/** 방사형 막대: 겹친 고리 네 개. 몇 초마다 한 고리가 조금씩 차올라요 */
export function RadialRingsDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [rings, setRings] = useState(RINGS0);
  const [on, setOn] = useState<number | null>(null);
  useTicker(
    () =>
      setRings((rs) => {
        const k = Math.floor(Math.random() * 3);
        return rs.map((r, j) => (j === k ? { ...r, value: Math.min(r.max, r.value + r.max * 0.03) } : r));
      }),
    2600,
    { ref },
  );
  const cur = on === null ? null : rings[on];
  return (
    <Widget size="medium" index={index} label="활동 고리 방사형 막대">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <DemoHead title="방사형 막대" hint="고리를 누르면 그 항목이 남아요" />
        <div className="mt-2 flex min-h-0 flex-1 gap-3">
          <RadialBars rings={rings} active={on} onActive={setOn} label="활동 고리 차트. 방향키로 고리를 골라요" announce={cur ? `${cur.label} ${Math.round((cur.value / cur.max) * 100)}퍼센트` : ""} />
          <ul className="flex flex-1 flex-col justify-center gap-1 text-[12px]">
            {rings.map((r, i) => (
              <li key={r.key} className={`flex items-center gap-2 rounded-[var(--radius-1)] px-1 ${on === i ? "bg-accent-soft text-accent-text" : "text-secondary"}`}>
                {dot(r.tone)}
                <span className="flex-1">{r.label}</span>
                <span className="text-[14px] font-semibold text-heading">
                  <AnimatedNumber value={Math.round((r.value / r.max) * 100)} suffix="%" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Widget>
  );
}

/* ───── 게이지 ───── */

const ZONES = [
  { to: 50, color: "var(--status-positive)" },
  { to: 80, color: "var(--status-warning)" },
  { to: 100, color: "var(--status-negative)" },
];

/** 반원 게이지: 몇 초마다 부하가 바뀌고 바늘이 따라가요. 구간 이름도 글자로 알려요 */
export function GaugeLiveDemo({ index }: DemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(42);
  useTicker(() => setV((x) => Math.round(Math.min(98, Math.max(6, x + (Math.random() - 0.5) * 36)))), 2200, { ref });
  const zone = v < 50 ? "여유" : v < 80 ? "보통" : "높음";
  return (
    <Widget size="small" index={index} label="서버 부하 게이지">
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <DemoHead title="게이지" hint="서버 부하예요" />
        <Gauge value={v} zones={ZONES} label={`서버 부하 ${v}퍼센트, ${zone}`} />
        <div className="flex items-baseline justify-center gap-2 pt-1">
          <span className="text-[22px] font-semibold text-heading">
            <AnimatedNumber value={v} suffix="%" willChange />
          </span>
          <span className="text-[12px] text-secondary">{zone}</span>
        </div>
      </div>
    </Widget>
  );
}
