// scripts/infra-snapshot.ts 가 만든 파일이에요. 직접 고치지 않아요. 다시 만들기: pnpm infra:snapshot
export const INFRA = {
  "stats": {
    "rules": 11,
    "components": 12,
    "tokens": 148,
    "tools": 7
  },
  "tools": [
    {
      "name": "list_rules",
      "title": "규칙 목록",
      "description": "디자인 규칙 전체를 한 줄씩 돌려줘요. 아이디, 분류, 제목, 요약, 심각도, 고치는 방식이에요.",
      "args": []
    },
    {
      "name": "get_rule",
      "title": "규칙 한 개",
      "description": "규칙 하나의 전문이에요. 이유, 고치는 법, 좋은 예, 나쁜 예, 예외 표시까지 담겨 있어요.",
      "args": [
        {
          "name": "id",
          "type": "string",
          "required": true,
          "doc": "규칙 아이디. 예: color/token-only"
        }
      ]
    },
    {
      "name": "get_tokens",
      "title": "토큰 계산",
      "description": "다이얼 값으로 토큰 엔진을 돌려 CSS 변수를 돌려줘요. 다이얼을 안 주면 기본 토큰이에요. 대비를 맞추려고 엔진이 밀어 준 토큰도 함께 알려요.",
      "args": [
        {
          "name": "dials",
          "type": "object",
          "required": false,
          "doc": "다이얼 값. 안 준 것은 기본값이에요"
        },
        {
          "name": "prefix",
          "type": "string",
          "required": false,
          "doc": "이 접두로 시작하는 변수만. 예: --button-"
        }
      ]
    },
    {
      "name": "list_components",
      "title": "컴포넌트 목록",
      "description": "화면을 만들 때 쓰는 공통 컴포넌트 목록이에요. 소스에서 뽑아서 늘 최신이에요.",
      "args": []
    },
    {
      "name": "get_component",
      "title": "컴포넌트 한 개",
      "description": "컴포넌트의 props, 기본값, 쓰는 토큰, 사용 예예요. 모두 소스에서 뽑아요.",
      "args": [
        {
          "name": "name",
          "type": "string",
          "required": true,
          "doc": "컴포넌트 이름. 예: Button"
        }
      ]
    },
    {
      "name": "lint_code",
      "title": "코드 검사",
      "description": "코드 문자열에 ds-lint 를 돌려 위반 목록과 점수를 돌려줘요. 파일을 쓰지 않아요. 점수는 100 에서 오류 5점, 경고 2점씩 빼요.",
      "args": [
        {
          "name": "code",
          "type": "string",
          "required": true,
          "doc": "검사할 코드"
        },
        {
          "name": "filename",
          "type": "string",
          "required": false,
          "doc": "확장자로 언어를 정해요. 기본 snippet.tsx"
        }
      ]
    },
    {
      "name": "suggest_fix",
      "title": "자동 수정 제안",
      "description": "ds-lint --fix 가 하는 자동 수정을 코드 문자열에 적용하고 diff 로 돌려줘요. 자동으로 못 고치는 위반은 remaining 에 남아요. 파일은 쓰지 않아요.",
      "args": [
        {
          "name": "code",
          "type": "string",
          "required": true,
          "doc": "고칠 코드"
        },
        {
          "name": "filename",
          "type": "string",
          "required": false,
          "doc": "확장자로 언어를 정해요. 기본 snippet.tsx"
        }
      ]
    }
  ],
  "resources": [
    {
      "uri": "ds://llms.txt",
      "name": "llms.txt",
      "description": "AI 가 먼저 읽는 요약. 규칙 한 줄씩과 작업 순서예요.",
      "mimeType": "text/plain"
    },
    {
      "uri": "ds://DESIGN.md",
      "name": "DESIGN.md",
      "description": "토큰 값과 규칙 전문이에요.",
      "mimeType": "text/markdown"
    }
  ],
  "samples": [
    {
      "tool": "lint_code",
      "args": {
        "code": "export const A = () => <button style={{ color: \"#8a8a8a\", padding: \"7px\" }}>확인하기</button>;",
        "filename": "a.tsx"
      },
      "result": "{\n  \"file\": \"a.tsx\",\n  \"score\": 86,\n  \"summary\": {\n    \"violations\": 4,\n    \"errors\": 2,\n    \"warnings\": 2,\n    \"fixable\": 3,\n    \"byRule\": {\n      \"contrast/aa\": 1,\n      \"color/token-only\": 1,\n      \"space/scale\": 1,\n      \"copy/button-noun\": 1\n    }\n  },\n  \"violations\": [\n    {\n      \"line\": 1,\n      \"col\": 24,\n      \"rule\": \"contrast/aa\",\n      \"severity\": \"error\",\n      \"message\": \"글자 #8a8a8a 와 바탕 var(--surface-raised) 의 대비가 3.45:1 이에요 (밝은 모드, 기준 4.5:1)\",\n  ... (36줄 더)"
    },
    {
      "tool": "suggest_fix",
      "args": {
        "code": "export const A = () => <button style={{ color: \"#8a8a8a\", padding: \"7px\" }}>확인하기</button>;",
        "filename": "a.tsx"
      },
      "result": "--- a/a.tsx\n+++ b/a.tsx\n@@ -1,1 +1,1 @@\n-export const A = () => <button style={{ color: \"#8a8a8a\", padding: \"7px\" }}>확인하기</button>;\n+export const A = () => <button style={{ color: \"var(--text-subtle)\", padding: \"8px\" }}>확인</button>;\n"
    },
    {
      "tool": "get_component",
      "args": {
        "name": "Button"
      },
      "result": "{\n  \"name\": \"Button\",\n  \"file\": \"src/ui/Button.tsx\",\n  \"description\": \"터치 높이 44px 이상. 색, 모서리, 높이는 모두 --button-* 토큰에서 온다.\",\n  \"props\": [\n    {\n      \"name\": \"variant\",\n      \"type\": \"\\\"primary\\\" | \\\"secondary\\\" | \\\"weak\\\" | \\\"danger\\\"\",\n      \"required\": false,\n      \"default\": \"\\\"primary\\\"\"\n    },\n    {\n      \"name\": \"size\",\n      \"type\": \"\\\"md\\\" | \\\"lg\\\"\",\n      \"required\": false,\n      \"default\": \"\\\"md\\\"\"\n    },\n    {\n      \"name\": \"block\",\n      \"type\": \"boolean\",\n      \"required\": false\n    },\n    {\n      \"name\": \"icon\",\n      \"type\": \"ReactNode\",\n      \"required\": false\n  ... (30줄 더)"
    },
    {
      "tool": "get_tokens",
      "args": {
        "dials": {
          "preset": "blue",
          "theme": "dark"
        },
        "prefix": "--button-"
      },
      "result": "{\n  \"dials\": {\n    \"hue\": 263,\n    \"primary\": \"#1a5cf0\",\n    \"secondary\": null,\n    \"neutral\": \"cool\",\n    \"paper\": \"tint\",\n    \"pairing\": \"pretendard\",\n    \"radius\": 12,\n    \"scale\": 112,\n    \"density\": \"regular\",\n    \"motion\": \"calm\",\n    \"theme\": \"dark\",\n    \"trend\": \"kr\"\n  },\n  \"count\": 8,\n  \"vars\": {\n    \"--button-bg\": \"var(--accent-default)\",\n    \"--button-fg\": \"var(--accent-on)\",\n    \"--button-radius\": \"var(--radius-2)\",\n    \"--button-height\": \"48px\",\n    \"--button-secondary-border\": \"var(--line-strong)\",\n    \"--button-secondary-fg\": \"var(--text-default)\",\n    \"--button-weak-bg\": \"var(--accent-soft)\",\n  ... (4줄 더)"
    }
  ],
  "comment": {
    "file": "src/demo/pr-demo-screen.tsx",
    "md": "<!-- design-check -->\n## 디자인 검사 실패\n\n**점수 48점** (기준 100점, -52) · 레포 전체 48점 (기준 100점)\n\n| 규칙 | 기준 | 이 PR | 변화 |\n|---|---:|---:|---:|\n| `color/token-only` 토큰 밖 색 금지 | 0 | 3 | +3 |\n| `type/scale` 글자 크기는 타입 단계만 | 0 | 1 | +1 |\n| `space/scale` 간격은 4의 배수 단계만 | 0 | 2 | +2 |\n| `touch/min-44` 누르는 요소는 44px 이상 | 0 | 1 | +1 |\n| `contrast/aa` 글자 대비 4.5:1 | 0 | 2 | +2 |\n| `number/tabular` 바뀌는 숫자는 고정폭 | 0 | 2 | +2 |\n| `copy/button-noun` 버튼 문구는 명사형 | 0 | 1 | +1 |\n| `copy/haeyo` 설명 문장은 해요체 | 0 | 1 | +1 |\n| `a11y/label` 아이콘 버튼과 입력창에는 이름 | 0 | 1 | +1 |\n\n바뀐 파일 1개 중 1개를 검사했어요. 규칙 11개 중 2개는 위반이 없어요.\n\n### 새로 생긴 위반 14건\n\n- `src/demo/pr-demo-screen.tsx:7` `color/token-only` 색 값 #f4f5f7 을 코드에 직접 썼어요 (자동 수정)\n  - var(--surface-sunken) 로 바꿔요 (#f4f4f4, 거리 0.00)\n- `src/demo/pr-demo-screen.tsx:7` `space/scale` 간격 10px 는 4의 배수가 아니에요 (자동 수정)\n  - 12px 로 바꿔요\n- `src/demo/pr-demo-screen.tsx:7` `space/scale` 간격 7px 는 4의 배수가 아니에요 (자동 수정)\n  - 8px 로 바꿔요\n- `src/demo/pr-demo-screen.tsx:8` `contrast/aa` 글자 #1a5cf0 와 바탕 var(--surface-raised) 의 대비가 3.11:1 이에요 (어두운 모드, 기준 4.5:1)\n  - 글자를 #427fff 쯤으로 바꾸거나 토큰(--text-muted 등)을 써요\n- `src/demo/pr-demo-screen.tsx:8` `color/token-only` 색 값 #1a5cf0 을 코드에 직접 썼어요 (자동 수정)\n  - var(--trend-down-text) 로 바꿔요 (#006cd2, 거리 0.06)\n- `src/demo/pr-demo-screen.tsx:8` `type/scale` 글자 크기 13px 는 타입 단계(12, 14, 16, 18, 22, 24, 28, 30, 34, 36)에 없어요 (자동 수정)\n  - 14px(var(--text-sm)) 로 바꿔요\n- `src/demo/pr-demo-screen.tsx:9` `contrast/aa` 글자 #b0b8c1 와 바탕 var(--surface-raised) 의 대비가 2.01:1 이에요 (밝은 모드, 기준 4.5:1)\n  - 글자를 #6e757d 쯤으로 바꾸거나 토큰(--text-muted 등)을 써요\n- `src/demo/pr-demo-screen.tsx:9` `number/tabular` 바뀌는 숫자를 보여 주는 <p> 가 고정폭 숫자(tabular-nums)가 아니에요 (자동 수정)\n  - `tabular` 클래스를 더해요\n- `src/demo/pr-demo-screen.tsx:9` `color/token-only` 색 값 #b0b8c1 을 코드에 직접 썼어요\n  - 가장 가까운 토큰 var(--text-inverse)(#f4f4f4)도 색이 많이 달라요. 토큰에 없는 색이면 토큰부터 만들고, 있으면 쓰임에 맞는 토큰을 골라요.\n- `src/demo/pr-demo-screen.tsx:9` `copy/haeyo` 설명 문장 「입니다」이 해요체가 아니에요\n  - ~해요, ~예요 로 끝내요\n- `src/demo/pr-demo-screen.tsx:11` `number/tabular` 바뀌는 숫자를 보여 주는 <span> 가 고정폭 숫자(tabular-nums)가 아니에요 (자동 수정)\n  - `tabular` 클래스를 더해요\n- `src/demo/pr-demo-screen.tsx:13` `touch/min-44` 누르는 요소 <button> 의 높이가 32px 예요 (44px 미만)\n  - 높이를 `min-h-11` 로 올리거나, 보이는 크기는 두고 `hit-44` 로 누르는 영역만 넓혀요\n- `src/demo/pr-demo-screen.tsx:14` `copy/button-noun` 버튼 문구 「송금하기」가 「~하기」 꼴이에요 (자동 수정)\n  - 「송금」으로 바꿔요\n- `src/demo/pr-demo-screen.tsx:16` `a11y/label` 글자가 없는 버튼 <button> 에 이름(aria-label)이 없어요\n  - 버튼이 하는 일을 명사로 `aria-label` 에 적어요. 예: aria-label=\"링크 복사\"\n\n자동 수정이 되는 것이 8건이에요. `pnpm ds-lint --fix src/demo/pr-demo-screen.tsx` 로 고치고 남은 것은 위 안내대로 고쳐 주세요.\n\n### 시각 회귀\n\n화면 12장이 기준 이미지와 같아요.\n",
    "lint": {
      "files": [
        "src/demo/pr-demo-screen.tsx"
      ],
      "skipped": 0,
      "score": {
        "base": 100,
        "head": 48
      },
      "repoScore": {
        "base": 100,
        "head": 48
      },
      "rules": [
        {
          "id": "color/token-only",
          "title": "토큰 밖 색 금지",
          "base": 0,
          "head": 3,
          "delta": 3
        },
        {
          "id": "type/scale",
          "title": "글자 크기는 타입 단계만",
          "base": 0,
          "head": 1,
          "delta": 1
        },
        {
          "id": "space/scale",
          "title": "간격은 4의 배수 단계만",
          "base": 0,
          "head": 2,
          "delta": 2
        },
        {
          "id": "touch/min-44",
          "title": "누르는 요소는 44px 이상",
          "base": 0,
          "head": 1,
          "delta": 1
        },
        {
          "id": "contrast/aa",
          "title": "글자 대비 4.5:1",
          "base": 0,
          "head": 2,
          "delta": 2
        },
        {
          "id": "number/tabular",
          "title": "바뀌는 숫자는 고정폭",
          "base": 0,
          "head": 2,
          "delta": 2
        },
        {
          "id": "copy/button-noun",
          "title": "버튼 문구는 명사형",
          "base": 0,
          "head": 1,
          "delta": 1
        },
        {
          "id": "copy/haeyo",
          "title": "설명 문장은 해요체",
          "base": 0,
          "head": 1,
          "delta": 1
        },
        {
          "id": "copy/hapsyo",
          "title": "설명 문장은 합쇼체 (합쇼체 앱 전용)",
          "base": 0,
          "head": 0,
          "delta": 0
        },
        {
          "id": "copy/no-emdash",
          "title": "긴 줄표 금지",
          "base": 0,
          "head": 0,
          "delta": 0
        },
        {
          "id": "a11y/label",
          "title": "아이콘 버튼과 입력창에는 이름",
          "base": 0,
          "head": 1,
          "delta": 1
        }
      ],
      "added": [
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 7,
          "rule": "color/token-only",
          "severity": "error",
          "message": "색 값 #f4f5f7 을 코드에 직접 썼어요",
          "how": "var(--surface-sunken) 로 바꿔요 (#f4f4f4, 거리 0.00)",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 7,
          "rule": "space/scale",
          "severity": "warn",
          "message": "간격 10px 는 4의 배수가 아니에요",
          "how": "12px 로 바꿔요",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 7,
          "rule": "space/scale",
          "severity": "warn",
          "message": "간격 7px 는 4의 배수가 아니에요",
          "how": "8px 로 바꿔요",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 8,
          "rule": "contrast/aa",
          "severity": "error",
          "message": "글자 #1a5cf0 와 바탕 var(--surface-raised) 의 대비가 3.11:1 이에요 (어두운 모드, 기준 4.5:1)",
          "how": "글자를 #427fff 쯤으로 바꾸거나 토큰(--text-muted 등)을 써요",
          "fixable": false
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 8,
          "rule": "color/token-only",
          "severity": "error",
          "message": "색 값 #1a5cf0 을 코드에 직접 썼어요",
          "how": "var(--trend-down-text) 로 바꿔요 (#006cd2, 거리 0.06)",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 8,
          "rule": "type/scale",
          "severity": "error",
          "message": "글자 크기 13px 는 타입 단계(12, 14, 16, 18, 22, 24, 28, 30, 34, 36)에 없어요",
          "how": "14px(var(--text-sm)) 로 바꿔요",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 9,
          "rule": "contrast/aa",
          "severity": "error",
          "message": "글자 #b0b8c1 와 바탕 var(--surface-raised) 의 대비가 2.01:1 이에요 (밝은 모드, 기준 4.5:1)",
          "how": "글자를 #6e757d 쯤으로 바꾸거나 토큰(--text-muted 등)을 써요",
          "fixable": false
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 9,
          "rule": "number/tabular",
          "severity": "warn",
          "message": "바뀌는 숫자를 보여 주는 <p> 가 고정폭 숫자(tabular-nums)가 아니에요",
          "how": "`tabular` 클래스를 더해요",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 9,
          "rule": "color/token-only",
          "severity": "error",
          "message": "색 값 #b0b8c1 을 코드에 직접 썼어요",
          "how": "가장 가까운 토큰 var(--text-inverse)(#f4f4f4)도 색이 많이 달라요. 토큰에 없는 색이면 토큰부터 만들고, 있으면 쓰임에 맞는 토큰을 골라요.",
          "fixable": false
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 9,
          "rule": "copy/haeyo",
          "severity": "warn",
          "message": "설명 문장 「입니다」이 해요체가 아니에요",
          "how": "~해요, ~예요 로 끝내요",
          "fixable": false
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 11,
          "rule": "number/tabular",
          "severity": "warn",
          "message": "바뀌는 숫자를 보여 주는 <span> 가 고정폭 숫자(tabular-nums)가 아니에요",
          "how": "`tabular` 클래스를 더해요",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 13,
          "rule": "touch/min-44",
          "severity": "error",
          "message": "누르는 요소 <button> 의 높이가 32px 예요 (44px 미만)",
          "how": "높이를 `min-h-11` 로 올리거나, 보이는 크기는 두고 `hit-44` 로 누르는 영역만 넓혀요",
          "fixable": false
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 14,
          "rule": "copy/button-noun",
          "severity": "warn",
          "message": "버튼 문구 「송금하기」가 「~하기」 꼴이에요",
          "how": "「송금」으로 바꿔요",
          "fixable": true
        },
        {
          "file": "src/demo/pr-demo-screen.tsx",
          "line": 16,
          "rule": "a11y/label",
          "severity": "error",
          "message": "글자가 없는 버튼 <button> 에 이름(aria-label)이 없어요",
          "how": "버튼이 하는 일을 명사로 `aria-label` 에 적어요. 예: aria-label=\"링크 복사\"",
          "fixable": false
        }
      ],
      "resolved": 0,
      "failed": true
    },
    "visualShots": 12
  },
  "trend": [
    {
      "label": "e0035e7",
      "date": "2026-12-02",
      "stage": "시작",
      "files": 4,
      "score": 73,
      "errors": 3,
      "warnings": 6
    },
    {
      "label": "ae20e4a",
      "date": "2026-12-02",
      "stage": "시작",
      "files": 4,
      "score": 73,
      "errors": 3,
      "warnings": 6
    },
    {
      "label": "94feb38",
      "date": "2026-12-02",
      "stage": "시작",
      "files": 4,
      "score": 73,
      "errors": 3,
      "warnings": 6
    },
    {
      "label": "c57c591",
      "date": "2026-12-02",
      "stage": "토큰 엔진",
      "files": 4,
      "score": 73,
      "errors": 3,
      "warnings": 6
    },
    {
      "label": "12db97b",
      "date": "2026-12-02",
      "stage": "시작",
      "files": 1,
      "score": 100,
      "errors": 0,
      "warnings": 0
    },
    {
      "label": "c0a2068",
      "date": "2026-12-02",
      "stage": "토큰 엔진",
      "files": 1,
      "score": 100,
      "errors": 0,
      "warnings": 0
    },
    {
      "label": "5de245c",
      "date": "2026-12-02",
      "stage": "토큰 엔진",
      "files": 31,
      "score": 0,
      "errors": 36,
      "warnings": 2
    },
    {
      "label": "5325aab",
      "date": "2026-12-02",
      "stage": "토큰 엔진",
      "files": 43,
      "score": 0,
      "errors": 37,
      "warnings": 6
    },
    {
      "label": "052a750",
      "date": "2026-12-02",
      "stage": "위젯 늘리기",
      "files": 55,
      "score": 0,
      "errors": 62,
      "warnings": 38
    },
    {
      "label": "6e7b1f9",
      "date": "2026-12-02",
      "stage": "토큰 엔진",
      "files": 67,
      "score": 0,
      "errors": 87,
      "warnings": 55
    },
    {
      "label": "653b251",
      "date": "2026-12-02",
      "stage": "정리",
      "files": 67,
      "score": 0,
      "errors": 87,
      "warnings": 55
    },
    {
      "label": "6ffaa75",
      "date": "2026-12-02",
      "stage": "검사기",
      "files": 67,
      "score": 0,
      "errors": 87,
      "warnings": 55
    },
    {
      "label": "04ca979",
      "date": "2026-12-02",
      "stage": "위젯 늘리기",
      "files": 68,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "7929a7d",
      "date": "2026-12-02",
      "stage": "훅 연결",
      "files": 68,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "17f516a",
      "date": "2026-12-02",
      "stage": "검사기",
      "files": 73,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "1f8542f",
      "date": "2026-12-02",
      "stage": "정리",
      "files": 73,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "23459db",
      "date": "2026-12-02",
      "stage": "시작",
      "files": 73,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "017fc1c",
      "date": "2026-12-02",
      "stage": "실제 앱 적용",
      "files": 74,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "0379a8b",
      "date": "2026-12-02",
      "stage": "MCP 서버",
      "files": 74,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "6ecf2aa",
      "date": "2026-12-02",
      "stage": "PR 검사",
      "files": 74,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "7d6c275",
      "date": "2026-12-02",
      "stage": "팀 인프라",
      "files": 75,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "ae75c0e",
      "date": "2026-12-02",
      "stage": "토큰 엔진",
      "files": 74,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "2fcf02b",
      "date": "2026-12-02",
      "stage": "PR 검사",
      "files": 75,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "a4ca0e7",
      "date": "2026-12-02",
      "stage": "PR 검사",
      "files": 75,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "a978811",
      "date": "2026-12-02",
      "stage": "아이콘",
      "files": 75,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "96103e7",
      "date": "2026-12-02",
      "stage": "아이콘",
      "files": 76,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "fe00e58",
      "date": "2026-12-02",
      "stage": "아이콘",
      "files": 76,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "0e4dff7",
      "date": "2026-12-02",
      "stage": "위젯 늘리기",
      "files": 98,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "af6af28",
      "date": "2026-12-03",
      "stage": "위젯 늘리기",
      "files": 99,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "f99bb7f",
      "date": "2026-12-03",
      "stage": "위젯 늘리기",
      "files": 104,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "de83c9d",
      "date": "2026-12-03",
      "stage": "정리",
      "files": 105,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "719ffac",
      "date": "2026-12-03",
      "stage": "위젯 늘리기",
      "files": 105,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "5da2623",
      "date": "2026-12-03",
      "stage": "위젯 늘리기",
      "files": 103,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "7978abd",
      "date": "2026-12-03",
      "stage": "정리",
      "files": 110,
      "score": 0,
      "errors": 24,
      "warnings": 2
    },
    {
      "label": "4d3092b",
      "date": "2026-12-03",
      "stage": "위젯 늘리기",
      "files": 72,
      "score": 100,
      "errors": 0,
      "warnings": 0
    },
    {
      "label": "38b4da9",
      "date": "2026-12-03",
      "stage": "진열장",
      "files": 72,
      "score": 100,
      "errors": 0,
      "warnings": 0
    },
    {
      "label": "c39963c",
      "date": "2026-12-03",
      "stage": "정리",
      "files": 77,
      "score": 100,
      "errors": 0,
      "warnings": 0
    },
    {
      "label": "36bb0e1",
      "date": "2026-12-03",
      "stage": "위젯 늘리기",
      "files": 78,
      "score": 100,
      "errors": 0,
      "warnings": 0
    },
    {
      "label": "지금",
      "date": "",
      "stage": "현재",
      "files": 78,
      "score": 100,
      "errors": 0,
      "warnings": 0
    }
  ]
} as const;
