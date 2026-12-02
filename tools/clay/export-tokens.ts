// 3D 토큰 내보내기. 프리셋마다 buildClayTokens 를 돌려 clay-tokens.json 한 파일로 쓴다. 빌더(Blender)가 이 파일을 읽는다.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PRESETS, presetDials } from "../../src/tokens/engine.ts";
import { buildClayTokens, type ClayTokens } from "../../src/tokens/clay.ts";

export const TOKENS_PATH = fileURLToPath(new URL("./clay-tokens.json", import.meta.url));

export function clayTokenFile(): { version: 1; presets: Record<string, ClayTokens> } {
  return { version: 1, presets: Object.fromEntries(PRESETS.map((p) => [p.slug, buildClayTokens(presetDials(p), p.slug)])) };
}

export function writeClayTokens(path = TOKENS_PATH) {
  writeFileSync(path, JSON.stringify(clayTokenFile(), null, 2) + "\n");
}
