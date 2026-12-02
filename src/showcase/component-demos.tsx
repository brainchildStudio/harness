import { ArrowSwap20Regular, Food20Regular, Money20Regular, VehicleCar20Regular } from "@fluentui/react-icons";
import { useState } from "react";
import { Widget } from "@/motion/widget";
import { Amount, Badge, BottomCTA, Button, Card, Delta, ListRow, Tabs, TextField } from "@/ui";
import { krw } from "@/format";

const title = "text-[14px] font-semibold text-heading";
const hint = "text-[12px] text-tertiary";

/** 버튼 세 종류: 강조, 보조, 약한 */
export function ButtonDemo({ index }: { index?: number }) {
  return (
    <Widget size="medium" index={index} label="버튼">
      <div className={title}>버튼</div>
      <div className={hint}>높이는 44px 아래로 내려가지 않아요</div>
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button>송금</Button>
          <Button variant="secondary">취소</Button>
          <Button variant="weak">나중에</Button>
        </div>
        <div className="flex gap-2">
          <Button variant="danger">해지</Button>
          <Button disabled>사용 불가</Button>
        </div>
      </div>
    </Widget>
  );
}

/** 금액: 자릿수가 굴러가는 숫자와 등락률 */
export function AmountDemo({ index }: { index?: number }) {
  const [i, setI] = useState(0);
  const values = [1_284_500, 1_312_900, 1_276_000, 1_398_250];
  const deltas = [0.0231, 0.0221, -0.0064, 0.0956];
  return (
    <Widget size="medium" index={index} label="금액">
      <div className={title}>금액</div>
      <div className={hint}>숫자 크기는 다이얼을 따라 같이 커져요</div>
      <div className="mt-auto flex items-end gap-3">
        <Amount value={values[i]} size="lg" />
        <Delta value={deltas[i]} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-baseline gap-3">
          <Amount value={values[i] / 10} size="sm" />
          <Amount value={values[i] / 100} size="sm" unit="달러" />
        </div>
        <Button variant="weak" onClick={() => setI((n) => (n + 1) % values.length)}>
          금액 바꾸기
        </Button>
      </div>
    </Widget>
  );
}

const TX = [
  { icon: <Food20Regular />, name: "한옥카페 서울숲점", sub: "오늘 14:20 · 체크카드", v: -4800, tone: "down" as const },
  { icon: <Money20Regular />, name: "급여 입금", sub: "어제 09:00 · 생활비 통장", v: 3_200_000, tone: "up" as const },
  { icon: <VehicleCar20Regular />, name: "지하철 · 버스", sub: "12월 1일 · 교통카드", v: -12_500, tone: "down" as const },
  { icon: <ArrowSwap20Regular />, name: "친구에게 송금", sub: "11월 30일 · 계좌이체", v: -50_000, tone: "down" as const },
];

/** 리스트 행: 아이콘, 제목, 보조 줄, 오른쪽 금액 */
export function ListDemo({ index }: { index?: number }) {
  const [on, setOn] = useState(0);
  return (
    <Widget size="large" index={index} label="리스트 행">
      <div className={title}>리스트 행</div>
      <div className={hint}>누르면 선택한 행이 달라져요</div>
      <div className="mt-2 flex flex-1 flex-col justify-around">
        {TX.map((t, i) => (
          <ListRow
            key={t.name}
            lead={t.icon}
            title={t.name}
            sub={t.sub}
            trail={
              <span className="tabular" style={{ fontWeight: 700, color: on === i ? "var(--accent-text)" : undefined }}>
                {t.v > 0 ? "+" : ""}
                {krw(t.v)}
              </span>
            }
            chevron
            onClick={() => setOn(i)}
          />
        ))}
      </div>
    </Widget>
  );
}

