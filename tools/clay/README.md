# 클레이 아이콘 공장

3D 토큰이 지키는 아이콘 열두 개와 한글 글자 아이콘 네 개를 만든다. 같은 아이콘 정의에 토큰만 바꿔 세 결(클레이, 소프트 글로시, 글래스)과 두 프리셋(개인, 블루 핀테크)이 나온다.

## 구성

| 파일 | 역할 |
|---|---|
| `src/tokens/clay.ts` | 다이얼 -> 3D 토큰. 팔레트(역할 x 톤), 재질, 조명, 카메라, 모서리, 움직임, 포인트 재질 |
| `clay-tokens.json` | 위 토큰을 프리셋 x 결로 내보낸 것. 빌더가 읽는다. `pnpm clay tokens` |
| `icons/*.json` | 아이콘 정의 12개. 도형 몇 개와 색 역할만 적는다. hex 금지 |
| `icons/hangul/*.json` | 한글 글자 아이콘 4개(원, 한, ㄱ, 돈). `glyph` 도형 하나가 전부다 |
| `icons/puffy/*.json` | 부푼 외곽선 샘플 3개(종, 말풍선, 하트). 로더가 읽지 않는다 |
| `dsl.ts` | 정의의 타입. 도형 7가지(`glyph`, `puffy` 포함), 움직임 4가지, `material: "accent"` |
| `blender/clay_build.py` | Blender 빌더. 모델, 조명, 카메라, 정지 PNG, 움직임 프레임 |
| `lint.ts`, `../../rules/icon-rules.ts` | clay-lint. `icon/*` 규칙 8개 |
| `compare.ts` | 기준 그림과 렌더의 비교판(실루엣 IoU, 색 거리), 반복 기록 |
| `encode.ts` | 프레임 -> 애니메이션 WebP, WebM(알파) |
| `refs/` | GPT 기준 그림의 프롬프트(`prompts/<결>/<아이콘>.txt`, 글자는 `prompts/<결>/hangul/`)와 글자 모양 참고 이미지(`glyphs/`) |

## 만드는 순서

1. GPT(Codex)가 기준 그림을 그린다. `refs/README.md`.
2. Claude 가 기준 그림을 보고 도형 조합 정의(`icons/*.json`)로 옮기고 Blender 로 만든다.
3. 기준 그림과 렌더를 비교판으로 맞대 보고, 기준(IoU 0.85 이상, 색 거리 0.08 이하)을 넘을 때까지 정정한다. 판마다 점수가 `compare-log.json` 에 쌓인다.
4. 움직임(통통, 흔들기, 숨쉬기, 팝)은 마지막에 건다.
5. 사람이 고르고 판단한다.

## 결

`pnpm clay tokens` 가 `presets[프리셋][결]` 로 쓴다. 결이 바꾸는 것은 토큰뿐이고 아이콘 정의는 그대로다.

| | clay | gloss | glass |
|---|---|---|---|
| 재질 | 무광, 손자국 요철 | 매끈한 플라스틱, 코팅, 요철 없음 | 반투명 유리. 투과 0.9, 굴절률 1.45, 거칠기 0.06 |
| 조명 | 3점, 바닥 그림자 | 왼쪽 위 소프트 라이트, 그림자 거의 없음(바닥을 치운다) | 위에서 부드럽게, 뒤쪽 테두리 빛을 세게(무지개빛이 맺히게), 그림자 거의 없음 |
| 카메라 | 3/4 시점(높이각 13도) | 정면에 가깝고 살짝 내려봄(8도) | 정면에 가까움(3도) |
| 채도 | 낮춘 클레이 색 | 높임 | 밝고 맑은 유리 틴트(색 역할은 틴트로) |
| 포인트 재질 | 기본 재질과 같음 | 금속, 코팅, 은은한 무지개빛. 동전, 자물쇠, 선물 리본 | 글로시와 같은 금속 포인트 유지. 테두리 무지개빛은 박막 간섭 |

## 한글 글자 아이콘 (glyph)

`icons/hangul/*.json` 의 부품 하나가 `{ "shape": "glyph", "text": "원", "font": "Pretendard", "weight": 900, "round": 0.35, "size": [글자 높이, 압출 두께] }` 다.
글꼴은 고딕만 받고(`dsl.ts` 의 `GLYPH_FONTS`), 굵기 400~900, 둥글기 0~1 이다(clay-lint `icon/shape`).
Blender 빌더는 텍스트 커브를 압출하고 모깎기한 뒤 메쉬로 바꾼다(`make_glyph`). 아직 돌려 보지 않았다.
기준 그림은 `node scripts/clay-glyphs.mjs` 가 Pretendard Black 으로 쓴 흰 바탕 검은 글자 PNG(`refs/glyphs/`)를 GPT 에 `-i` 로 넣어 글자 획을 지킨다.

