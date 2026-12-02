// 앱 설정(ds-lint.config.json)에서 검사 기준(Profile)을 만든다. 하네스 자기 토큰 대신 그 앱의 토큰 CSS 를 기준으로 삼는다.
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import postcss from "postcss";
import { DEFAULT_PROFILE, isHex, type Profile } from "./palette.ts";
import type { LintConfig } from "./types.ts";

const cache = new WeakMap<LintConfig, Profile>();

/** :root 에 적힌 커스텀 속성을 모은다. 뒤에 나온 값이 앞을 덮어요 */
export function readRootVars(files: string[], root: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const f of files) {
    const abs = resolve(root, f);
    if (!existsSync(abs)) continue;
    const css = postcss.parse(readFileSync(abs, "utf8"), { from: abs });
    css.walkRules((r) => {
      if (!r.selector.split(",").some((s) => s.trim() === ":root")) return;
      r.walkDecls((d) => {
        if (d.prop.startsWith("--")) vars[d.prop] = d.value.trim();
      });
    });
  }
  return vars;
}

const OPAQUE_HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function opaqueColorNames(vars: Record<string, string>, suffix?: string): string[] {
  const names: string[] = [];
  for (const [name, raw] of Object.entries(vars)) {
    if (suffix && name.endsWith(suffix)) continue;
    let cur: string | undefined = raw;
    for (let i = 0; i < 8 && cur !== undefined; i++) {
      const m: RegExpMatchArray | null = cur.match(/^var\((--[\w-]+)\)$/);
      if (!m) break;
      cur = vars[m[1]];
    }
    if (cur !== undefined && isHex(cur) && OPAQUE_HEX.test(cur.trim())) names.push(name);
  }
  return names;
}

export function profileFor(cfg: LintConfig): Profile {
  const hit = cache.get(cfg);
  if (hit) return hit;
  const p = build(cfg);
  cache.set(cfg, p);
  return p;
}

function build(cfg: LintConfig): Profile {
  const d = DEFAULT_PROFILE;
  const base: Profile = {
    ...d,
    minTextPx: cfg.minTextPx ?? d.minTextPx,
    touchMinPx: cfg.touchMinPx ?? d.touchMinPx,
    spaceStep: cfg.spaceStep ?? d.spaceStep,
    spaceAllow: cfg.spaceAllow ?? d.spaceAllow,
    scalePx: cfg.typeScale ? [...cfg.typeScale].sort((a, b) => a - b) : d.scalePx,
    typeToken: cfg.typeTokens ? Object.fromEntries(Object.entries(cfg.typeTokens).map(([px, name]) => [Number(px), `var(${name})`])) : cfg.typeScale ? {} : d.typeToken,
    channelSuffix: cfg.channelSuffix,
  };
  if (!cfg.tokensCss) return base;

  const vars = readRootVars(cfg.tokensCss, cfg.root ?? process.cwd());
  const theme = cfg.tokenTheme ?? "light";
  const names = opaqueColorNames(vars, cfg.channelSuffix);
  const pick = (re?: string) => (re ? names.filter((n) => new RegExp(re).test(n)) : names);
  const nonEmpty = (xs: string[]) => (xs.length ? xs : names);
  return {
    ...base,
    vars: { [theme]: vars },
    themes: [theme],
    roleVars: { text: nonEmpty(pick(cfg.colorRoles?.text)), bg: nonEmpty(pick(cfg.colorRoles?.bg)), line: nonEmpty(pick(cfg.colorRoles?.line)) },
    custom: true,
  };
}
