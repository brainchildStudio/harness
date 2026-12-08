// 브라우저 진입점. 같은 oxc-parser 패키지의 wasm 빌드(package.json 의 browser 조건)를 꽂고 core 를 그대로 내보내요.
// 번들러가 browser 조건으로 풀어야 해요(Vite 기본). Node 에서는 lint.ts 를 써요.
import { parseSync } from "oxc-parser";
import { host } from "./host.ts";

host.parse = parseSync as never;

export * from "./core.ts";
