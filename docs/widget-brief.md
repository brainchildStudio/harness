# 위젯 만들기 지침

쇼케이스는 공개 배포된다. 여기 위젯은 전부 우리가 처음부터 쓴 코드이고, 계속 움직이는 살아 있는 위젯이어야 한다.

## 완료 조건 (넘기기 전에 직접 돌린다)

1. `pnpm motion-audit <분야>`: 내 위젯 전부 「통과」. 기준은 실시간 갱신을 포함해 움직임 6가지 중 4가지 이상.
2. `pnpm ds-lint <내 파일들>`: 위반 0.
3. `pnpm widgets:snapshot` → 내 위젯 위반 0. `pnpm test`, `pnpm build` 통과.
4. 겹침 검사: `node scripts/kit-overlap.mjs ~/Downloads/1202/Panora/src` 결과에 내 파일이 없어야 한다(0 구간). 원본 폴더는 이 검사에만 쓰고 **열어 읽지 않는다.**
5. 헤드리스 캡처로 직접 본다: 1440·390 폭, 라이트·다크. 겹침·잘림·빈 칸이 없고, 몇 초 간격 두 장을 찍어 실제로 값이 바뀌는지 확인한다.

## 움직임 (src/motion/README.md 를 먼저 읽는다)

여섯 가지 중 실시간 갱신을 포함해 넷 이상:

| 요소 | 도구 |
|---|---|
| 실시간 갱신 | `useTicker`, `useLiveSeries`, `jitter` (화면 밖·탭 숨김·모션 꺼짐이면 저절로 멈춤) |
| 차례 등장 | `usePresets().reveal`, `enter(i)` |
| 선 그리기 | `usePresets().draw(i)` |
| 누름 반응 | `usePresets().press`·`lift`·`tactile` |
| 상태 전환 | `AnimatePresence` + `presence`, 목록은 `reorder`/`layout` |
| 굴러가는 숫자 | `AnimatedNumber` |

시간과 스프링 값을 직접 적지 않는다. `useMotion()` 이 모션 다이얼(off·calm·lively)을 따른다.
실시간 갱신은 그 분야에서 그럴듯한 것으로: 시세 흔들림, 새 주문 도착, 걸음 수 증가, 남은 시간 감소 같은 것.

## 모양과 문구

- 화면은 `@/ui` 컴포넌트와 토큰만. 시작 전에 `.claude/skills/ds-screen/SKILL.md` 를 연다. 위젯 틀은 `@/motion` 의 `Widget`·`WidgetHeader`.
- 위젯마다 생김새가 달라야 한다. 같은 분야 안에서도 막대만 다섯 개가 되지 않게 그래프·지도·타일·목록·게이지·타임라인을 섞는다.
- 명조(세리프) 글꼴 금지. 회색 카드 위에 글자를 올리지 않는다.
- 숫자는 고정폭, 누르는 것은 44px 이상, 라이트·다크 모두 읽혀야 한다.
- 문구는 `docs/korean-style.md`: 버튼·라벨 명사형, 설명 해요체. 가능하면 `korean-prose` 스킬을 로드한다.
- 데이터는 지어낸 것. 실제 회사·브랜드·인물 이름과 로고를 쓰지 않는다. 사람 이름이 필요하면 흔한 이름 하나(성 없이).
- 외부 키트·구입물 이야기는 코드·주석·커밋 어디에도 쓰지 않는다.

## 등록

- 새 분야는 `src/widgets/<분야>/` 폴더에 위젯 파일과 `catalog.ts` 하나. 형식은 `src/widgets/finance/catalog.ts` 를 따른다(`domain`, `categories`, `entries`).
- `catalog.ts` 는 위젯 컴포넌트를 **자기 폴더 파일에서 바로** import 한다. `src/widgets/index.ts`, `src/catalog/index.ts` 는 고치지 않는다(여러 에이전트가 동시에 일하므로).
- `file` 은 `src/widgets` 아래 경로, 확장자 없이(예: `travel/flight-board`). `description` 은 해요체로, 무엇을 보여 주고 어떻게 움직이는지. `place` 는 넣지 않는다.
- 크기(`small`·`medium`·`large`)를 섞는다.

## 커밋

내 파일만 add. 한국어 커밋 메시지, 끝에 세션이 알려 준 Co-Authored-By 줄. 푸시하지 않는다.
