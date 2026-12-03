// scripts/widget-lint-snapshot.ts 가 만든 파일이에요. 직접 고치지 않아요. 다시 만들기: pnpm widgets:snapshot
export const WIDGET_LINT = {
  "rules": [
    {
      "id": "color/token-only",
      "group": "색",
      "title": "토큰 밖 색 금지",
      "severity": "error",
      "fix": "auto",
      "how": "가장 가까운 토큰으로 바꿔요. 쓰임(글자, 바탕, 선)에 맞는 토큰만 후보로 삼고, 너무 멀면 고치지 않고 알려만 줘요."
    },
    {
      "id": "type/scale",
      "group": "글자",
      "title": "글자 크기는 타입 단계만",
      "severity": "error",
      "fix": "auto",
      "how": "가장 가까운 단계로 바꿔요. 같은 거리면 큰 쪽을 골라요. `var(--text-*)` 로 적은 값은 그대로 둬요."
    },
    {
      "id": "space/scale",
      "group": "간격",
      "title": "간격은 4의 배수 단계만",
      "severity": "warn",
      "fix": "auto",
      "how": "가장 가까운 4의 배수로 반올림해요. 같은 거리면 큰 쪽을 골라요."
    },
    {
      "id": "touch/min-44",
      "group": "터치",
      "title": "누르는 요소는 44px 이상",
      "severity": "error",
      "fix": "suggest",
      "how": "높이를 `min-h-11`(44px)로 올리거나, 보이는 크기를 두고 누르는 영역만 `hit-44` 클래스로 넓혀요. 안쪽 간격을 바꾸는 일이라 자동 수정은 하지 않아요."
    },
    {
      "id": "contrast/aa",
      "group": "색",
      "title": "글자 대비 4.5:1",
      "severity": "error",
      "fix": "suggest",
      "how": "엔진의 `nudgeForContrast` 로 밝기만 밀어 기준을 넘기는 첫 값을 찾아 알려 줘요. 색 선택은 디자인 판단이라 자동 수정은 하지 않아요."
    },
    {
      "id": "number/tabular",
      "group": "숫자",
      "title": "바뀌는 숫자는 고정폭",
      "severity": "warn",
      "fix": "auto",
      "how": "요소에 `tabular` 클래스(`font-variant-numeric: tabular-nums`)를 더해요. 부모가 이미 고정폭이면 통과예요."
    },
    {
      "id": "copy/button-noun",
      "group": "문구",
      "title": "버튼 문구는 명사형",
      "severity": "warn",
      "fix": "auto",
      "how": "사전에 있는 문구를 명사형으로 바꿔요. 사전에 없는 「~하기」는 알려만 주고 고치지 않아요."
    },
    {
      "id": "copy/haeyo",
      "group": "문구",
      "title": "설명 문장은 해요체",
      "severity": "warn",
      "fix": "manual",
      "how": "문장 끝만 바꾸는 일이 아니라 문장을 다시 읽어야 해서 자동 수정은 하지 않아요. 고칠 후보 끝맺음을 알려 줘요."
    },
    {
      "id": "copy/hapsyo",
      "group": "문구",
      "title": "설명 문장은 합쇼체 (합쇼체 앱 전용)",
      "severity": "warn",
      "fix": "manual",
      "how": "문장 끝만 바꾸는 일이 아니라 문장을 다시 읽어야 해서 자동 수정은 하지 않아요. 고칠 후보 끝맺음을 알려 줘요."
    },
    {
      "id": "copy/no-emdash",
      "group": "문구",
      "title": "긴 줄표 금지",
      "severity": "warn",
      "fix": "auto",
      "how": "앞뒤 띄어쓰기를 포함한 긴 줄표를 쉼표와 공백(`, `)으로 바꿔요."
    },
    {
      "id": "a11y/label",
      "group": "접근성",
      "title": "아이콘 버튼과 입력창에는 이름",
      "severity": "error",
      "fix": "suggest",
      "how": "버튼이 하는 일을 명사로 `aria-label` 에 적어요. 이름은 동작을 알아야 정할 수 있어서 자동 수정은 하지 않아요."
    }
  ],
  "widgets": {
    "spending": {
      "path": "src/widgets/finance/spending.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Segment"
      ],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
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
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "fx": {
      "path": "src/widgets/finance/fx-transfer.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Segment"
      ],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "bills": {
      "path": "src/widgets/finance/upcoming-bills.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "balance": {
      "path": "src/widgets/finance/account-balance.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "credit": {
      "path": "src/widgets/finance/credit-score.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "property": {
      "path": "src/widgets/finance/property-value.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Segment"
      ],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "savings": {
      "path": "src/widgets/finance/savings-goal.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "calendar": {
      "path": "src/widgets/finance/spend-calendar.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "cash-flow": {
      "path": "src/widgets/finance/cash-flow.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "fraud-alert": {
      "path": "src/widgets/finance/fraud-alert.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "frequent-send": {
      "path": "src/widgets/finance/frequent-send.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "split-bill": {
      "path": "src/widgets/finance/split-bill.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [
        "Segment"
      ],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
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
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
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
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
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
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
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
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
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
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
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
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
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
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "live-sales": {
      "path": "src/widgets/ecommerce/live-sales.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget"
      ],
      "violations": []
    },
    "funnel": {
      "path": "src/widgets/ecommerce/conversion-funnel.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "low-stock": {
      "path": "src/widgets/ecommerce/low-stock.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "top-products": {
      "path": "src/widgets/ecommerce/top-products.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "flash-sale": {
      "path": "src/widgets/ecommerce/flash-sale.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget"
      ],
      "violations": []
    },
    "order-heatmap": {
      "path": "src/widgets/ecommerce/order-heatmap.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "payments": {
      "path": "src/widgets/ecommerce/payment-approvals.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "ship-cutoff": {
      "path": "src/widgets/ecommerce/ship-cutoff.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "returns": {
      "path": "src/widgets/ecommerce/return-reasons.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "live-orders": {
      "path": "src/widgets/ecommerce/live-orders-map.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    },
    "reviews": {
      "path": "src/widgets/ecommerce/customer-reviews.tsx",
      "score": 100,
      "errors": 0,
      "warnings": 0,
      "ui": [],
      "motion": [
        "AnimatedNumber",
        "Widget",
        "WidgetHeader"
      ],
      "violations": []
    }
  }
} as const;
