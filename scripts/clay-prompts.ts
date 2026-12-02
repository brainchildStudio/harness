// 결(finish)별 GPT 기준 그림 프롬프트 중 소프트 글로시판, 글래스판을 클레이판의 「Object:」 문장에서 만든다. 사용: node scripts/clay-prompts.ts
// 클레이판은 tools/clay/refs/prompts/clay/*.txt 를 손으로 쓰고, 글로시판과 글래스판은 같은 물체 설명에 결 문장만 바꿔 tools/clay/refs/prompts/gloss/, glass/ 에 쓴다.
// 한글 글자 아이콘(tools/clay/icons/hangul/*.json)은 세 결 모두 prompts/<결>/hangul/<id>.txt 로 만든다. 글자 모양은 scripts/clay-glyphs.mjs 의 참고 이미지를 -i 로 넣는다.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PRESETS, presetDials } from "../src/tokens/engine.ts";
import { buildClayTokens } from "../src/tokens/clay.ts";

const dir = "tools/clay/refs/prompts";
for (const f of ["clay", "gloss", "glass"]) for (const sub of ["", "hangul"]) mkdirSync(join(dir, f, sub), { recursive: true });
const [personal, blue] = PRESETS.map((p) => buildClayTokens(presetDials(p), p.slug, "gloss").palette);
const [gPersonal, gBlue] = PRESETS.map((p) => buildClayTokens(presetDials(p), p.slug, "glass").palette);

const NO_TEXT = "No texture, no fingerprints, no text or letters except where the object description names a currency sign, no logo, no extra props, no sparkles, no hands, no characters, no faces.";
// 글자 아이콘은 그 글자 하나만 글씨로 허용하고, 돼지 저금통은 얼굴이 보여야 해서 faces 금지를 뺀다
const NO_TEXT_GLYPH = "No texture, no fingerprints, no text or letters except the single Korean character named in the object description, no logo, no extra props, no sparkles, no hands, no characters, no faces.";
const NO_FACES_OFF = "No texture, no fingerprints, no text or letters except where the object description names a currency sign, no logo, no extra props, no sparkles, no hands, no characters.";

const head = (id: string, noText = NO_TEXT) =>
  `Create ONE image: a soft glossy 3D icon, a single object, smooth soft plastic material with a subtle clear-coat shine and soft smooth gradients across the surface, rounded chunky forms, minimal decoration, centered, front view seen from slightly above (about 8 degrees from above, almost straight on), soft key light from the upper left, very gentle fill, almost no cast shadow on the ground (at most a very faint soft one), high color saturation. Palette by role (use only these hues, gradients stay within the same hue): primary = vivid green ${personal.primary.base} (shade ${personal.primary.deep}, highlight ${personal.primary.soft}), secondary = pink ${personal.secondary.base} (shade ${personal.secondary.deep}, highlight ${personal.secondary.soft}), neutral = light grey ${personal.neutral.base}, white = ${personal.white.base}. Background: transparent PNG if you can, otherwise pure flat white #ffffff. Square 1024x1024, the object fills about 78 percent of the height. ${noText} Save the PNG into the current directory as ${id}.png.\n\n`;

// 글래스: 반투명 유리, 굴절, 은은한 무지개빛 테두리, 부드러운 내부 그라데이션, 정면에 가까운 시점
const glassHead = (id: string, noText = NO_TEXT) =>
  `Create ONE image: a glass 3D icon, frosted translucent glass, soft refraction, subtle iridescent rim light (a thin pearly rainbow sheen along the edges and the highlights), smooth soft inner gradients, rounded chunky forms, minimal decoration, single object, centered, front view (about 3 degrees from above, almost straight on), soft key light from the upper left, no cast shadow on the ground. The glass is tinted by palette role, bright and clear, with the outer edges slightly deeper tinted so the shape still reads against a white background. Palette by role (glass tints, use only these hues): primary = green glass tint ${gPersonal.primary.base} (shade ${gPersonal.primary.deep}, highlight ${gPersonal.primary.soft}), secondary = pink glass tint ${gPersonal.secondary.base} (shade ${gPersonal.secondary.deep}, highlight ${gPersonal.secondary.soft}), neutral = light grey ${gPersonal.neutral.base}, white = ${gPersonal.white.base}. Background: transparent PNG if you can, otherwise pure flat white #ffffff. Square 1024x1024, the object fills about 78 percent of the height. ${noText.replace("No texture, no fingerprints, ", "No fingerprints, ")} Save the PNG into the current directory as ${id}.png.\n\n`;

