import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { hexToOklch } from "../../src/tokens/color.ts";
import { buildClayTokens, CLAY_ROLES, CLAY_TONES, clayHexes, claySecondaryHue, NEAR_SEC_OFFSET } from "../../src/tokens/clay.ts";
import { PRESETS, presetDials } from "../../src/tokens/engine.ts";
import { clayTokenFile } from "./export-tokens.ts";

const HEX = /^#[0-9a-f]{6}$/;
const personal = buildClayTokens(presetDials(PRESETS[0]), "personal");
const blue = buildClayTokens(presetDials(PRESETS[1]), "blue");

describe("클레이 3D 토큰", () => {
  test("팔레트는 역할 4개 x 톤 3개이고 전부 hex 다", () => {
    for (const t of [personal, blue]) {
      expect(Object.keys(t.palette).sort()).toEqual([...CLAY_ROLES].sort());
      expect(clayHexes(t.palette)).toHaveLength(12);
      clayHexes(t.palette).forEach((h) => expect(h).toMatch(HEX));
    }
  });

  test("톤은 soft, base, deep 순으로 어두워진다", () => {
    for (const t of [personal, blue])
      for (const r of CLAY_ROLES) {
        const [s, b, d] = CLAY_TONES.map((tn) => hexToOklch(t.palette[r][tn]).l);
        expect(s).toBeGreaterThan(b);
        expect(b).toBeGreaterThan(d);
      }
  });

  test("primary 의 색상각이 다이얼의 색상각을 따라간다", () => {
    for (const [t, dials] of [[personal, presetDials(PRESETS[0])], [blue, presetDials(PRESETS[1])]] as const) {
      const h = hexToOklch(t.palette.primary.base).h;
      expect(Math.abs(((h - dials.hue + 540) % 360) - 180)).toBeLessThan(12);
    }
    expect(personal.palette.primary.base).not.toBe(blue.palette.primary.base);
    expect(personal.palette.secondary.base).not.toBe(blue.palette.secondary.base);
  });

  test("보조색은 주색 곁(주색 + 35도)에 놓여 화면의 아이콘과 같은 색이다", () => {
    for (const [t, dials] of [[personal, presetDials(PRESETS[0])], [blue, presetDials(PRESETS[1])]] as const) {
      const h = hexToOklch(t.palette.secondary.base).h;
      expect(claySecondaryHue(dials)).toBe((dials.hue + NEAR_SEC_OFFSET) % 360);
      expect(Math.abs(((h - (dials.hue + NEAR_SEC_OFFSET) + 540) % 360) - 180)).toBeLessThan(12);
    }
    // 둘째 색이 주색과 30도 넘게 떨어져 있으면 그 색을 그대로 쓴다
    const split = { ...presetDials(PRESETS[1]), secondary: "#ff7a1a" };
    expect(Math.abs(claySecondaryHue(split) - hexToOklch("#ff7a1a").h)).toBeLessThan(0.01);
  });

  test("중성색 온도가 중성 역할에 드러난다", () => {
    expect(hexToOklch(blue.palette.neutral.base).c).toBeGreaterThan(hexToOklch(personal.palette.neutral.base).c);
  });

  test("라운드 다이얼이 모서리 둥글기를, 모션 다이얼이 움직임 세기를 바꾼다", () => {
    const base = presetDials(PRESETS[0]);
    expect(buildClayTokens({ ...base, radius: 20 }).shape.bevel).toBeGreaterThan(buildClayTokens({ ...base, radius: 0 }).shape.bevel);
    expect(buildClayTokens({ ...base, motion: "lively" }).motion.squash).toBeGreaterThan(buildClayTokens({ ...base, motion: "calm" }).motion.squash);
  });

  test("카메라 높이와 재질 거칠기가 클레이 범위 안", () => {
    for (const t of [personal, blue]) {
      expect(t.material.roughness).toBeGreaterThanOrEqual(0.7);
      expect(t.material.specular).toBeLessThanOrEqual(0.4);
      expect(t.camera.fit).toBeGreaterThan(0.6);
      expect(t.motion.frames / t.motion.fps).toBeGreaterThanOrEqual(1);
      expect(t.motion.frames / t.motion.fps).toBeLessThanOrEqual(2);
    }
  });

  test("소프트 글로시 결은 같은 다이얼에서 재질, 조명, 카메라가 다르다", () => {
    const g = buildClayTokens(presetDials(PRESETS[0]), "personal", "gloss");
    expect(g.finish).toBe("gloss");
    expect(personal.finish).toBe("clay");
    expect(g.material.roughness).toBeLessThan(personal.material.roughness);
    expect(g.material.coat).toBeGreaterThan(0);
    expect(personal.material.coat).toBe(0);
    expect(g.camera.elevation).toBeLessThan(personal.camera.elevation); // 정면에 가깝다
    expect(g.light.shadow.strength).toBeLessThan(0.1); // 바닥 그림자 거의 없음
    expect(hexToOklch(g.palette.primary.base).c).toBeGreaterThan(hexToOklch(personal.palette.primary.base).c); // 채도가 높다
    clayHexes(g.palette).forEach((h) => expect(h).toMatch(HEX));
  });

  test("포인트 재질은 글로시에서만 금속, 클레이에서는 기본 재질과 같다", () => {
    const g = buildClayTokens(presetDials(PRESETS[1]), "blue", "gloss");
    expect(g.accentMaterial.metallic).toBeGreaterThan(0.5);
    expect(g.accentMaterial.iridescence).toBeGreaterThan(0);
    expect(blue.accentMaterial.metallic).toBe(0);
    expect(blue.accentMaterial.roughness).toBe(blue.material.roughness);
  });

  test("글래스 결은 투과, 굴절률 1.45, 테두리 무지개빛이 있고 금속 포인트는 유지한다", () => {
    const g = buildClayTokens(presetDials(PRESETS[0]), "personal", "glass");
    expect(g.finish).toBe("glass");
    expect(g.material.transmission).toBeGreaterThan(0.5);
    expect(g.material.ior).toBe(1.45);
    expect(g.material.roughness).toBeLessThan(0.15);
    expect(g.material.iridescence).toBeGreaterThan(0);
    expect(g.accentMaterial.metallic).toBeGreaterThan(0.5);
    expect(g.camera.elevation).toBeLessThan(buildClayTokens(presetDials(PRESETS[0]), "personal", "gloss").camera.elevation); // 정면에 더 가깝다
    expect(g.light.shadow.strength).toBeLessThan(0.1);
    clayHexes(g.palette).forEach((h) => expect(h).toMatch(HEX));
    expect(personal.material.transmission).toBe(0);
    expect(buildClayTokens(presetDials(PRESETS[0]), "personal", "gloss").material.transmission).toBe(0);
  });

  test("결이 달라도 움직임 규격(프레임, fps)은 같다", () => {
    for (const f of ["gloss", "glass"] as const) expect(buildClayTokens(presetDials(PRESETS[0]), "personal", f).motion).toEqual(personal.motion);
  });

  test("clay-tokens.json 이 엔진 결과와 같다 (오래되면 pnpm clay tokens)", () => {
    const file = JSON.parse(readFileSync(new URL("./clay-tokens.json", import.meta.url), "utf8"));
    expect(file).toEqual(JSON.parse(JSON.stringify(clayTokenFile())));
  });
});
