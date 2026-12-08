// Figma 변수 연결 (M6). Figma 쪽 실행은 Figma MCP 의 use_figma 로 하고, 이 명령은 그 스크립트를 만들고 결과를 읽어요.
//   pnpm figma push "?preset=blue"           다이얼을 Figma 변수로 넣는 스크립트를 build/figma/push.js 에 써요
//   pnpm figma pull                          Figma 에서 읽는 스크립트를 build/figma/pull.js 에 써요
//   pnpm figma read <받은.json> ["?기준"]     use_figma 가 돌려준 값을 다이얼 주소로 바꾸고 무엇이 달라졌는지 보여 줘요
//   pnpm figma components                    변수에 묶인 공통 컴포넌트를 만드는 스크립트를 build/figma/components.js 에 써요
//   pnpm figma components-extra              컴포넌트 탭의 자주 쓰는 19종을 더하는 스크립트(build/figma/components-extra.js). 버튼 묶음이 먼저 있어야 해요
//   위젯 화면은 scripts/figma-capture-widgets.mjs 로 캡처해요
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { DEFAULT_DIALS, dialsToQuery, parseDials, type Dials } from "../src/tokens/engine.ts";
import { dialsFromFigma, figmaComponentsExtraScript, figmaComponentsScript, figmaPullScript, figmaPushScript, toFigmaSpec } from "../src/tokens/figma.ts";

const [cmd, arg, baseArg] = process.argv.slice(2);
const fromQuery = (q = "") => parseDials(new URLSearchParams(q.replace(/^.*\?/, "")), DEFAULT_DIALS);
mkdirSync("build/figma", { recursive: true });

if (cmd === "push") {
  const d = fromQuery(arg);
  const spec = toFigmaSpec(d);
  writeFileSync("build/figma/push.js", figmaPushScript(spec));
  writeFileSync("build/figma/spec.json", JSON.stringify(spec, null, 2));
  console.log(`build/figma/push.js · 변수 ${spec.collections.reduce((n, c) => n + c.vars.length, 0)}개 · ?${spec.query || "preset=personal"}`);
} else if (cmd === "pull") {
  writeFileSync("build/figma/pull.js", figmaPullScript());
  console.log("build/figma/pull.js");
} else if (cmd === "components") {
  writeFileSync("build/figma/components.js", figmaComponentsScript());
  console.log("build/figma/components.js");
} else if (cmd === "components-extra") {
  writeFileSync("build/figma/components-extra.js", figmaComponentsExtraScript());
  console.log("build/figma/components-extra.js");
} else if (cmd === "read" && arg) {
  const raw = JSON.parse(readFileSync(arg, "utf8"));
  const values = raw.values ?? raw;
  const base = fromQuery(baseArg);
  const back = dialsFromFigma(values, base);
  const changed = (Object.keys(back) as (keyof Dials)[]).filter((k) => back[k] !== base[k]);
  console.log(`?${dialsToQuery(back) || "preset=personal"}`);
  console.log(changed.length ? changed.map((k) => `  ${k}: ${String(base[k])} → ${String(back[k])}`).join("\n") : "  기준과 같음");
} else {
  console.log("사용: pnpm figma push|pull|read|components|components-extra");
  process.exit(1);
}
