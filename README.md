# AI 디자인 하네스

디자인 규칙을 사람이 아니라 시스템이 지키게 하고, AI 도 그 규칙 안에서 화면을 만들게 하는 작업대입니다.
토큰 다이얼을 돌리면 위젯과 컴포넌트가 함께 바뀌고, 코드가 규칙을 어기면 검사기가 이유와 고치는 방법을 알려 줍니다.

- 살아 있는 토큰: 브랜드 색, 중성색 온도, 글꼴 쌍, 라운드, 밀도, 모션, 라이트·다크를 다이얼로 조절합니다. 대비는 자동으로 보정됩니다.
- 쇼케이스: 위젯 39개와 컴포넌트 데모 75개를 분야별로 보여 줍니다.
- 규칙 검사기(`tools/ds-lint`): 토큰만 쓰기, 대비, 터치 영역, 타입·간격 단계, 문구 규칙을 검사하고 자동 수정을 제안합니다. 브라우저에서도 같은 코어가 돕니다.
- AI 연결(`tools/ds-mcp`): AI 가 같은 규칙을 읽고 화면을 만들도록 규칙 묶음과 MCP 서버를 제공합니다.
- 내보내기: `tokens.css`, `tokens.json`(DTCG), `DESIGN.md`, 스타터 zip, 위젯별 설치 명령(shadcn 레지스트리).
- 클레이 아이콘(`tools/clay`): 정의 JSON 에서 Blender 로 클레이 결 아이콘을 만듭니다.

## 실행

```bash
pnpm install
pnpm dev      # 개발 서버
pnpm test     # 테스트
pnpm build    # 타입 검사와 빌드
```

규칙 검사는 `pnpm ds-lint <파일 또는 폴더>` 로 돌립니다.

## MCP 한 줄 설치

어느 프로젝트에서든 한 줄이면 AI 가 하네스의 규칙, 컴포넌트, 토큰을 읽고 코드를 검사할 수 있습니다. Node 20 이상이 필요합니다.

```bash
claude mcp add harness -- npx -y @brainchildstudio/harness-mcp
```

Codex 는 `codex mcp add harness -- npx -y @brainchildstudio/harness-mcp` 로 붙입니다. 패키지 소스는 `packages/harness-mcp` 이고, `pnpm mcp:pack` 으로 만듭니다.

## 문서

- `PLAN.md`: 계획
- `PROGRESS.md`: 지금 상태와 확인 명령
- `docs/widget-brief.md`: 위젯 만들기 지침
