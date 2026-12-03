#!/bin/bash
# 기준 그림 한 장을 Codex(GPT)로 그린다. 사용: scripts/clay-ref-job.sh <원본 폴더> <결> <프리셋> <아이콘> <프롬프트 파일> [참고 이미지...]
# 결과: <원본 폴더>/<결>/<프리셋>/<아이콘>.png. 다 그린 뒤 node scripts/clay-refs.ts <원본 폴더> 로 레포에 넣는다.
# 개인 프리셋: 글자 아이콘은 참고 이미지로 tools/clay/refs/glyphs/<id>.png, 그 밖은 없음.
# 블루 프리셋: 프롬프트는 prompts/<결>/_recolor-blue.txt, 참고 이미지는 개인판 그림.
set -u
OUT=$(cd "$1" && pwd); finish=$2; preset=$3; id=$4; prompt=$(realpath "$5"); shift 5
refs=(); for r in "$@"; do refs+=(-i "$(realpath "$r")"); done
W=$OUT/work/$finish-$preset-$id; rm -rf "$W"; mkdir -p "$W" "$OUT/$finish/$preset"
sed "s/<id>/$id/g" "$prompt" > "$W/prompt.txt"
(cd "$W" && codex exec -s workspace-write --skip-git-repo-check -C "$W" ${refs[@]+"${refs[@]}"} - < prompt.txt > log.txt 2>&1)
if [ -f "$W/$id.png" ]; then cp "$W/$id.png" "$OUT/$finish/$preset/$id.png"; echo "OK $finish/$preset/$id"; else echo "FAIL $finish/$preset/$id (log: $W/log.txt)"; fi