/** 입력: 금액을 치면 숫자가 읽기 좋게 바뀌고, 한도를 넘으면 오류가 나요 */
export function FieldDemo({ index }: { index?: number }) {
  const LIMIT = 3_284_500;
  const [raw, setRaw] = useState("1500000");
  const n = Number(raw || 0);
  const over = n > LIMIT;
  return (
    <Widget size="medium" index={index} label="입력창">
      <div className={title}>입력창</div>
      <div className={hint}>금액을 치면 천 단위가 붙고 한도를 넘으면 오류가 나요</div>
      <div className="mt-auto">
        <TextField
          label="보낼 금액"
          inputMode="numeric"
          value={n ? n.toLocaleString("ko-KR") : ""}
          placeholder="0"
          suffix="원"
          invalid={over}
          hint={over ? `한도 ${krw(LIMIT)}을 넘었어요` : `보낼 수 있는 한도는 ${krw(LIMIT)}이에요`}
          onChange={(e) => setRaw(e.target.value.replace(/\D/g, "").slice(0, 10))}
        />
      </div>
    </Widget>
  );
}

/** 탭: 밑줄 탭과 알약 탭 */
export function TabsDemo({ index }: { index?: number }) {
  const [a, setA] = useState("all");
  const [b, setB] = useState("1m");
  return (
    <Widget size="medium" index={index} label="탭">
      <div className={title}>탭</div>
      <div className={hint}>밑줄 탭과 알약 탭이에요</div>
      <div className="mt-2">
        <Tabs
          label="거래 종류"
          value={a}
          onChange={setA}
          items={[
            { value: "all", label: "전체", count: 24 },
            { value: "in", label: "입금", count: 6 },
            { value: "out", label: "출금", count: 18 },
          ]}
        />
      </div>
      <div className="mt-auto">
        <Tabs
          label="기간"
          variant="pill"
          value={b}
          onChange={setB}
          items={[
            { value: "1w", label: "1주" },
            { value: "1m", label: "1개월" },
            { value: "3m", label: "3개월" },
          ]}
        />
      </div>
    </Widget>
  );
}

/** 배지: 상태와 등락을 짧게 알려요 */
export function BadgeDemo({ index }: { index?: number }) {
  return (
    <Widget size="medium" index={index} label="배지">
      <div className={title}>배지</div>
      <div className={hint}>등락은 부호와 화살표를 함께 써서 색에만 기대지 않아요</div>
      <div className="mt-auto flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${hint} w-8`}>상태</span>
          <Badge>신규</Badge>
          <Badge tone="outline">예정</Badge>
          <Badge tone="warning">확인 필요</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${hint} w-8`}>등락</span>
          <Badge tone="up">+2.31%</Badge>
          <Badge tone="down">-1.08%</Badge>
        </div>
      </div>
    </Widget>
  );
}

/** 카드: 선으로 나눈 카드와 브랜드 색을 옅게 깐 카드 */
export function CardDemo({ index }: { index?: number }) {
  return (
    <Widget size="medium" index={index} label="카드">
      <div className={title}>카드</div>
      <div className="mt-2 grid flex-1 grid-cols-2 gap-2">
        <Card outline title="선 카드">
          <span className={hint}>흰 바탕에 선만 둬요. 목록이나 설정처럼 조용한 묶음에 써요.</span>
        </Card>
        <Card soft title="옅은 카드">
          <span className="text-[12px]" style={{ color: "var(--accent-text)" }}>
            브랜드 색을 옅게 깔아요. 눈에 띄어야 하는 안내에 써요.
          </span>
        </Card>
      </div>
    </Widget>
  );
}

/** 하단 CTA: 화면 아래에 붙는 행동 줄 */
export function CtaDemo({ index }: { index?: number }) {
  return (
    <Widget size="large" index={index} label="하단 버튼">
      <div className={title}>하단 CTA</div>
      <div className={hint}>버튼 둘과 짧은 안내를 화면 아래에 붙여요</div>
      <div className="mt-3 flex flex-1 flex-col overflow-hidden rounded-[var(--radius-3)] ring-1 ring-inset ring-line">
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
          <div className="text-[12px] text-tertiary">받는 분</div>
          <div className="text-[16px] font-semibold text-heading">이서아 · 새온은행 1002-***-4821</div>
          </div>
          <div>
          <div className="text-[12px] text-tertiary">보낼 금액</div>
          <Amount value={500_000} size="md" />
          </div>
        </div>
        <BottomCTA note="수수료 0원 · 오늘 안에 도착해요">
          <Button variant="secondary">취소</Button>
          <Button>송금</Button>
        </BottomCTA>
      </div>
    </Widget>
  );
}
