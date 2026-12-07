import { PAIRING_META, activePreset, sameDials, type Dials } from "@/tokens/engine";

export type Step = { dials: Dials; label: string; at: number };
/** at 는 지금 자리. 그보다 뒤에 있는 칸은 되돌려 둔 것이라 다시하기로 갈 수 있어요 */
export type Trail = { steps: Step[]; at: number };

export const TRAIL_LIMIT = 21;
/** 되돌리기 엔진이 한 단계로 묶는 시간(history.ts 의 GROUP_MS)과 같아요 */
export const MERGE_MS = 500;

const LABELS: Partial<Record<keyof Dials, (d: Dials) => string>> = {
  hue: (d) => `브랜드 색 ${d.hue}°`,
  primary: () => "버튼 색",
  secondary: () => "포인트 색",
  radius: (d) => `모서리 ${d.radius}px`,
  scale: (d) => `숫자 크기 ${d.scale}%`,
  pairing: (d) => `글꼴 ${PAIRING_META[d.pairing].label}`,
  neutral: () => "중성색 온도",
  finish: () => "면의 결",
  paper: () => "바탕",
  density: () => "밀도",
  motion: () => "모션",
  trend: () => "등락색",
  theme: (d) => (d.theme === "dark" ? "어둡게" : "밝게"),
};

/** 두 다이얼의 차이를 한 줄로. 값이 셋 넘게 한꺼번에 바뀌면 프리셋 입히기로 봐요 */
export function describeChange(a: Dials, b: Dials): string {
  const keys = (Object.keys(LABELS) as (keyof Dials)[]).filter((k) => a[k] !== b[k]);
  if (keys.length === 0) return "변경 없음";
  if (keys.length > 3) {
    const p = activePreset(b);
    return p ? `프리셋 ${p.name}` : "여러 값 바꿈";
  }
  return keys.map((k) => LABELS[k]!(b)).join(", ");
}

export const startTrail = (dials: Dials): Trail => ({ steps: [{ dials, label: "처음 상태", at: 0 }], at: 0 });

/**
 * 다이얼이 바뀔 때마다 부르면 엔진의 되돌리기 기록을 거울처럼 따라가요.
 * 이미 기록에 있는 값으로 가면 되돌리기·다시하기(이동), 아니면 새 단계예요.
 * 슬라이더를 끌 때처럼 짧은 간격으로 이어지는 같은 종류의 변경은 한 단계로 묶어요.
 */
export function follow(t: Trail, dials: Dials, now: number): Trail {
  const cur = t.steps[t.at]!;
  if (sameDials(cur.dials, dials)) return t;
  let hit = -1;
  for (let i = 0; i < t.steps.length; i++) {
    if (i !== t.at && sameDials(t.steps[i]!.dials, dials) && (hit < 0 || Math.abs(i - t.at) < Math.abs(hit - t.at))) hit = i;
  }
  if (hit >= 0) return { steps: t.steps, at: hit };
  const label = describeChange(cur.dials, dials);
  const prev = t.steps[t.at - 1];
  if (t.at > 0 && t.at === t.steps.length - 1 && now - cur.at < MERGE_MS && prev) {
    const merged = describeChange(prev.dials, dials);
    const steps = t.steps.slice();
    steps[t.at] = { dials, label: merged, at: now };
    return { steps, at: t.at };
  }
  const steps = [...t.steps.slice(0, t.at + 1), { dials, label, at: now }].slice(-TRAIL_LIMIT);
  return { steps, at: steps.length - 1 };
}
