// rules/rules.ts 에서 llms.txt 와 DESIGN.md 를 만든다. 사용: pnpm rules:build
import { writeFileSync } from "node:fs";
import { llmsTxt } from "../rules/render.ts";
import { toDesignMd } from "../src/tokens/export.ts";
import { DEFAULT_DIALS } from "../src/tokens/engine.ts";

writeFileSync("llms.txt", llmsTxt());
writeFileSync("DESIGN.md", toDesignMd(DEFAULT_DIALS));
console.log("llms.txt, DESIGN.md 를 만들었어요");
