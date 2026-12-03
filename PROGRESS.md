# 진행 상황

다른 세션이나 Codex 가 이어받을 때 먼저 읽는 파일이다. 끝난 일은 지우고 지금 상태만 둔다. (마지막 갱신 2026-12-03)
계획 전체는 `PLAN.md`, 이 레포의 약속은 `CLAUDE.md` 에 있다.

## 지금 어디쯤

- 공개 사이트: https://harness.brainchild.studio (Vercel 개인 계정, 프로젝트 `ai-design-harness`). 레포는 비공개로 둔다.
- 위젯 39개: 금융 19, 우리 앱 5, 일상 5, 일 5, 쇼핑 5. 모두 우리가 처음부터 쓴 코드다. 분야마다 `src/widgets/<분야>/catalog.ts` 로 등록한다(`docs/widget-brief.md`).
- 받아 가는 것 셋: 토큰 내보내기, 하네스 스타터 zip(`scripts/build-starter.mjs`), 위젯별 설치 명령(shadcn 레지스트리, `scripts/build-registry.mjs`, `/r/<분야>-<id>.json`). 둘 다 `prebuild` 에서 만들어진다.

## 다음 할 일

1. 시연 영상: 워크트리 `../ai-design-harness-video`, 브랜치 `demo/video`(푸시 안 함), 결과 `out/harness-demo.mp4`. 12-03 장면 3 을 규칙을 읽은 첫 실행 결과로 다시 찍음.
2. 정리: 클레이 워크트리 `../ai-design-harness-clay` 에 커밋 안 한 비교판 png 가 남아 있다. 필요 없으면 지우고 워크트리를 없앤다(브랜치는 master 에 병합됨).
3. M6: Figma 연결.

## 클레이 아이콘

- 12-03 정지 아이콘은 GPT 기준 그림을 투명 배경으로 딴 것(`public/clay/still/`, `scripts/clay-cutouts.ts`), 움직임은 CSS. 기준 그림이 개인 색뿐이라 아이콘 탭은 개인 프리셋 고정.
- Blender 도형 조합 3D(`tools/clay/`)는 실험으로 남김. 결이 기준 그림만 못해 화면에는 쓰지 않는다.

## 규칙

- 12개(`rules/rules.ts`). 12-03 `token/exists`(토큰 CSS 에 없는 `var(--이름)`) 추가. 해요체와 합쇼체는 앱마다 하나만 켜므로 한 앱에 켜지는 것은 11개.
- 정당한 지역 변수는 `ds-lint.config.json` 의 `tokenAllow` 로 예외 처리한다.

## 확인 명령

- `pnpm test`, `pnpm build`
- `pnpm ds-lint src`, `pnpm widgets:snapshot` (위젯별 규칙 검사, 결과를 커밋)
- `pnpm motion-audit` (위젯마다 실시간 갱신을 포함해 움직임 4가지 이상)
- `node scripts/kit-overlap.mjs <참고 원본 src> 12` 가 0 이어야 공개할 수 있다.
- 화면은 헤드리스로만 본다: `node scripts/shots.mjs <저장.png> "<쿼리>" 1440`

## 배포

소스는 올리지 않고 이 맥에서 빌드한 결과만 올린다.

```bash
vercel build --prod && vercel deploy --prebuilt --prod
```

## 하지 말 것

- 외부 키트의 이름은 코드, 문서, 커밋 어디에도 적지 않는다.
- 공개물에 실명 성을 쓰지 않는다. 만든 사람은 Jiyu, 연락처는 brainchild.idea@gmail.com.
