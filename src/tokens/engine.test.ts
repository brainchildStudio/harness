import { describe, expect, test } from "vitest";
import { AA_TEXT, contrast, hexToOklch, luminance } from "./color.ts";
import {
  ACCENT_STEPS,
  DEFAULT_DIALS,
  NEUTRAL_STEPS,
  PAIRINGS,
  PAIRING_META,
  PRESETS,
  PRESET_BASE,
  accentScale,
  activePreset,
  buildTokens,
  dialsToQuery,
  neutralScale,
  parseDials,
  presetBySlug,
  presetDials,
  resolveToken,
  type Dials,
} from "./engine.ts";

const HEX = /^#[0-9a-f]{6}$/;
const HUES = [0, 40, 90, 150, 200, 262, 300, 340];

describe("원시 색", () => {
  test("accent 램프: 11단계, 어두워지고, 색상각을 지킨다", () => {
    for (const hue of HUES) {
      const s = accentScale(hue);
      expect(s).toHaveLength(ACCENT_STEPS.length);
      s.forEach((hex) => expect(hex).toMatch(HEX));
      for (let i = 1; i < s.length; i++) expect(luminance(s[i])).toBeLessThan(luminance(s[i - 1]));
      const mid = hexToOklch(s[5]);
      expect(mid.c).toBeGreaterThan(0.08);
      expect(Math.abs(((mid.h - hue + 540) % 360) - 180)).toBeLessThan(6);
    }
  });

  test("중성색: 종이에서 먹까지 13단계, 온도가 색조에 드러난다", () => {
    for (const t of ["cool", "neutral", "warm"] as const) {
      const s = neutralScale(t);
      expect(s).toHaveLength(NEUTRAL_STEPS.length);
      for (let i = 1; i < s.length; i++) expect(luminance(s[i])).toBeLessThan(luminance(s[i - 1]));
    }
    expect(hexToOklch(neutralScale("cool")[6]).h).toBeGreaterThan(200);
    expect(hexToOklch(neutralScale("warm")[6]).h).toBeLessThan(120);
    expect(hexToOklch(neutralScale("neutral")[6]).c).toBeLessThan(0.002);
  });
});

describe("셸 대비", () => {
  test("셸 글자는 셸 바탕 위에서 AA, 아이콘 선은 3:1", () => {
    for (const paper of ["tint", "white", "ink"] as const)
      for (const theme of ["light", "dark"] as const) {
        const s = buildTokens({ ...DEFAULT_DIALS, paper, theme }).semantic;
        const where = `${paper}/${theme}`;
        expect(contrast(s.text.onShell, s.surface.shell), `${where} onShell`).toBeGreaterThanOrEqual(AA_TEXT);
        expect(contrast(s.text.onShellMuted, s.surface.shell), `${where} onShellMuted`).toBeGreaterThanOrEqual(AA_TEXT);
        expect(contrast(s.text.onShellActive, s.surface.shellActive), `${where} onShellActive`).toBeGreaterThanOrEqual(AA_TEXT);
        expect(contrast(s.text.onShellMuted, s.surface.shellRaised), `${where} muted on raised`).toBeGreaterThanOrEqual(3);
      }
  });
  test("ink 는 시트 안 바탕이 white 와 같고 셸만 어둡다", () => {
    const ink = buildTokens({ ...DEFAULT_DIALS, paper: "ink" }).semantic.surface;
    const white = buildTokens({ ...DEFAULT_DIALS, paper: "white" }).semantic.surface;
    expect([ink.canvas, ink.raised, ink.sunken]).toEqual([white.canvas, white.raised, white.sunken]);
    expect(luminance(ink.shell)).toBeLessThan(0.02);
    const tint = buildTokens({ ...DEFAULT_DIALS, paper: "tint" }).semantic.surface;
    expect(tint.shell).toBe(tint.canvas);
  });
});

