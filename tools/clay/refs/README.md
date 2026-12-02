# 기준 그림 (GPT)

아이콘마다 먼저 GPT 로 3D 아이콘 그림을 그리고, 그 그림을 보고 Blender 도형 조합(아이콘 정의)으로 다시 만든다. 결(finish)이 둘이라 프롬프트도 결별로 나뉜다.

- 프롬프트: `prompts/clay/<아이콘>.txt`(손으로 씀), `prompts/gloss/<아이콘>.txt`(`node scripts/clay-prompts.ts` 가 클레이판의 「Object:」 문장에 글로시 결 문장을 붙여 만듦). 둘 다 3D 토큰의 색 역할을 말로 적었다(개인 프리셋 값).
- 블루 핀테크판: 개인판 그림을 참고로 넣고 `prompts/<결>/_recolor-blue.txt` 로 색 역할만 바꾸게 했다.
- 실행: `codex exec -s workspace-write --skip-git-repo-check -C <작업 폴더> - < prompt.txt` (참고 그림이 있으면 `-i ref.png` 를 앞에 둔다).
- 고칠 점은 이전 판을 다시 넣지 않고 기준 그림만 넣고 글로 적는다(이전 판을 넣으면 그대로 따라 그린다).
- 동전 가운데는 과녁으로 읽히지 않게 ₩ 기호로 한다(두 결 모두).
- 원본(1024px)은 올리지 않는다. 원본 폴더를 `<결>/<프리셋>/<아이콘>.png` 로 두고 `node scripts/clay-refs.ts <원본 폴더>` 를 돌리면 `public/clay/ref/<결>/<프리셋>/` 에 640px WebP 로 들어간다.
- 현재 기준 그림: 클레이 12종 x 프리셋 2, 소프트 글로시 4종(동전, 지갑, 저금통, 방패) x 프리셋 2.
