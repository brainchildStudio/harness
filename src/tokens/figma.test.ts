import { describe, expect, it } from "vitest";
import { PRESETS, PRESET_BASE, buildTokens, presetDials, type Dials } from "./engine.ts";
import { FIGMA_MODES, dialsFromFigma, figmaPullScript, figmaPushScript, flattenSpec, toFigmaSpec } from "./figma.ts";

const CASES: Dials[] = [
  ...PRESETS.map((p) => presetDials(p)),
  { ...PRESET_BASE, hue: 20, primary: null, neutral: "warm", pairing: "manrope", radius: 0, scale: 90, density: "compact", motion: "off" },
  { ...PRESET_BASE, hue: 300, primary: null, neutral: "cool", pairing: "geist", radius: 20, scale: 130, density: "airy", motion: "lively" },
];

describe("Figma 변수 연결", () => {
  it("원시는 한 모드, 시맨틱은 밝게와 어둡게 두 모드", () => {
    const spec = toFigmaSpec(CASES[0]);
    expect(spec.collections.map((c) => c.modes)).toEqual([[FIGMA_MODES.light], [FIGMA_MODES.light, FIGMA_MODES.dark]]);
    for (const v of spec.collections[1].vars) expect(Object.keys(v.values)).toEqual([FIGMA_MODES.light, FIGMA_MODES.dark]);
  });

  it("별칭은 모두 있는 원시 변수를 가리킨다", () => {
    const spec = toFigmaSpec(CASES[0]);
    const names = new Set(spec.collections[0].vars.map((v) => v.name));
    const aliases = spec.collections[1].vars.flatMap((v) => Object.values(v.values)).filter((x) => typeof x === "object");
    expect(aliases.length).toBeGreaterThan(10);
    for (const a of aliases) expect(names.has((a as { alias: string }).alias)).toBe(true);
  });

  it("편 값은 CSS 변수와 같다 (밝게, 어둡게)", () => {
    for (const d of CASES) {
      const spec = toFigmaSpec(d);
      for (const [mode, theme] of [[FIGMA_MODES.light, "light"], [FIGMA_MODES.dark, "dark"]] as const) {
        const flat = flattenSpec(spec, mode);
        const vars = buildTokens({ ...d, theme }).vars;
        for (const v of spec.collections[1].vars) expect(flat[v.name]).toBe(vars[v.css]);
      }
    }
  });

  it("넣었다 다시 읽으면 같은 토큰이 나온다", () => {
    for (const d of CASES) {
      const back = dialsFromFigma(flattenSpec(toFigmaSpec(d)), { ...PRESET_BASE, paper: d.paper, trend: d.trend, secondary: d.secondary, theme: d.theme, finish: d.finish });
      expect(buildTokens(back).vars).toEqual(buildTokens(d).vars);
    }
  });

  it("Figma 에서 반경과 브랜드 색을 바꾸면 다이얼이 따라온다", () => {
    const d = CASES[1];
    const flat = flattenSpec(toFigmaSpec(d));
    const back = dialsFromFigma({ ...flat, "radius/2": 6, "accent/default": "#e4572e" }, d);
    expect(back.radius).toBe(6);
    expect(back.primary).toBe("#e4572e");
  });

  it("스크립트는 문법이 맞다", () => {
    const AsyncFn = Object.getPrototypeOf(async () => {}).constructor;
    expect(() => new AsyncFn("figma", figmaPushScript(toFigmaSpec(CASES[0])))).not.toThrow();
    expect(() => new AsyncFn("figma", figmaPullScript())).not.toThrow();
  });
});

describe("Figma 컴포넌트 스크립트", () => {
  it("문법이 맞고, 쓰는 변수가 모두 명세에 있다", async () => {
    const { figmaComponentsScript } = await import("./figma.ts");
    const code = figmaComponentsScript();
    const AsyncFn = Object.getPrototypeOf(async () => {}).constructor;
    expect(() => new AsyncFn("figma", code)).not.toThrow();
    const names = new Set(toFigmaSpec(CASES[0]).collections.flatMap((c) => c.vars.map((v) => v.name)));
    const used = [...code.matchAll(/(?:V|paint)\("([^"]+)"\)|(?:radius|text)\([^)]*?"((?:[a-z-]+\/)[a-z0-9-]+)"/g)].map((m) => m[1] ?? m[2]);
    const literal = [...code.matchAll(/"((?:surface|text|line|accent|status|trend|series|space|radius|font-size|number|color)\/[a-z0-9-]+)"/g)].map((m) => m[1]);
    for (const n of new Set([...used, ...literal])) expect(names.has(n), n).toBe(true);
  });
});
