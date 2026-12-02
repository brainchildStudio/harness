/* ds-allow-file copy/haeyo: 말투 예시와 목업 결과는 합쇼체, 습니다체, 명사형이 일부러 섞인 샘플 데이터라서 */
// 문구 다듬기의 이음새. 지금은 목업 결과만 돌려주고, 나중에 polish() 안만 실제 호출로 바꾸면 돼요.
// 키와 서버는 맨 뒤에 붙이기로 해서 여기에는 네트워크 코드가 없어요.

export type ToneId = "screen" | "button" | "hapsyo" | "store";

export const TONES: { id: ToneId; label: string; rule: string; sample: string }[] = [
  { id: "screen", label: "화면 문구", rule: "앱 화면 안내 문구. 명사형이나 짧은 끝맺음(~함, ~음, 명사로 끝). 해요체와 한다체 금지.", sample: "설정을 변경하시면 알림을 받으실 수 있게 됩니다" },
  { id: "button", label: "버튼·라벨", rule: "버튼이나 탭 라벨. 2~8자 명사형. 문장부호 없이.", sample: "변경 사항을 저장하기" },
  { id: "hapsyo", label: "합쇼체 문장", rule: "앱 안의 설명 문장. 합쇼체(~습니다, ~십시오)로 통일. 차분하고 짧게.", sample: "결제 내역을 통해서 확인이 가능해요" },
  { id: "store", label: "스토어 설명", rule: "앱스토어 설명문. 습니다체 산문. 없는 기능, 과장, 홍보성 수식어 금지.", sample: "이 앱은 하루 지출을 간편하게 기록하는 것을 가능하게 해줍니다" },
];

export const OPTION_LABELS = ["가장 짧은 안", "원문에 가까운 안", "가장 자연스러운 안"] as const;

export type PolishResult = {
  /** OPTION_LABELS 순서의 세 안 */
  options: string[];
  /** 고친 점 한 줄. 명사형 */
  note: string;
};

/** 실제 호출로 바꿀 때 모델에 보낼 지시문. 규칙 문장은 원본 그대로 옮겼어요 */
export function buildPrompt(text: string, tone: ToneId): string {
  const t = TONES.find((x) => x.id === tone)!;
  return `한국어 앱 문구 교정자 역할. 아래 원문을 같은 뜻으로 다듬은 안 세 개를 만든다.
규칙:
- 말투: ${t.rule}
- 원문에 없는 사실, 수치, 기능을 넣지 않는다.
- 번역투(~을 통해, ~에 대한, ~하는 것이 가능)와 과장, 이모지를 없앤다.
- em-dash 금지. 가운뎃점 남발 금지.
- 세 안은 서로 결이 다르게: ${OPTION_LABELS.join(", ")}.
- note 는 무엇을 고쳤는지 15자 안팎 명사형 한 줄.
JSON 만 답한다: {"options":["...","...","..."],"note":"..."}

원문:
${text}`;
}

/** 말투마다 미리 만든 결과. 결과 문장도 고른 말투를 따라요 */
const CANNED: Record<ToneId, PolishResult> = {
  screen: { options: ["설정 변경 후 알림 수신", "설정을 바꾸면 알림을 받을 수 있음", "설정을 바꾸면 알림 수신"], note: "높임 어미를 명사형 끝맺음으로 바꿈" },
  button: { options: ["저장", "변경 사항 저장", "변경 저장"], note: "문장을 2~8자 명사형으로 줄임" },
  hapsyo: { options: ["결제 내역을 확인합니다.", "결제 내역을 통해 확인할 수 있습니다.", "결제 내역에서 확인할 수 있습니다."], note: "해요체를 합쇼체로 맞추고 번역투를 줄임" },
  store: { options: ["하루 지출을 기록하는 앱입니다.", "하루 지출을 기록할 수 있게 해 주는 앱입니다.", "하루 지출을 기록할 수 있습니다."], note: "꾸밈말을 빼고 습니다체로 통일" },
};

const DELAY_MS = 700;

/**
 * 문구를 말투에 맞게 다듬어요. 지금은 입력과 상관없이 말투별 예시 결과를 짧은 대기 뒤에 돌려줘요.
 * 실제 호출로 바꿀 때는 buildPrompt(text, tone) 를 보내고 {options, note} 로 받으면 돼요.
 */
export async function polish(text: string, tone: ToneId): Promise<PolishResult> {
  await new Promise((r) => setTimeout(r, DELAY_MS));
  if (!text.trim()) throw new Error("empty");
  const r = CANNED[tone];
  return { options: [...r.options], note: r.note };
}
