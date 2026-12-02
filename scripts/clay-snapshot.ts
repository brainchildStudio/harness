// 아이콘 탭이 보여 줄 값을 모아 src/icons/data.generated.ts 로 쓴다. 사용: pnpm clay:snapshot
// 아이콘 정의, 3D 토큰, 정의 검사 결과, 렌더된 파일이 있는지, 비교 기록.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ICON_RULES } from "../rules/icon-rules.ts";
import { clayTokenFile } from "../tools/clay/export-tokens.ts";
import { THRESHOLD } from "../tools/clay/compare.ts";
import { lintIcon } from "../tools/clay/lint.ts";
import { loadIcons, OUT_DIR } from "../tools/clay/render.ts";
import { CLAY_MOTIONS } from "../tools/clay/dsl.ts";
import { CLAY_FINISHES } from "../src/tokens/clay.ts";

const tokens = clayTokenFile().presets; // tokens[프리셋][결]
const finishes = CLAY_FINISHES;
const presets = Object.keys(tokens);
const icons = loadIcons();
const logPath = "tools/clay/compare-log.json";
const compare = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : [];

const data = {
  rules: ICON_RULES.map((r) => ({ id: r.id, title: r.title, summary: r.summary })),
  threshold: THRESHOLD,
  tokens,
  compare,
  icons: icons.map((icon) => {
    // 결 -> 프리셋 -> 값
    const rendered: Record<string, Record<string, { still: boolean; motions: string[] }>> = {};
    const lint: Record<string, Record<string, unknown>> = {};
    const ref: Record<string, Record<string, boolean>> = {};
    for (const finish of finishes) {
      rendered[finish] = {};
      lint[finish] = {};
      ref[finish] = {};
      for (const preset of presets) {
        const d = join(OUT_DIR, finish, preset);
        const still = existsSync(join(d, `${icon.id}.png`));
        ref[finish][preset] = existsSync(join(OUT_DIR, "ref", finish, preset, `${icon.id}.webp`));
        rendered[finish][preset] = { still, motions: CLAY_MOTIONS.filter((m) => existsSync(join(d, `${icon.id}.${m}.webp`))) };
        const r = lintIcon(icon, preset, tokens[preset][finish], { still: join(d, `${icon.id}.png`), webp: join(d, `${icon.id}.${icon.motion}.webp`), webm: join(d, `${icon.id}.${icon.motion}.webm`) });
        lint[finish][preset] = { pass: r.pass, errors: r.errors, warns: r.warns, violations: r.violations, metrics: r.metrics, checked: ["icon/palette-role", "icon/shape", "icon/part-count", ...(still ? ["icon/palette-render", "icon/silhouette", "icon/file-size"] : []), ...(rendered[finish][preset].motions.includes(icon.motion) ? ["icon/loop-seam", "icon/frames"] : [])] };
      }
    }
    const roles = [...new Set(icon.parts.map((p) => p.color))];
    return { id: icon.id, name: icon.name, group: icon.group ?? "finance", motion: icon.motion, parts: icon.parts.length, accent: icon.parts.some((p) => p.material === "accent"), roles, shapes: [...new Set(icon.parts.map((p) => p.shape))], code: JSON.stringify(icon, null, 1).replace(/\n\s{2,}(?=[\w\"\-\[\]])/g, " "), ref, rendered, lint };
  }),
};

writeFileSync("src/icons/data.generated.ts", `// scripts/clay-snapshot.ts 가 만든 파일이에요. 직접 고치지 않아요. 다시 만들기: pnpm clay:snapshot\nexport const CLAY = ${JSON.stringify(data, null, 2)} as const;\n`);
const cells = data.icons.flatMap((i) => finishes.flatMap((f) => presets.map((p) => (i.lint[f][p] as { pass: boolean }).pass)));
const renderedCount = data.icons.filter((i) => finishes.some((f) => presets.some((p) => i.rendered[f][p].still))).length;
const refCount = data.icons.reduce((n, i) => n + finishes.reduce((m, f) => m + presets.filter((p) => i.ref[f][p]).length, 0), 0);
console.log(`아이콘 ${icons.length}개 x 프리셋 ${presets.length} x 결 ${finishes.length}: 정의 검사 통과 ${cells.filter(Boolean).length}/${cells.length}건, 기준 그림 ${refCount}장, 렌더된 아이콘 ${renderedCount}개`);