// 가치 있는 물건은 포인트 재질(accentMaterial)을 쓰고, 정면 시점에서 다른 물건으로 읽히는 것은 한 문장을 더한다
const accent: Record<string, string> = {
  coin: " The coin body uses the accent material: glossy metal with a faint pearly rainbow sheen, still in the secondary pink hue.",
  lock: " The shackle uses the accent material: glossy polished metal with a faint pearly rainbow sheen, in neutral light grey.",
  wallet: " It must read clearly as a wallet, not an envelope: show a visible thick side, two layered leaf edges peeking out at the top, and a strap tab wrapping around the right side that holds the round clasp.",
  gift: " The ribbon and bow use the accent material: glossy satin-metal with a faint pearly rainbow sheen, in white.",
};


// 글래스에서도 금속 포인트 역할은 유지한다. 유리 몸통에 금속은 테두리, 고리, 리본처럼 가장자리 부품에만 쓴다
const glassAccent: Record<string, string> = {
  coin: " The thin outer rim ring of the coin uses the accent material: polished metal with a faint pearly rainbow sheen, in secondary pink; the rest of the coin is glass.",
  lock: " The shackle uses the accent material: glossy polished metal with a faint pearly rainbow sheen, in neutral light grey; the lock body is glass.",
  wallet: " It must read clearly as a wallet, not an envelope: show a visible thick side, two layered leaf edges peeking out at the top, and a strap tab wrapping around the right side that holds the round clasp. The clasp uses the accent material: polished metal with a faint pearly rainbow sheen.",
  gift: " The ribbon and bow use the accent material: glossy satin-metal with a faint pearly rainbow sheen, in white; the box is glass.",
};

// 글로시, 글래스의 돼지 저금통은 정면에서 얼굴이 보인다(클레이는 얼굴 없이 그대로)
const PIGGY_FRONT = "Object: a piggy bank seen straight from the FRONT so its face looks at the viewer: a plump round pig body in secondary pink, a big round snout in the middle of the face with two small nostrils, two tiny round dark eyes above the snout, two small rounded ears on top of the head, the front of two stubby rounded legs at the bottom, a coin slot on top of the head between the ears, a single small coin in neutral grey peeking at the slot. Simple and cute, no mouth, no eyebrows, no cheeks, no pupils or highlights in the eyes.";

const clayObj = (id: string) => readFileSync(join(dir, "clay", `${id}.txt`), "utf8").match(/Object:[\s\S]*/)![0].trim();
const ids = readdirSync(join(dir, "clay")).filter((f) => f.endsWith(".txt") && !f.startsWith("_")).map((f) => f.replace(".txt", ""));

for (const id of ids) {
  const obj = id === "piggy" ? PIGGY_FRONT : clayObj(id).replace(/\bchunky\b/g, "chunky smooth").replace(/like modelled clay/g, "like smooth plastic");
  const noText = id === "piggy" ? NO_FACES_OFF : NO_TEXT;
  writeFileSync(join(dir, "gloss", `${id}.txt`), head(id, noText) + obj + (accent[id] ?? "") + "\n");
  // 글래스: 같은 물체를 유리로. 금속 포인트 역할은 그대로 두되 유리와 어울리게 테두리·고리·리본에만 쓴다
  const glassObj = id === "piggy" ? PIGGY_FRONT : clayObj(id).replace(/\bchunky\b/g, "chunky smooth").replace(/like modelled clay/g, "like smooth glass").replace(/matte|soft clay/g, "glass");
  writeFileSync(join(dir, "glass", `${id}.txt`), glassHead(id, noText) + glassObj + (glassAccent[id] ?? "") + "\n");
}