## 부푼 외곽선 (puffy)

`{ "shape": "puffy", "outline": [[x, z], ...], "size": [부푼 두께, 가장자리에서 꼭대기까지 거리], "pleat": 0.4, "gradient": "soft" }`.
외곽선 꼭짓점을 모서리 깎기 다섯 번으로 둥글게 만들고, 얇은 판을 복셀로 다시 짠 뒤 가장자리 거리로 베개 단면을 만들어 앞뒤로 부풀린다(`make_puffy`).
`pleat`(0~1)는 테두리 이음선 잔주름, `gradient` 는 아래(`tone`)에서 위·오른쪽으로 흐르는 꼭짓점 색 그라데이션의 끝 톤이다. 그라데이션 재질은 결(clay, gloss, glass)을 그대로 따른다.

## 실행

### A. Blender MCP (집 맥, 권장)

`HOME-NEXT.md` 의 준비를 마친 뒤 `execute_blender_code` 로.

```python
exec(open("/Users/jiyu/Works_jiyu/lab/ai-design-harness-clay/tools/clay/blender/clay_build.py").read())
import json
T = json.load(open("/Users/jiyu/Works_jiyu/lab/ai-design-harness-clay/tools/clay/clay-tokens.json"))["presets"]["personal"]["clay"]
icon = json.load(open("/Users/jiyu/Works_jiyu/lab/ai-design-harness-clay/tools/clay/icons/coin.json"))
pivot, height = build_icon(icon, T)
build_stage(T, height)
render_still("/Users/jiyu/Works_jiyu/lab/ai-design-harness-clay/build/clay/clay/personal/coin.png", T["render"]["still"])
```

`look` 로 확인하고 정의나 토큰을 고친다. 움직임은 같은 장면에서:

```python
apply_motion(pivot, "bounce", T["motion"], T["motion"]["frames"])
render_frames("/Users/jiyu/Works_jiyu/lab/ai-design-harness-clay/build/clay/clay/personal/frames/coin/bounce", T["render"]["anim"], T["motion"]["frames"])
```

프레임을 다 렌더했으면 `pnpm clay encode`. 또는 `run(...)` 한 번으로 아이콘 여러 개를 돌린다.

### B. 헤드리스

```bash
pnpm clay render --presets personal --finishes clay --icons coin,wallet
pnpm clay render --anim all            # 움직임 4종 전부
```

`BLENDER` 환경변수로 경로를 바꾼다(기본 `/Applications/Blender.app/Contents/MacOS/Blender`). 창은 뜨지 않고 소리도 나지 않는다.

출력은 `public/clay/<결>/<프리셋>/<아이콘>.png` 와 `<아이콘>.<움직임>.webp|webm`. 중간 프레임은 `build/clay/` 이고 git 에 올리지 않는다.

## 비교, 검사

```bash
pnpm clay compare public/clay/ref/clay/personal/coin.webp build/clay/clay/personal/coin.png --icon coin --preset personal --finish clay
pnpm clay-lint                       # 정의 + 있는 렌더 전부
pnpm clay lint --finishes gloss --json
```

webp 기준 그림은 `pnpm clay compare` 가 ffmpeg 로 읽는다. 비교판은 `docs/shots/m7/compare/` 에 쓴다.

## 쇼케이스 반영

`pnpm clay:snapshot` 이 `src/icons/data.generated.ts` 를 다시 만든다(정의, 검사 결과, 파일 유무, 비교 기록). 렌더가 `public/clay/` 에 생기면 아이콘 탭이 기준 그림 대신 렌더를 보여 주고, 올리면 움직임이 재생된다.

## 알려진 한계

- `clay_build.py` 는 아직 Blender 에서 돌려 보지 않았다. 도형 배치, 노출, 그림자, 포인트 재질의 노드 이름은 집 맥에서 맞춘다. 글래스 재질(`make_glass`)과 글자(`make_glyph`)도 같다.
- clay-lint 의 실루엣 검사는 ㄱ 처럼 볼록도가 낮은 글자에서 미달이 날 수 있다. 렌더가 나오면 임계값을 본다.
- clay-lint 의 렌더 검사(`icon/palette-render`, `icon/silhouette`, `icon/loop-seam`, `icon/frames`, `icon/file-size`)는 합성 이미지로만 시험했다. 임계값은 실제 렌더를 보고 조정한다.