describe("대비 보정", () => {
  test("모든 프리셋 x 라이트·다크 x 등락 방식에서 글자 토큰이 AA 를 넘는다", () => {
    for (const p of PRESETS)
      for (const theme of ["light", "dark"] as const)
        for (const trend of ["kr", "global"] as const) {
          const t = buildTokens({ ...presetDials(p, theme), trend });
          const s = t.semantic;
          const where = `${p.slug}/${theme}/${trend}`;
          for (const bg of [s.surface.canvas, s.surface.raised]) {
            expect(contrast(s.text.default, bg), `${where} text.default`).toBeGreaterThanOrEqual(AA_TEXT);
            expect(contrast(s.text.muted, bg), `${where} text.muted`).toBeGreaterThanOrEqual(AA_TEXT);
            expect(contrast(s.text.subtle, bg), `${where} text.subtle`).toBeGreaterThanOrEqual(AA_TEXT);
            expect(contrast(s.accent.text, bg), `${where} accent.text`).toBeGreaterThanOrEqual(AA_TEXT);
            expect(contrast(s.trend.upText, bg), `${where} up`).toBeGreaterThanOrEqual(AA_TEXT);
            expect(contrast(s.trend.downText, bg), `${where} down`).toBeGreaterThanOrEqual(AA_TEXT);
          }
          expect(contrast(s.trend.upText, s.trend.upSoft), `${where} up on soft`).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrast(s.trend.downText, s.trend.downSoft), `${where} down on soft`).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrast(s.accent.on, s.accent.default), `${where} on accent`).toBeGreaterThanOrEqual(AA_TEXT);
          expect(contrast(s.accent.secondaryOn, s.accent.secondary), `${where} on secondary`).toBeGreaterThanOrEqual(AA_TEXT);
          s.series.fill.forEach((hex, i) => expect(contrast(hex, s.surface.raised), `${where} series ${i + 1}`).toBeGreaterThanOrEqual(3));
          s.series.text.forEach((hex, i) => expect(contrast(hex, s.surface.raised), `${where} series text ${i + 1}`).toBeGreaterThanOrEqual(AA_TEXT));
        }
  });

  test("어떤 색상각에서도 보정 후 AA 를 넘는다", () => {
    for (const hue of HUES)
      for (const theme of ["light", "dark"] as const) {
        const t = buildTokens({ ...PRESET_BASE, hue, theme });
        expect(contrast(t.semantic.accent.on, t.semantic.accent.default)).toBeGreaterThanOrEqual(AA_TEXT);
        expect(contrast(t.semantic.accent.text, t.semantic.surface.raised)).toBeGreaterThanOrEqual(AA_TEXT);
      }
  });

  test("프리셋 밑바탕은 보정 0건 이거나 기록이 남는다", () => {
    const t = buildTokens(PRESET_BASE);
    for (const f of t.fixes) expect(f.token).toBeTruthy();
  });

  test("등락색: 한국식은 상승이 빨강, 글로벌은 상승이 초록", () => {
    const kr = buildTokens({ ...DEFAULT_DIALS, trend: "kr" }).semantic.trend;
    const gl = buildTokens({ ...DEFAULT_DIALS, trend: "global" }).semantic.trend;
    expect(hexToOklch(kr.up).h).toBeLessThan(40);
    expect(hexToOklch(kr.down).h).toBeGreaterThan(230);
    expect(hexToOklch(gl.up).h).toBeGreaterThan(120);
    expect(hexToOklch(gl.down).h).toBeLessThan(40);
  });
});

