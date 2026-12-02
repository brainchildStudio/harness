import { describe, expect, test } from "vitest";
import { DEFAULT_DIALS, PRESETS, presetDials } from "./engine.ts";
import { toCss, toDesignMd, toJson } from "./export.ts";

const ALL = PRESETS.flatMap((p) => [presetDials(p, "light"), presetDials(p, "dark")]);

describe("내보내기", () => {
  test("tokens.css: 3층이 모두 있고 다크 블록이 따로 있다", () => {
    const css = toCss(DEFAULT_DIALS);
    expect(css).toContain("원시 토큰");
    expect(css).toContain("시맨틱 토큰");
    expect(css).toContain("컴포넌트 토큰");
    expect(css).toContain("--button-radius: var(--radius-2);");
    expect(css).toMatch(/:root\[data-theme="dark"\]/);
    expect(css).not.toContain("--antd-");
    expect(css.match(/\{/g)?.length).toBe(css.match(/\}/g)?.length);
  });

  test("tokens.json: 올바른 JSON 이고 모든 색 토큰에 $type, $value 가 있다", () => {
    const json = JSON.parse(toJson(DEFAULT_DIALS));
    const walk = (node: Record<string, unknown>, path: string[]) => {
      for (const [k, v] of Object.entries(node)) {
        if (k.startsWith("$")) continue;
        const child = v as Record<string, unknown>;
        if ("$value" in child) {
          expect(child.$type, path.concat(k).join(".")).toBeTruthy();
          if (child.$type === "color") expect(typeof child.$value).toBe("string");
        } else walk(child, path.concat(k));
      }
    };
    walk(json, []);
    expect(json.color.accent["500"].$value).toMatch(/^#[0-9a-f]{6}$/);
    expect(json.semantic.surface.raised.$extensions.mode.light).toBeTruthy();
    expect(json.semantic.surface.raised.$extensions.mode.dark).toBeTruthy();
    expect(json.$extensions.dials.radius).toBe(DEFAULT_DIALS.radius);
  });

  test("tokens.json: 시맨틱 색은 원시 색을 별칭으로 가리킨다", () => {
    const json = JSON.parse(toJson(DEFAULT_DIALS));
    expect(json.semantic.text.default.$value).toMatch(/^\{color\.neutral\.\d+\}$/);
  });

  test("DESIGN.md: 등락색 규칙이 다이얼과 맞고 핵심 절이 있다", () => {
    const kr = toDesignMd({ ...DEFAULT_DIALS, trend: "kr" });
    const gl = toDesignMd({ ...DEFAULT_DIALS, trend: "global" });
    expect(kr).toContain("상승은 빨강, 하락은 파랑");
    expect(gl).toContain("상승은 초록, 하락은 빨강");
    for (const h of ["## 1. 토큰 사용 규칙", "## 2. 색", "## 3. 금융 화면 규칙", "## 6. 문구"]) expect(kr).toContain(h);
  });

  test("어떤 산출물에도 em-dash 가 없다", () => {
    for (const d of ALL) for (const s of [toCss(d), toJson(d), toDesignMd(d)]) expect(s).not.toContain(String.fromCharCode(0x2014));
  });
});
