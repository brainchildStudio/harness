# 집 맥에서 이어서 할 일 (Blender)

오늘은 Blender 를 한 번도 열지 않았다. 아래가 남았다. 위에서 아래로.

## 0. 준비

1. 애드온 갱신: `uvx mcp-for-blender install-addon`
2. Blender 를 열고 사이드바(N) 의 MCP 탭에서 서버 시작. 포트는 `localhost:9876`.
3. 이 레포의 워크트리에서 작업한다: `~/Works_jiyu/lab/ai-design-harness-clay` (브랜치 `feat/clay-icons`). main 에 합치지 않는다.
4. 연결 확인: `mcp__blender__get_addon_status`, `mcp__blender__get_scene_info`.

## 1. 첫 아이콘 하나로 길 닦기 (동전, 개인, 클레이)

1. `pnpm clay tokens` 로 `clay-tokens.json` 이 최신인지 확인(테스트가 같은지 본다).
2. `execute_blender_code` 로 `tools/clay/README.md` 의 A 절 코드를 실행한다.
3. `mcp__blender__look` 으로 본다. 처음엔 어긋날 것이다. 먼저 맞출 것:
   - `light.exposure`(토큰, `src/tokens/clay.ts`): 렌더 색이 팔레트와 맞게.
   - 그림자 받는 바닥(shadow catcher)이 투명 배경에서 그림자만 남기는지.
   - 모서리 둥글기(`shape.bevel`), 도형 크기(정의의 `size`).
   - ₩ 기호의 획이 원판 앞으로 알맞게 솟는지(coin.json, y -0.27).
4. 기준 그림과 맞댄다.
   `pnpm clay compare public/clay/ref/clay/personal/coin.webp build/clay/clay/personal/coin.png --icon coin --preset personal --finish clay`
   통과 기준은 IoU 0.85 이상, 색 거리 0.08 이하. 미달이면 비교판(`docs/shots/m7/compare/`)을 보고 정의를 고쳐 다시. 판 수와 점수가 `compare-log.json` 에 남는다.

## 2. 나머지 아이콘

- 클레이, 개인 12종 -> 클레이, 블루 12종(같은 정의, 토큰만 다름).
- 소프트 글로시 두 프리셋. 기준 그림은 4종(동전, 지갑, 저금통, 방패)만 있다. 나머지 8종은 먼저 GPT 로 그린다:
  `node scripts/clay-prompts.ts` 로 프롬프트(`refs/prompts/gloss/`)를 만들고 `refs/README.md` 대로 Codex 에 돌린다.
- 포인트 재질(동전, 자물쇠, 선물)은 글로시에서 금속, 코팅, 무지개빛이 나와야 한다. Blender 5 의 Principled 입력 이름(`Coat Weight`, `Thin Film Thickness` 등)이 맞는지 `get_scene_info` 나 `look` 으로 확인하고, 이름이 다르면 `make_material` 만 고친다.
- 알려진 정정: `lock.json` 은 열쇠 구멍이 흰 원판 하나다(기준 그림 기준으로 맞춰 둠).

## 3. 움직임 (그림이 맞은 뒤)

1. 통통, 흔들기, 숨쉬기, 팝 중 아이콘의 기본 움직임부터(`icons/*.json` 의 `motion`).
2. 프레임을 렌더한 뒤 `pnpm clay encode`. 24~30fps, 1~2초, 소리 없음, 루프 이음 확인.
3. 크기: 정지 PNG 250KB, 움직이는 WebP 180KB, WebM 120KB 이하(clay-lint 가 본다).

## 4. 검사, 시간 재기, 반영

1. `pnpm clay-lint` (렌더 검사 5개가 처음 실제 이미지에 돈다. 임계값이 안 맞으면 `tools/clay/lint.ts` 의 상수를 실측으로 조정).
2. 아이콘당 렌더 시간: 빌더가 `build/clay/<결>/<프리셋>/timing.json` 에 정지, 움직임 초를 쓴다. 평균을 보고서에 적는다.
3. `pnpm clay:snapshot` -> `pnpm build` -> 아이콘 탭에 렌더가 보이는지 확인(`node scripts/shots.mjs docs/shots/m7/... "?tab=icons" 1440 --full`).
4. 위젯(여행 적금, 납부 예정)에 만든 아이콘을 실제로 쓴다. 이 단계는 사용자가 샘플을 확인한 뒤.
5. 커밋은 내 파일만 add. `build/` 는 gitignore. 푸시는 `feat/clay-icons`.

## 기억할 것

- Blender 는 `-b`(헤드리스)나 MCP 로. 소리 나는 확인은 하지 않는다.
- 외부 키트나 참고물의 모양을 베끼지 않는다. 기준 그림은 GPT 가 우리 토큰으로 그린 것이다.