writeFileSync(
  join(dir, "gloss", "_recolor-blue.txt"),
  `The attached image is a soft glossy 3D icon. Recreate exactly the same object: same shape, same pose, same camera angle, same lighting, same smooth glossy plastic surface and subtle shine, same flat white #ffffff background and size 1024x1024. Only recolor it by palette role. Mapping: whatever is vivid green becomes primary = vivid blue ${blue.primary.base} (the darker green shade becomes ${blue.primary.deep}, the light highlight becomes ${blue.primary.soft}); whatever is pink becomes secondary = warm gold ${blue.secondary.base} (shade ${blue.secondary.deep}, highlight ${blue.secondary.soft}); light grey becomes ${blue.neutral.base}; off-white becomes ${blue.white.base}. Use only these colors. Keep any raised currency sign (₩) exactly as drawn. No other text, no extra props. Save the PNG into the current directory as <id>.png.\n`,
);
writeFileSync(
  join(dir, "glass", "_recolor-blue.txt"),
  `The attached image is a glass 3D icon (frosted translucent glass, soft refraction, subtle iridescent rim light). Recreate exactly the same object: same shape, same pose, same camera angle, same lighting, same translucency, refraction and pearly rainbow edge sheen, same flat white #ffffff background and size 1024x1024. Only recolor the glass tints by palette role. Mapping: whatever is green glass becomes primary = blue glass tint ${gBlue.primary.base} (the darker green shade becomes ${gBlue.primary.deep}, the light highlight becomes ${gBlue.primary.soft}); whatever is pink becomes secondary = gold glass tint ${gBlue.secondary.base} (shade ${gBlue.secondary.deep}, highlight ${gBlue.secondary.soft}); light grey becomes ${gBlue.neutral.base}; off-white becomes ${gBlue.white.base}. The rainbow edge sheen stays as is. Keep any raised currency sign (₩) and any face details exactly as drawn. No other text, no extra props. Save the PNG into the current directory as <id>.png.\n`,
);

// ---------- 한글 글자 아이콘: 세 결 ----------
const ROLE_WORD: Record<string, Record<string, string>> = {
  clay: { primary: "primary mint green #53bd83 (shade #009258)", secondary: "secondary pink #d883c2" },
  gloss: { primary: `primary vivid green ${personal.primary.base} (shade ${personal.primary.deep}, highlight ${personal.primary.soft})`, secondary: `secondary pink ${personal.secondary.base} (shade ${personal.secondary.deep}, highlight ${personal.secondary.soft})` },
  glass: { primary: `primary green glass tint ${gPersonal.primary.base} (shade ${gPersonal.primary.deep}, highlight ${gPersonal.primary.soft})`, secondary: `secondary pink glass tint ${gPersonal.secondary.base} (shade ${gPersonal.secondary.deep}, highlight ${gPersonal.secondary.soft})` },
};
const SURFACE: Record<string, string> = {
  clay: "soft matte polymer clay with tiny fingerprint softness, no gloss",
  gloss: "smooth soft glossy plastic with a subtle clear-coat shine",
  glass: "frosted translucent glass with soft refraction, soft inner gradients and a thin pearly rainbow sheen along the edges",
};
// 클레이 머리말은 손으로 쓴 파일에서 가져온다(글씨를 한 글자 허용하도록만 바꾼다)
const clayHead = (id: string) => readFileSync(join(dir, "clay", "piggy.txt"), "utf8").split("\n\nObject:")[0].replace("No text, no letters, no logo", "No other text or letters except the single Korean character named in the object description, no logo").replace(/as piggy\.png/, `as ${id}.png`) + "\n\n";
const glyphDir = join("tools/clay/icons/hangul");
for (const f of readdirSync(glyphDir).filter((f) => f.endsWith(".json"))) {
  const def = JSON.parse(readFileSync(join(glyphDir, f), "utf8"));
  const part = def.parts[0];
  const deep = part.tone === "deep" ? " Use the shade (darker) value of that role for the letter body and the base value only for the soft highlights." : "";
  for (const finish of ["clay", "gloss", "glass"]) {
    const h = finish === "clay" ? clayHead(def.id) : finish === "gloss" ? head(def.id, NO_TEXT_GLYPH) : glassHead(def.id, NO_TEXT_GLYPH);
    const obj = `Object: the Korean character "${part.text}" as one single 3D lettering. The attached reference image shows the exact letter shape (black glyph on white). Reproduce this letter shape exactly as 3D: the same strokes, the same positions of every stroke, vowel and final consonant, nothing added, nothing missing, do not redraw or restyle the letterform. Turn it into a thick extruded slab with a bold rounded gothic (sans-serif) stroke, fully rounded stroke ends and softly rounded edges. No serif, no brush stroke, no calligraphy, no outline, no shadow plate behind it. Seen straight from the front. The letter is ${ROLE_WORD[finish][part.color]}, made of ${SURFACE[finish]}.${deep}\n`;
    writeFileSync(join(dir, finish, "hangul", `${def.id}.txt`), h + obj);
  }
}
console.log("글로시, 글래스, 한글 프롬프트를 썼어요");
