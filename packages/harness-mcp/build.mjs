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
