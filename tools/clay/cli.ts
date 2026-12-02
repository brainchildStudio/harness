#!/usr/bin/env node
// pnpm clay <tokens | lint | compare | render | encode> ...
//   tokens                         clay-tokens.json 쓰기
//   (결: 모든 명령의 --finishes clay,gloss 로 고른다. 기본은 둘 다. compare 는 --finish 하나)
//   lint [--preset slug] [--write] 정의와 렌더 결과 검사. 결과 JSON 은 --write 로 tools/clay/clay-lint.json 에
//   compare <기준.png> <렌더.png> --icon id --preset slug --finish clay [--note 글]   비교판 + 점수 + 기록
//   render [--presets a,b] [--finishes clay,gloss] [--icons x,y] [--anim default|all|none]        Blender 헤드리스 렌더 + 인코딩
//   encode [--presets a,b] [--finishes clay,gloss]         build/clay 의 프레임을 public/clay 로 인코딩(MCP 로 렌더했을 때)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PRESETS } from "../../src/tokens/engine.ts";
import { CLAY_FINISHES } from "../../src/tokens/clay.ts";
import { THRESHOLD, compareImages, recordIteration } from "./compare.ts";
import { TOKENS_PATH, writeClayTokens } from "./export-tokens.ts";
import { readImage, readPng, writePng } from "./image.ts";
import { lintIcon } from "./lint.ts";
import { ICON_DIR, OUT_DIR, ROOT, encodePreset, loadIcons, renderPreset } from "./render.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const [cmd, ...rest] = process.argv.slice(2);
const opt = (n: string) => {
  const i = rest.indexOf(n);
  return i >= 0 ? rest[i + 1] : undefined;
};
const list = (n: string, all: string[]) => (opt(n) ? opt(n)!.split(",") : all);
const slugs = PRESETS.map((p) => p.slug);
const finishes = list("--finishes", CLAY_FINISHES);

if (cmd === "tokens") {
  writeClayTokens();
  console.log(`clay-tokens.json 을 썼어요 (${slugs.join(", ")})`);
} else if (cmd === "lint") {
  writeClayTokens();
  const tokens = JSON.parse(readFileSync(TOKENS_PATH, "utf8")).presets;
  const results = finishes.flatMap((finish) => list("--preset", slugs).flatMap((preset) =>
    loadIcons().map((icon) => {
      const d = join(OUT_DIR, finish, preset);
      return lintIcon(icon, preset, tokens[preset][finish], { still: join(d, `${icon.id}.png`), webp: join(d, `${icon.id}.${icon.motion}.webp`), webm: join(d, `${icon.id}.${icon.motion}.webm`) });
    }),
  ));
  const bad = results.filter((r) => !r.pass);
  if (rest.includes("--write")) writeFileSync(join(HERE, "clay-lint.json"), JSON.stringify({ total: results.length, pass: results.length - bad.length, errors: results.reduce((s, r) => s + r.errors, 0), warns: results.reduce((s, r) => s + r.warns, 0), results }, null, 1) + "\n");
  if (rest.includes("--json")) console.log(JSON.stringify(results, null, 1));
  else {
    for (const r of results) for (const x of r.violations) console.log(`${r.finish}/${r.preset}/${r.icon}  ${x.severity === "error" ? "error" : "warn "}  ${x.ruleId.padEnd(20)} ${x.message}`);
    console.log(`\n${results.length}개 중 통과 ${results.length - bad.length}개, 오류 ${results.reduce((s, r) => s + r.errors, 0)}건, 경고 ${results.reduce((s, r) => s + r.warns, 0)}건`);
  }
  process.exit(bad.length ? 1 : 0);
} else if (cmd === "compare") {
  const [refPath, renderPath] = rest.filter((a, i) => !a.startsWith("--") && !rest[i - 1]?.startsWith("--"));
  const icon = opt("--icon") ?? "icon";
  const preset = opt("--preset") ?? "personal";
  const finish = opt("--finish") ?? "clay";
  const r = compareImages(readImage(refPath), readPng(renderPath));
  const log = join(HERE, "compare-log.json");
  const e = recordIteration(log, { icon, preset, finish, iou: r.iou, colorDist: r.colorDist, pass: r.pass, note: opt("--note") ?? "" });
  const dir = join(ROOT, "docs/shots/m7/compare");
  mkdirSync(dir, { recursive: true });
  writePng(r.board, join(dir, `${finish}-${preset}-${icon}-${e.iteration}.png`));
  console.log(`${finish}/${preset}/${icon} ${e.iteration}판: 실루엣 IoU ${e.iou} (기준 ${THRESHOLD.iou}), 색 거리 ${e.colorDist} (기준 ${THRESHOLD.colorDist}) -> ${e.pass ? "통과" : "미달, 정의를 고쳐 다시"}`);
} else if (cmd === "render") {
  for (const f of finishes) for (const p of list("--presets", slugs)) console.log(f, p, renderPreset(p, f, list("--icons", []), (opt("--anim") as "default" | "all" | "none") ?? "default"));
} else if (cmd === "encode") {
  for (const f of finishes) for (const p of list("--presets", slugs)) console.log(f, p, encodePreset(p, f));
} else {
  console.log("사용: pnpm clay <tokens | lint | compare | render | encode>  (ICON_DIR " + ICON_DIR + ")");
  process.exit(cmd ? 1 : 0);
}
