// MCP 서버를 npm 패키지용 파일 하나(dist/index.js)로 묶는다. 사용: pnpm mcp:pack
// 컴포넌트 목록, ds-lint 설정, llms.txt, DESIGN.md 는 지금 레포에서 읽어 번들에 굳혀요. 그래서 설치한 쪽에는 레포가 없어도 돼요.
// oxc-parser(네이티브)는 스타터와 같은 순수 JS 파서로 바꿔 끼워서, 설치할 의존성이 하나도 없어요.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = join(HERE, "dist/index.js");

const { extractComponents } = await import("../../tools/ds-mcp/components.ts");
const { loadConfig } = await import("../../tools/ds-lint/lint.ts");

const components = extractComponents(ROOT);
if (!components.length) throw new Error("컴포넌트를 하나도 못 뽑았어요. src/ui 를 확인해요");
// root 는 만든 컴퓨터의 경로라 빼요. 비워 두면 설치한 쪽의 현재 폴더를 써요.
const config = { ...loadConfig(ROOT), root: undefined };
const docs = Object.fromEntries(["llms.txt", "DESIGN.md"].map((n) => [n, readFileSync(join(ROOT, n), "utf8")]));

// 레포 전용 표현(pnpm 명령, 레포 경로)을 MCP 도구 이름으로 바꿔요. 원문이 달라져 대상이 사라지면 빌드를 멈춰요.
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error(`MCP 문서 치환 대상이 사라졌어요: ${from.slice(0, 40)}`);
  return text.split(from).join(to);
};
let llms = docs["llms.txt"];
llms = swap(
  llms,
  "- [DESIGN.md](DESIGN.md): 토큰 값과 규칙 전문 (이유, 좋은 예, 나쁜 예 포함)\n- [rules/rules.ts](rules/rules.ts): 규칙 원천. 규칙을 바꾸려면 여기만 고치고 `pnpm rules:build` 를 돌려요.\n- [src/ui/index.ts](src/ui/index.ts): 화면은 `@/ui` 컴포넌트로만 만들어요. 필요한 게 없으면 먼저 컴포넌트를 더해요.\n- [docs/korean-style.md](docs/korean-style.md): 화면 문구 규칙. 버튼은 명사형, 설명은 해요체예요.\n",
  "- `ds://DESIGN.md`: 토큰 값과 규칙 전문 (이유, 좋은 예, 나쁜 예 포함)\n- `list_rules`, `get_rule`: 규칙 목록과 규칙 하나의 전문\n- `list_components`, `get_component`: 컴포넌트의 props, 토큰, 사용 예. 프로젝트에 이미 있는 컴포넌트를 먼저 써요.\n- 화면 문구: 버튼은 명사형, 설명은 해요체예요.\n",
);
llms = swap(llms, "3. `pnpm ds-lint <바꾼 파일>` 을 돌려요. 편집 직후에 훅이 같은 검사를 자동으로 해서 위반을 돌려 줘요.\n", "3. 바꾼 코드를 `lint_code` 로 검사해요.\n");
llms = swap(llms, "자동 수정이 되는 것은 `--fix`,", "자동 수정이 되는 것은 `suggest_fix`,");
llms = swap(llms, "## MCP 로 붙이기\n\n규칙, 컴포넌트, 토큰, 검사를 도구로 바로 불러요. 파일을 풀지 않고 한 줄이면 돼요.\n\n```bash\nclaude mcp add harness -- npx -y @brainchildstudio/harness-mcp\n```\n\n", "");
llms = swap(llms, "- `fixtures/` 는 규칙을 일부러 어긴 시연용 파일이라 훅이 건너뛰어요.\n", "");
let design = docs["DESIGN.md"];
design = swap(design, "아래 규칙은 `rules/rules.ts` 한 곳에서 나와요. 사람은 이 문서로, AI 는 `llms.txt` 와 스킬로, 검사기는 같은 원천으로 읽어요.", "아래 규칙은 MCP 도구 `lint_code` 가 그대로 검사해요. 사람은 이 문서로, AI 는 `ds://llms.txt` 와 도구로 읽어요.");
design = swap(design, "`pnpm ds-lint <파일>` 로 확인하고", "`lint_code` 로 확인하고");
design = swap(design, "(`pnpm ds-lint --fix`)", "(`suggest_fix`)");
for (const [name, text] of [["llms.txt", llms], ["DESIGN.md", design]]) {
  const left = text.match(/pnpm |rules\/rules\.ts|src\/ui|fixtures\//);
  if (left) throw new Error(`MCP 문서 ${name} 에 레포 전용 표현이 남았어요: ${left[0]}`);
}
docs["llms.txt"] = llms;
docs["DESIGN.md"] = design;
const baked = { components, config, docs };

rmSync(join(HERE, "dist"), { recursive: true, force: true });
mkdirSync(join(HERE, "dist"), { recursive: true });
await build({
  entryPoints: [join(HERE, "src/main.ts")],
  outfile: OUT,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  legalComments: "none",
  minifyWhitespace: true,
  minifySyntax: true,
  ignoreAnnotations: true,
  alias: { "oxc-parser": join(ROOT, "scripts/starter/oxc-parser-shim.mjs") },
  plugins: [
    {
      name: "harness-baked",
      setup(b) {
        b.onResolve({ filter: /^harness-baked$/ }, () => ({ path: "harness-baked", namespace: "baked" }));
        b.onLoad({ filter: /.*/, namespace: "baked" }, () => ({ contents: JSON.stringify(baked), loader: "json" }));
      },
    },
  ],
  banner: {
    js: ["#!/usr/bin/env node", 'import { createRequire as __cr } from "node:module";', "const require = __cr(import.meta.url);"].join("\n"),
  },
});
const { chmodSync, statSync } = await import("node:fs");
chmodSync(OUT, 0o755);
console.log(`harness-mcp dist/index.js ${(statSync(OUT).size / 1024).toFixed(0)}KB, 컴포넌트 ${components.length}개`);
