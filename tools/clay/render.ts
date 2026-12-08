// 아이콘 공장 실행기. 3D 토큰을 쓰고, Blender 헤드리스로 정지 PNG 와 움직임 프레임을 만든 뒤 인코딩해 public/clay/<결>/<프리셋>/ 에 둔다.
// Blender MCP 로 같은 빌더(tools/clay/blender/clay_build.py)를 직접 돌리는 방법은 README.md 에 있다.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { writeClayTokens, TOKENS_PATH } from "./export-tokens.ts";
import { encodeFrames } from "./encode.ts";
import { CLAY_MOTIONS, type ClayIcon, type ClayMotion } from "./dsl.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, "../..");
export const ICON_DIR = join(HERE, "icons");
export const BUILD_DIR = join(ROOT, "build/clay");
export const OUT_DIR = join(ROOT, "public/clay");
export const BLENDER = process.env.BLENDER ?? "/Applications/Blender.app/Contents/MacOS/Blender";

const readDir = (dir: string, group?: "hangul"): ClayIcon[] => readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => ({ ...JSON.parse(readFileSync(join(dir, f), "utf8")), ...(group ? { group } : {}) }));
/** 금융 아이콘 12개(icons/) 다음에 한글 글자 아이콘(icons/hangul/) */
const HANGUL_ORDER = ["won", "han", "giyeok", "don"];
export const loadIcons = (): ClayIcon[] => [...readDir(ICON_DIR), ...readDir(join(ICON_DIR, "hangul"), "hangul").sort((a, b) => HANGUL_ORDER.indexOf(a.id) - HANGUL_ORDER.indexOf(b.id))];
export const iconPath = (i: ClayIcon) => join(ICON_DIR, i.group === "hangul" ? "hangul" : "", `${i.id}.json`);

/** anim: default 는 아이콘마다 기본 움직임 하나, all 은 4종 전부, none 은 정지만. finish 는 clay 또는 gloss */
export function renderPreset(preset: string, finish: string, ids: string[], anim: "default" | "all" | "none" = "default") {
  writeClayTokens();
  const icons = loadIcons().filter((i) => !ids.length || ids.includes(i.id));
  const work = join(BUILD_DIR, finish, preset);
  const args = ["-b", "--python", join(HERE, "blender/clay_build.py"), "--", "--tokens", TOKENS_PATH, "--preset", preset, "--finish", finish, "--icons", ...icons.map(iconPath), "--out", work];
  if (anim === "all") args.push("--anim", ...CLAY_MOTIONS);
  else if (anim === "default") args.push("--anim", "--default-motion");
  if (anim === "none") args.push("--anim");
  const r = spawnSync(BLENDER, args, { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`Blender 가 ${r.status} 로 끝났어요`);
  return encodePreset(preset, finish, icons);
}

/** 이미 Blender 로 만든 build/clay/<결>/<프리셋>/ 을 public/clay/<결>/<프리셋>/ 으로 인코딩. MCP 로 렌더했을 때도 이 단계만 돌린다. */
export function encodePreset(preset: string, finish: string, icons: ClayIcon[] = loadIcons()) {
  const tokens = JSON.parse(readFileSync(TOKENS_PATH, "utf8")).presets[preset][finish];
  const work = join(BUILD_DIR, finish, preset);
  const out = join(OUT_DIR, finish, preset);
  mkdirSync(out, { recursive: true });
  const done: string[] = [];
  for (const icon of icons) {
    const still = join(work, `${icon.id}.png`);
    if (existsSync(still)) copyFileSync(still, join(out, `${icon.id}.png`));
    for (const m of CLAY_MOTIONS as ClayMotion[]) {
      const dir = join(work, "frames", icon.id, m);
      if (existsSync(dir)) {
        encodeFrames(dir, join(out, `${icon.id}.${m}`), tokens.motion.fps);
        done.push(`${icon.id}.${m}`);
      }
    }
  }
  return done;
}
