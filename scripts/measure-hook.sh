#!/bin/zsh
# 훅 스크립트에 가짜 입력 JSON 을 파이프로 넣어 실제 출력을 잰다. 결과는 docs/m2/hook-measure.txt 에 남는다.
# 사용: scripts/measure-hook.sh
set -u
cd "$(dirname "$0")/.."
export CLAUDE_PROJECT_DIR="$PWD"
OUT=docs/m2/hook-measure.txt
PROBE=src/_hook_probe.tsx
HOOK=.claude/hooks/ds-lint-feedback.mjs

run() { # 이름, 파일
  local json="{\"tool_name\":\"Write\",\"tool_input\":{\"file_path\":\"$PWD/$2\"},\"cwd\":\"$PWD\"}"
  echo "### $1"
  echo "입력: $json"
  local err; err=$(printf '%s' "$json" | node "$HOOK" 2>&1 >/dev/null); local code=$?
  echo "종료 코드: $code"
  if [[ -z "$err" ]]; then echo "stderr: (비어 있음)"; else echo "stderr:"; echo "$err"; fi
  echo
}

{
  echo "훅 측정 $(date '+%Y-%m-%d %H:%M')"
  echo
  cat > "$PROBE" <<'TSX'
export const Probe = () => (
  <button type="button" className="h-8 text-[13px]" style={{ color: "#999999", padding: "13px" }}>
    확인하기
  </button>
);
TSX
  run "1. 규칙을 어긴 파일 (src)" "$PROBE"
  node tools/ds-lint/cli.ts --fix "$PROBE" >/dev/null 2>&1
  cat > "$PROBE" <<'TSX'
export const Probe = () => (
  <button type="button" className="h-11 text-sm" style={{ color: "var(--text-default)", padding: "12px" }}>
    확인
  </button>
);
TSX
  run "2. 깨끗한 파일 (src)" "$PROBE"
  rm -f "$PROBE"
  run "3. 일부러 어긴 시연 파일 (fixtures, 훅이 건너뜀)" "fixtures/transfer-confirm.before.tsx"
  run "4. 검사 대상이 아닌 파일 (md)" "CLAUDE.md"
} > "$OUT"
cat "$OUT"
