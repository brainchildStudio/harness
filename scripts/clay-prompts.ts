// 결(finish)별 GPT 기준 그림 프롬프트 중 소프트 글로시판을 클레이판의 「Object:」 문장에서 만든다. 사용: node scripts/clay-prompts.ts
// 클레이판은 tools/clay/refs/prompts/clay/*.txt 를 손으로 쓰고, 글로시판은 같은 물체 설명에 결 문장만 바꿔 tools/clay/refs/prompts/gloss/ 에 쓴다.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PRESETS, presetDials } from "../src/tokens/engine.ts";
import { buildClayTokens } from "../src/tokens/clay.ts";

const dir = "tools/clay/refs/prompts";
mkdirSync(join(dir, "gloss"), { recursive: true });
const [personal, blue] = PRESETS.map((p) => buildClayTokens(presetDials(p), p.slug, "gloss").palette);

const head = (id: string) =>
  `Create ONE image: a soft glossy 3D icon, a single object, smooth soft plastic material with a subtle clear-coat shine and soft smooth gradients across the surface, rounded chunky forms, minimal decoration, centered, front view seen from slightly above (about 8 degrees from above, almost straight on), soft key light from the upper left, very gentle fill, almost no cast shadow on the ground (at most a very faint soft one), high color saturation. Palette by role (use only these hues, gradients stay within the same hue): primary = vivid green ${personal.primary.base} (shade ${personal.primary.deep}, highlight ${personal.primary.soft}), secondary = pink ${personal.secondary.base} (shade ${personal.secondary.deep}, highlight ${personal.secondary.soft}), neutral = light grey ${personal.neutral.base}, white = ${personal.white.base}. Background: transparent PNG if you can, otherwise pure flat white #ffffff. Square 1024x1024, the object fills about 78 percent of the height. No texture, no fingerprints, no text or letters except where the object description names a currency sign, no logo, no extra props, no sparkles, no hands, no characters, no faces. Save the PNG into the current directory as ${id}.png.\n\n`;

// 가치 있는 물건은 포인트 재질(accentMaterial)을 쓰고, 정면 시점에서 다른 물건으로 읽히는 것은 한 문장을 더한다
const accent: Record<string, string> = {
  coin: " The coin body uses the accent material: glossy metal with a faint pearly rainbow sheen, still in the secondary pink hue.",
  lock: " The shackle uses the accent material: glossy polished metal with a faint pearly rainbow sheen, in neutral light grey.",
  wallet: " It must read clearly as a wallet, not an envelope: show a visible thick side, two layered leaf edges peeking out at the top, and a strap tab wrapping around the right side that holds the round clasp.",
  gift: " The ribbon and bow use the accent material: glossy satin-metal with a faint pearly rainbow sheen, in white.",
};

for (const f of readdirSync(join(dir, "clay")).filter((f) => !f.startsWith("_"))) {
  const id = f.replace(".txt", "");
  const obj = readFileSync(join(dir, "clay", f), "utf8").match(/Object:[\s\S]*/)![0].trim().replace(/\bchunky\b/g, "chunky smooth").replace(/like modelled clay/g, "like smooth plastic");
  writeFileSync(join(dir, "gloss", f), head(id) + obj + (accent[id] ?? "") + "\n");
}

writeFileSync(
  join(dir, "gloss", "_recolor-blue.txt"),
  `The attached image is a soft glossy 3D icon. Recreate exactly the same object: same shape, same pose, same camera angle, same lighting, same smooth glossy plastic surface and subtle shine, same flat white #ffffff background and size 1024x1024. Only recolor it by palette role. Mapping: whatever is vivid green becomes primary = vivid blue ${blue.primary.base} (the darker green shade becomes ${blue.primary.deep}, the light highlight becomes ${blue.primary.soft}); whatever is pink becomes secondary = warm gold ${blue.secondary.base} (shade ${blue.secondary.deep}, highlight ${blue.secondary.soft}); light grey becomes ${blue.neutral.base}; off-white becomes ${blue.white.base}. Use only these colors. Keep any raised currency sign (₩) exactly as drawn. No other text, no extra props. Save the PNG into the current directory as <id>.png.\n`,
);
console.log("글로시 프롬프트를 썼어요");