describe("3층 변수", () => {
  test("원시 · 시맨틱 · 컴포넌트가 모두 있고 컴포넌트는 시맨틱을 가리킨다", () => {
    const { vars } = buildTokens(DEFAULT_DIALS);
    expect(vars["--accent-500"]).toMatch(HEX);
    expect(vars["--neutral-1000"]).toMatch(HEX);
    expect(vars["--surface-raised"]).toMatch(HEX);
    expect(vars["--widget-surface"]).toBe("var(--surface-raised)");
    expect(vars["--button-bg"]).toBe("var(--accent-default)");
    expect(vars["--button-radius"]).toBe("var(--radius-2)");
  });

  test("토큰 사슬을 끝까지 풀어 준다", () => {
    const t = buildTokens(DEFAULT_DIALS);
    const chain = resolveToken("button.bg", t);
    expect(chain?.links.map((l) => l.name).slice(0, 2)).toEqual(["button.bg", "accent.default"]);
    expect(chain?.links.at(-1)?.name).toBe("neutral.1000");
    expect(chain?.value).toBe(t.semantic.accent.default);
    expect(resolveToken("nope.none", t)).toBeNull();
  });

  test("버튼과 입력 높이는 어떤 밀도에서도 44px 이상", () => {
    for (const density of ["compact", "regular", "airy"] as const) {
      const { vars } = buildTokens({ ...DEFAULT_DIALS, density });
      expect(parseFloat(vars["--button-height"])).toBeGreaterThanOrEqual(44);
      expect(parseFloat(vars["--field-height"])).toBeGreaterThanOrEqual(44);
      expect(parseFloat(vars["--row-min-height"])).toBeGreaterThanOrEqual(44);
    }
  });

  test("다이얼이 변수를 실제로 바꾼다", () => {
    const a = buildTokens(DEFAULT_DIALS).vars;
    expect(buildTokens({ ...DEFAULT_DIALS, hue: 20, primary: null }).vars["--accent-default"]).not.toBe(a["--accent-default"]);
    expect(buildTokens({ ...DEFAULT_DIALS, radius: 16 }).vars["--radius-2"]).toBe("16px");
    expect(buildTokens({ ...DEFAULT_DIALS, density: "airy" }).vars["--space-4"]).not.toBe(a["--space-4"]);
    expect(buildTokens({ ...DEFAULT_DIALS, pairing: "manrope" }).vars["--font-body"]).toContain("Manrope");
    expect(buildTokens({ ...DEFAULT_DIALS, motion: "off" }).vars["--duration-2"]).toBe("0ms");
    expect(buildTokens({ ...DEFAULT_DIALS, scale: 120 }).vars["--number-lg"]).toBe("40.8px");
    expect(buildTokens({ ...DEFAULT_DIALS, theme: "dark" }).vars["--surface-canvas"]).not.toBe(a["--surface-canvas"]);
  });

  test("글꼴 쌍은 고딕만, 한글 대체는 모두 Pretendard", () => {
    expect(PAIRINGS).toEqual(["pretendard", "geist", "manrope"]);
    for (const p of PAIRINGS) {
      const { stack } = PAIRING_META[p];
      expect(stack).toContain("Pretendard");
      expect(stack.toLowerCase()).not.toMatch(/serif(?!\s*$)|myeongjo|batang|georgia|times/);
      expect(stack.endsWith("sans-serif")).toBe(true);
    }
  });
});

describe("프리셋과 URL", () => {
  test("프리셋은 개인과 블루 핀테크, 유리. 이름이 서로 다르다", () => {
    expect(PRESETS.map((p) => p.slug)).toEqual(["personal", "blue", "glass"]);
    expect(presetBySlug("blue")?.dials.scale).toBeGreaterThan(100);
    expect(DEFAULT_DIALS.primary).toBe("#0e0e0e");
  });

  test("기본값은 빈 쿼리, 다이얼을 바꾸면 그 값만 적힌다", () => {
    expect(dialsToQuery(DEFAULT_DIALS)).toBe("");
    expect(dialsToQuery({ ...DEFAULT_DIALS, radius: 10 })).toBe("radius=10");
    expect(dialsToQuery({ ...DEFAULT_DIALS, theme: "dark" })).toBe("theme=dark");
  });

  test("프리셋과 같으면 preset=slug 한 줄", () => {
    const blue = presetDials(presetBySlug("blue")!);
    expect(dialsToQuery(blue)).toBe("preset=blue");
    expect(dialsToQuery({ ...blue, theme: "dark" })).toBe("preset=blue&theme=dark");
    expect(activePreset(blue)?.slug).toBe("blue");
    expect(activePreset({ ...blue, hue: 10 })).toBeNull();
  });

  test("쿼리를 읽으면 같은 다이얼로 돌아온다 (왕복)", () => {
    const samples: Dials[] = [
      DEFAULT_DIALS,
      presetDials(presetBySlug("blue")!, "dark"),
      { ...presetDials(presetBySlug("blue")!), hue: 12, primary: null, radius: 3, pairing: "manrope", density: "airy", motion: "lively", trend: "global" },
      { ...DEFAULT_DIALS, primary: null, secondary: null, neutral: "warm", paper: "tint", scale: 125 },
    ];
    for (const d of samples) expect(parseDials(new URLSearchParams(dialsToQuery(d)))).toEqual(d);
  });

  test("알 수 없거나 범위를 벗어난 값은 버린다", () => {
    const d = parseDials(new URLSearchParams("hue=999&radius=-4&pairing=serif&scale=5&pri=zzz&trend=up"));
    expect(d.hue).toBe(360);
    expect(d.radius).toBe(0);
    expect(d.pairing).toBe(DEFAULT_DIALS.pairing);
    expect(d.scale).toBe(90);
    expect(d.primary).toBe(DEFAULT_DIALS.primary);
    expect(d.trend).toBe(DEFAULT_DIALS.trend);
  });
});
