// scripts/widget-lint-snapshot.ts 가 만든 파일이에요. 직접 고치지 않아요. 다시 만들기: pnpm widgets:snapshot
export const WIDGET_LINT = {
  "rules": [
    {
      "id": "color/token-only",
      "group": "색",
      "groupEn": "Color",
      "title": "토큰 밖 색 금지",
      "titleEn": "No colors outside tokens",
      "severity": "error",
      "fix": "auto",
      "how": "가장 가까운 토큰으로 바꿔요. 쓰임(글자, 바탕, 선)에 맞는 토큰만 후보로 삼고, 너무 멀면 고치지 않고 알려만 줘요.",
      "howEn": "Swaps in the nearest token. Only tokens that fit the role (text, background, line) are candidates, and if none is close enough it reports without changing anything."
    },
    {
      "id": "token/exists",
      "group": "색",
      "groupEn": "Color",
      "title": "없는 토큰 이름 금지",
      "titleEn": "No unknown token names",
      "severity": "error",
      "fix": "suggest",
      "how": "이름이 가장 가까운 토큰을 알려 줘요. 쓰임(글자, 바탕, 선)이 맞는지는 사람이나 AI 가 정해서 자동 수정은 하지 않아요.",
      "howEn": "Suggests the closest token name. Whether it fits the role is for a person or an AI to decide, so there is no auto fix."
    },
    {
      "id": "type/scale",
      "group": "글자",
      "groupEn": "Type",
      "title": "글자 크기는 타입 단계만",
      "titleEn": "Font sizes from the type scale only",
      "severity": "error",
      "fix": "auto",
      "how": "가장 가까운 단계로 바꿔요. 같은 거리면 큰 쪽을 골라요. `var(--text-*)` 로 적은 값은 그대로 둬요.",
      "howEn": "Swaps in the nearest step, rounding up on a tie. Values written as `var(--text-*)` are left alone."
    },
    {
      "id": "space/scale",
      "group": "간격",
      "groupEn": "Spacing",
      "title": "간격은 4의 배수 단계만",
      "titleEn": "Spacing in multiples of 4 only",
      "severity": "warn",
      "fix": "auto",
      "how": "가장 가까운 4의 배수로 반올림해요. 같은 거리면 큰 쪽을 골라요.",
      "howEn": "Rounds to the nearest multiple of 4, up on a tie."
    },
    {
      "id": "touch/min-44",
      "group": "터치",
      "groupEn": "Touch",
      "title": "누르는 요소는 44px 이상",
      "titleEn": "Tap targets at least 44px",
      "severity": "error",
      "fix": "suggest",
      "how": "높이를 `min-h-11`(44px)로 올리거나, 보이는 크기를 두고 누르는 영역만 `hit-44` 클래스로 넓혀요. 안쪽 간격을 바꾸는 일이라 자동 수정은 하지 않아요.",
      "howEn": "Raise the height to `min-h-11` (44px), or keep the visible size and widen only the tap area with the `hit-44` class. It changes inner spacing, so there is no auto fix."
    },
    {
      "id": "contrast/aa",
      "group": "색",
      "groupEn": "Color",
      "title": "글자 대비 4.5:1",
      "titleEn": "Text contrast 4.5:1",
      "severity": "error",
      "fix": "suggest",
      "how": "엔진의 `nudgeForContrast` 로 밝기만 밀어 기준을 넘기는 첫 값을 찾아 알려 줘요. 색 선택은 디자인 판단이라 자동 수정은 하지 않아요.",
      "howEn": "Uses the engine's `nudgeForContrast` to shift only lightness and reports the first value that passes. Choosing a color is a design call, so there is no auto fix."
    },
    {
      "id": "number/tabular",
      "group": "숫자",
      "groupEn": "Numbers",
      "title": "바뀌는 숫자는 고정폭",
      "titleEn": "Changing numbers in tabular figures",
      "severity": "warn",
      "fix": "auto",
      "how": "요소에 `tabular` 클래스(`font-variant-numeric: tabular-nums`)를 더해요. 부모가 이미 고정폭이면 통과예요.",
      "howEn": "Adds the `tabular` class (`font-variant-numeric: tabular-nums`) to the element. Passes if a parent is already tabular."
    },
    {
      "id": "copy/button-noun",
      "group": "문구",
      "groupEn": "Copy",
      "title": "버튼 문구는 명사형",
      "titleEn": "Button labels as nouns",
      "severity": "warn",
      "fix": "auto",
      "how": "사전에 있는 문구를 명사형으로 바꿔요. 사전에 없는 「~하기」는 알려만 주고 고치지 않아요.",
      "howEn": "Rewrites phrases found in the dictionary to the noun form. A \"-hagi\" phrase not in the dictionary is reported but not changed."
    },
    {
      "id": "copy/haeyo",
      "group": "문구",
      "groupEn": "Copy",
      "title": "설명 문장은 해요체",
      "titleEn": "Descriptions in the haeyo style",
      "severity": "warn",
      "fix": "manual",
      "how": "문장 끝만 바꾸는 일이 아니라 문장을 다시 읽어야 해서 자동 수정은 하지 않아요. 고칠 후보 끝맺음을 알려 줘요.",
      "howEn": "This is a sentence rewrite, not an ending swap, so there is no auto fix. It suggests candidate endings."
    },
    {
      "id": "copy/hapsyo",
      "group": "문구",
      "groupEn": "Copy",
      "title": "설명 문장은 합쇼체 (합쇼체 앱 전용)",
      "titleEn": "Descriptions in the hapsyo style (hapsyo apps only)",
      "severity": "warn",
      "fix": "manual",
      "how": "문장 끝만 바꾸는 일이 아니라 문장을 다시 읽어야 해서 자동 수정은 하지 않아요. 고칠 후보 끝맺음을 알려 줘요.",
      "howEn": "This is a sentence rewrite, not an ending swap, so there is no auto fix. It suggests candidate endings."
    },
    {
      "id": "copy/no-emdash",
      "group": "문구",
      "groupEn": "Copy",
      "title": "긴 줄표 금지",
      "titleEn": "No em dashes",
      "severity": "warn",
      "fix": "auto",
      "how": "앞뒤 띄어쓰기를 포함한 긴 줄표를 쉼표와 공백(`, `)으로 바꿔요.",
      "howEn": "Replaces the em dash, with the spaces around it, by a comma and a space (`, `)."
    },
    {
      "id": "a11y/label",
      "group": "접근성",
      "groupEn": "Accessibility",
      "title": "아이콘 버튼과 입력창에는 이름",
      "titleEn": "Icon buttons and inputs need a name",
      "severity": "error",
      "fix": "suggest",
      "how": "버튼이 하는 일을 명사로 `aria-label` 에 적어요. 이름은 동작을 알아야 정할 수 있어서 자동 수정은 하지 않아요.",
      "howEn": "Write what the button does as a noun in `aria-label`. The name depends on what the action is, so there is no auto fix."
    }
  ],
  "widgets": {
    "flight-board": {
      "path": "src/widgets/apps/flight-board.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "jitter",
        "useTicker",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "star-card": {
      "path": "src/widgets/apps/star-card.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "useTicker",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "run-metronome": {
      "path": "src/widgets/apps/run-metronome.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "jitter",
        "useLiveSeries",
        "useTicker",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "neighborhood-prices": {
      "path": "src/widgets/apps/neighborhood-prices.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "jitter",
        "useTicker",
        "usePresets",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "kana-quiz": {
      "path": "src/widgets/apps/kana-quiz.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "useTicker",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "weather": {
      "path": "src/widgets/daily/weather.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Segment"
      ],
      "motion": [
        "AnimatedNumber",
        "jitter",
        "useTicker",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "sleep": {
      "path": "src/widgets/daily/sleep.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "jitter",
        "useLiveSeries",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "steps": {
      "path": "src/widgets/daily/steps.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "useTicker",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "music": {
      "path": "src/widgets/daily/music.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "useTicker",
        "usePresets",
        "useMotion",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "smart-home": {
      "path": "src/widgets/daily/smart-home.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "jitter",
        "useLiveSeries",
        "useTicker",
        "usePresets",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "spending": {
      "path": "src/widgets/finance/spending.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [],
      "violations": []
    },
    "watchlist": {
      "path": "src/widgets/finance/watchlist.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Segment"
      ],
      "motion": [],
      "violations": []
    },
    "fx": {
      "path": "src/widgets/finance/fx-transfer.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [],
      "violations": []
    },
    "bills": {
      "path": "src/widgets/finance/upcoming-bills.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Button"
      ],
      "motion": [],
      "violations": []
    },
    "balance": {
      "path": "src/widgets/finance/account-balance.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [],
      "violations": []
    },
    "credit": {
      "path": "src/widgets/finance/credit-score.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [],
      "violations": []
    },
    "savings": {
      "path": "src/widgets/finance/savings-goal.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Button"
      ],
      "motion": [],
      "violations": []
    },
    "calendar": {
      "path": "src/widgets/finance/spend-calendar.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [],
      "violations": []
    },
    "cash-flow": {
      "path": "src/widgets/finance/cash-flow.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [],
      "violations": []
    },
    "fraud-alert": {
      "path": "src/widgets/finance/fraud-alert.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [],
      "violations": []
    },
    "frequent-send": {
      "path": "src/widgets/finance/frequent-send.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "jitter",
        "useTicker",
        "usePresets",
        "useMotion",
        "WidgetHeader",
        "Widget",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "split-bill": {
      "path": "src/widgets/finance/split-bill.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "card-perks": {
      "path": "src/widgets/finance/card-perks.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "jitter",
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "subscriptions": {
      "path": "src/widgets/finance/subscriptions.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "rebalance": {
      "path": "src/widgets/finance/portfolio-rebalance.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "dividends": {
      "path": "src/widgets/finance/dividend-calendar.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "loan": {
      "path": "src/widgets/finance/loan-repay.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "pension": {
      "path": "src/widgets/finance/pension-growth.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "tax-refund": {
      "path": "src/widgets/finance/tax-refund.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "useTicker",
        "usePresets",
        "WidgetHeader",
        "Widget",
        "useMotion",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "cart": {
      "path": "src/widgets/shop/cart.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "useTicker",
        "AnimatedNumber",
        "usePresets"
      ],
      "violations": []
    },
    "price-watch": {
      "path": "src/widgets/shop/price.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "jitter",
        "useLiveSeries",
        "AnimatedNumber",
        "usePresets"
      ],
      "violations": []
    },
    "delivery-track": {
      "path": "src/widgets/shop/delivery.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "useTicker",
        "AnimatedNumber",
        "usePresets"
      ],
      "violations": []
    },
    "perk-wallet": {
      "path": "src/widgets/shop/perk.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "useTicker",
        "AnimatedNumber",
        "usePresets"
      ],
      "violations": []
    },
    "live-shop": {
      "path": "src/widgets/shop/live.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "jitter",
        "useTicker",
        "AnimatedNumber",
        "usePresets"
      ],
      "violations": []
    },
    "task-board": {
      "path": "src/widgets/work/task-board.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "usePresets",
        "useTicker",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "live-metrics": {
      "path": "src/widgets/work/live-metrics.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Segment"
      ],
      "motion": [
        "WidgetHeader",
        "Widget",
        "usePresets",
        "jitter",
        "useTicker",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "deploy-pipeline": {
      "path": "src/widgets/work/deploy-pipeline.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "useMotion",
        "usePresets",
        "useTicker",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "inquiry-queue": {
      "path": "src/widgets/work/inquiry-queue.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Badge",
        "type BadgeTone"
      ],
      "motion": [
        "WidgetHeader",
        "Widget",
        "useMotion",
        "usePresets",
        "useTicker",
        "AnimatedNumber"
      ],
      "violations": []
    },
    "service-status": {
      "path": "src/widgets/work/service-status.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "WidgetHeader",
        "Widget",
        "useMotion",
        "usePresets",
        "jitter",
        "useTicker",
        "AnimatedNumber"
      ],
      "violations": []
    }
  }
} as const;
