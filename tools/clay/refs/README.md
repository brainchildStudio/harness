# 기준 그림 (GPT)

아이콘마다 먼저 GPT 로 클레이 아이콘 그림을 그리고, 그 그림을 보고 Blender 도형 조합(아이콘 정의)으로 다시 만든다.

- 프롬프트: `prompts/<아이콘>.txt`. 공통 톤 + 3D 토큰의 색 역할을 말로 적은 것(개인 프리셋 값).
- 블루 핀테크판: 개인판 그림을 참고로 넣고 `prompts/_recolor-blue.txt` 로 색 역할만 바꾸게 했다.
- 실행: `codex exec -s workspace-write --skip-git-repo-check -C <작업 폴더> - < prompt.txt` (참고 그림이 있으면 `-i ref.png` 를 앞에 둔다).
- 고칠 점은 이전 판을 다시 넣지 않고 기준 그림만 넣고 글로 적는다(이전 판을 넣으면 그대로 따라 그린다).
- 원본(1024px, 흰 바탕)은 올리지 않는다. `node scripts/clay-refs.ts <원본 폴더>` 가 `public/clay/ref/` 에 640px WebP 로 넣는다.
