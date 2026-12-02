// scripts/m4-snapshot.ts 가 만든 파일이에요. 직접 고치지 않아요. 다시 만들기: pnpm exec node scripts/m4-snapshot.ts
export const APPS = [
  {
    "id": "fukuoka-now",
    "label": "또쿠오카",
    "stack": "React + Vite + TypeScript",
    "before": 412,
    "after": 0,
    "auto": 308,
    "manual": 25,
    "exception": 79,
    "files": 74,
    "zeroSeconds": 206,
    "build": "pnpm build 통과 (tsc -b && vite build)",
    "tests": "테스트 모음 없음. oxlint 는 원래 있던 경고만",
    "exceptions": "지역 카드와 지뢰찾기 그림 색 70, 지도 라이브러리 옵션 1, 비활성 글자와 브랜드 색 위 글자 7, 일본어 뜻풀이 데이터 1",
    "excluded": "src/design, src/ui (디자인 캔버스용 별도 코드)",
    "rules": [
      {
        "rule": "color/token-only",
        "before": 266,
        "auto": 191,
        "manual": 4,
        "exception": 71
      },
      {
        "rule": "type/scale",
        "before": 40,
        "auto": 40,
        "manual": 0,
        "exception": 0
      },
      {
        "rule": "space/scale",
        "before": 39,
        "auto": 39,
        "manual": 0,
        "exception": 0
      },
      {
        "rule": "number/tabular",
        "before": 38,
        "auto": 38,
        "manual": 0,
        "exception": 0
      },
      {
        "rule": "contrast/aa",
        "before": 19,
        "auto": 0,
        "manual": 12,
        "exception": 7
      },
      {
        "rule": "copy/haeyo",
        "before": 4,
        "auto": 0,
        "manual": 3,
        "exception": 1
      },
      {
        "rule": "a11y/label",
        "before": 3,
        "auto": 0,
        "manual": 3,
        "exception": 0
      },
      {
        "rule": "touch/min-44",
        "before": 3,
        "auto": 0,
        "manual": 3,
        "exception": 0
      }
    ]
  },
  {
    "id": "akasha",
    "label": "아카샤",
    "stack": "바닐라 JS + Capacitor",
    "before": 1752,
    "after": 0,
    "auto": 1626,
    "manual": 3,
    "exception": 123,
    "files": 115,
    "zeroSeconds": 64,
    "build": "npm run build 통과, npm run check 통과 (웹 배포는 하지 않음)",
    "tests": "npm test 704건 통과 (main 과 같은 704건)",
    "exceptions": "공유 카드 캔버스 색 118, 주제 구분색 4, 개발자용 오류 문구 1",
    "excluded": "src/vendor, src/locales/en.js, 테스트 파일, site/",
    "rules": [
      {
        "rule": "color/token-only",
        "before": 1575,
        "auto": 1453,
        "manual": 0,
        "exception": 122
      },
      {
        "rule": "space/scale",
        "before": 119,
        "auto": 119,
        "manual": 0,
        "exception": 0
      },
      {
        "rule": "type/scale",
        "before": 54,
        "auto": 54,
        "manual": 0,
        "exception": 0
      },
      {
        "rule": "touch/min-44",
        "before": 3,
        "auto": 0,
        "manual": 3,
        "exception": 0
      },
      {
        "rule": "copy/hapsyo",
        "before": 1,
        "auto": 0,
        "manual": 0,
        "exception": 1
      }
    ]
  }
] as const;
