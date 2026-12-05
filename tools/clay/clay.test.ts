import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, test } from "vitest";
import { buildClayTokens } from "../../src/tokens/clay.ts";
import { PRESETS, presetDials } from "../../src/tokens/engine.ts";
import { THRESHOLD, compareImages, recordIteration } from "./compare.ts";
import { encodeFrames } from "./encode.ts";
import { blank, cutout, maskOf, writePng, type Img } from "./image.ts";
import { lintDefinition, lintFileSizes, lintFrames, lintIcon, lintStill, readFrames, silhouetteStats } from "./lint.ts";

const ICON_DIR = new URL("./icons/", import.meta.url).pathname;
const ICONS = readdirSync(ICON_DIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(ICON_DIR, f), "utf8")));
const tokens = buildClayTokens(presetDials(PRESETS[1]), "blue");
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** 투명 바탕에 hex 색 타원 하나 */
function ellipse(hex: string, rx = 0.38, ry = 0.38, cx = 0.5, size = 128): Img {
  const img = blank(size, size, [0, 0, 0, 0]);
  const [r, g, b] = hexRgb(hex);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = (x / size - cx) / rx, dy = (y / size - 0.5) / ry;
      if (dx * dx + dy * dy <= 1) img.data.set([r, g, b, 255], (y * size + x) * 4);
    }
  return img;
}
const hasRule = (vs: { ruleId: string }[], id: string) => vs.some((v) => v.ruleId === id);

describe("아이콘 정의", () => {
  test("12개이고 이름이 겹치지 않는다", () => {
    expect(ICONS).toHaveLength(12);
    expect(new Set(ICONS.map((i) => i.id)).size).toBe(12);
    expect(ICONS.map((i) => i.id).sort()).toEqual(["bell", "card", "chart", "coin", "gift", "home", "lock", "piggy", "receipt", "send", "shield", "wallet"]);
  });
  test("열두 개 모두 정의 검사를 통과한다", () => {
    for (const icon of ICONS) expect(lintDefinition(icon), icon.id).toEqual([]);
  });
  test("hex 색, 모르는 도형, 크기 개수, 부품 수를 잡는다", () => {
    const bad = { parts: [{ shape: "star", pos: [0, 0, 0], size: [1], color: "#53bd83" }] };
    const vs = lintDefinition(bad);
    expect(hasRule(vs, "icon/palette-role")).toBe(true);
    expect(hasRule(vs, "icon/shape")).toBe(true);
    expect(hasRule(vs, "icon/part-count")).toBe(true);
    expect(hasRule(lintDefinition({ parts: [{ shape: "sphere", pos: [0, 0, 0], size: [1, 1], color: "primary" }, { shape: "sphere", pos: [0, 0, 0], size: [1, 1, 1], color: "red" }] }), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition({ parts: [] }), "icon/shape")).toBe(true);
  });
});

const HANGUL_DIR = new URL("./icons/hangul/", import.meta.url).pathname;
const HANGUL = readdirSync(HANGUL_DIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(HANGUL_DIR, f), "utf8")));
const glyph = (over: Record<string, unknown> = {}) => ({ parts: [{ shape: "glyph", text: "원", font: "Pretendard", weight: 900, round: 0.35, pos: [0, 0, 1], size: [2, 0.5], color: "primary", ...over }] });

describe("한글 글자 아이콘(glyph)", () => {
  test("원, 한, ㄱ, 돈 네 개이고 정의 검사를 통과한다", () => {
    expect(HANGUL.map((i) => i.parts[0].text).sort()).toEqual(["ㄱ", "돈", "원", "한"].sort());
    for (const icon of HANGUL) expect(lintDefinition(icon), icon.id).toEqual([]);
  });
  test("글자 아이콘은 부품 하나도 통과하지만 도형 아이콘은 두 개부터", () => {
    expect(hasRule(lintDefinition(glyph()), "icon/part-count")).toBe(false);
    expect(hasRule(lintDefinition({ parts: [{ shape: "sphere", pos: [0, 0, 0], size: [1, 1, 1], color: "primary" }] }), "icon/part-count")).toBe(true);
  });
  test("고딕 밖 글꼴, 빈 글자, 굵기와 둥글기 범위를 잡는다", () => {
    expect(hasRule(lintDefinition(glyph({ font: "Nanum Myeongjo" })), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition(glyph({ text: " " })), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition(glyph({ weight: 100 })), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition(glyph({ round: 2 })), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition(glyph({ size: [2] })), "icon/shape")).toBe(true);
  });
  test("글자 모양 참고 이미지가 글자마다 있다", () => {
    for (const icon of HANGUL) expect(readFileSync(new URL(`./refs/glyphs/${icon.id}.png`, import.meta.url)).length, icon.id).toBeGreaterThan(1000);
  });
});

const PUFFY_DIR = new URL("./icons/puffy/", import.meta.url).pathname;
const PUFFY = readdirSync(PUFFY_DIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(PUFFY_DIR, f), "utf8")));
const puffy = (over: Record<string, unknown> = {}) => ({ parts: [{ shape: "puffy", outline: [[1, -1], [1, 1], [-1, 1], [-1, -1]], size: [0.6, 0.7], pos: [0, 0, 0], color: "primary", ...over }, { shape: "sphere", pos: [0, -0.6, 0], size: [0.2, 0.1, 0.2], color: "white" }] });

describe("부푼 외곽선 아이콘(puffy)", () => {
  test("샘플 정의가 검사를 통과한다", () => {
    expect(PUFFY.length).toBeGreaterThan(0);
    for (const icon of PUFFY) expect(lintDefinition(icon), icon.id).toEqual([]);
  });
  test("외곽선 꼭짓점 수, 잔주름 범위, 그라데이션 톤을 잡는다", () => {
    expect(lintDefinition(puffy())).toEqual([]);
    expect(hasRule(lintDefinition(puffy({ outline: [[0, 0], [1, 1]] })), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition(puffy({ outline: undefined })), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition(puffy({ pleat: 2 })), "icon/shape")).toBe(true);
    expect(hasRule(lintDefinition(puffy({ gradient: "neon" })), "icon/shape")).toBe(true);
  });
});

describe("포인트 재질 표기", () => {
  test("material 은 accent 만 허용한다", () => {
    const ok = { parts: [{ shape: "sphere", pos: [0, 0, 0], size: [1, 1, 1], color: "primary", material: "accent" }, { shape: "sphere", pos: [1, 0, 0], size: [1, 1, 1], color: "white" }] };
    expect(lintDefinition(ok)).toEqual([]);
    const bad = { parts: [{ ...ok.parts[0], material: "chrome" }, ok.parts[1]] };
    expect(hasRule(lintDefinition(bad), "icon/palette-role")).toBe(true);
  });
  test("동전, 자물쇠, 선물만 포인트 재질을 쓴다", () => {
    const withAccent = ICONS.filter((i) => i.parts.some((p: { material?: string }) => p.material === "accent")).map((i) => i.id).sort();
    expect(withAccent).toEqual(["coin", "gift", "lock"]);
  });
  test("동전 가운데 무늬는 ₩ (비스듬한 획 둘의 거울상과 가로줄 둘)", () => {
    const coin = ICONS.find((i) => i.id === "coin");
    const strokes = coin.parts.filter((p: { shape: string; rot?: number[] }) => p.shape === "capsule");
    expect(strokes).toHaveLength(4);
    expect(strokes.filter((p: { mirrorX?: boolean }) => p.mirrorX)).toHaveLength(2);
    expect(strokes.filter((p: { rot: number[] }) => p.rot[1] === 90)).toHaveLength(2);
  });
});

describe("정지 이미지 검사", () => {
  test("토큰 팔레트 색의 둥근 덩어리는 통과한다", () => {
    const r = lintStill(ellipse(tokens.palette.primary.base), tokens);
    expect(r.violations).toEqual([]);
    expect(r.metrics.coverage32).toBeGreaterThan(0.4);
  });
  test("토큰에 없는 색상각은 icon/palette-render 위반", () => {
    expect(hasRule(lintStill(ellipse("#e0561a"), tokens).violations, "icon/palette-render")).toBe(true);
  });
  test("채도 낮은 회색과 흰색은 통과한다", () => {
    expect(hasRule(lintStill(ellipse(tokens.palette.neutral.base), tokens).violations, "icon/palette-render")).toBe(false);
  });
  test("가늘고 흩어진 모양은 icon/silhouette 위반", () => {
    const img = blank(128, 128, [0, 0, 0, 0]);
    const [r, g, b] = hexRgb(tokens.palette.primary.base);
    for (let k = 0; k < 6; k++) for (let y = 0; y < 128; y++) for (let x = k * 21 + 4; x < k * 21 + 7; x++) img.data.set([r, g, b, 255], (y * 128 + x) * 4);
    const vs = lintStill(img, tokens).violations;
    expect(hasRule(vs, "icon/silhouette")).toBe(true);
  });
  test("볼록도: 사각형은 1 가까이, ㄷ 자는 낮다", () => {
    const sq = { w: 32, h: 32, on: new Uint8Array(1024).fill(0) };
    for (let y = 4; y < 28; y++) for (let x = 4; x < 28; x++) sq.on[y * 32 + x] = 1;
    expect(silhouetteStats(sq).solidity).toBeGreaterThan(0.99);
    const c = { w: 32, h: 32, on: new Uint8Array(sq.on) };
    for (let y = 10; y < 22; y++) for (let x = 10; x < 28; x++) c.on[y * 32 + x] = 0;
    expect(silhouetteStats(c).solidity).toBeLessThan(0.75);
  });
});

describe("움직임 검사", () => {
  const loop = (n: number, jump = false): Img[] =>
    Array.from({ length: n }, (_, i) => ellipse(tokens.palette.primary.base, 0.3 + 0.05 * Math.sin((2 * Math.PI * i) / n) + (jump && i === n - 1 ? 0.12 : 0), 0.3));
  test("N 프레임에 N+1 이 첫 프레임과 같은 루프는 통과한다", () => {
    const r = lintFrames(loop(36), 24);
    expect(r.violations).toEqual([]);
    expect(r.metrics.seconds).toBe(1.5);
  });
  test("끝 프레임이 튀면 icon/loop-seam 위반", () => {
    expect(hasRule(lintFrames(loop(36, true), 24).violations, "icon/loop-seam")).toBe(true);
  });
  test("프레임 수, fps, 길이, 소리를 본다", () => {
    expect(hasRule(lintFrames(loop(12), 24).violations, "icon/frames")).toBe(true); // 12장, 0.5초
    expect(hasRule(lintFrames(loop(36), 60).violations, "icon/frames")).toBe(true);
    expect(hasRule(lintFrames(loop(36), 24, { hasAudio: true }).violations, "icon/frames")).toBe(true);
    expect(hasRule(lintFrames(loop(60), 24).violations, "icon/frames")).toBe(true); // 2.5초
  });
});

describe("파일 크기", () => {
  test("상한을 넘으면 icon/file-size 위반", () => {
    const dir = mkdtempSync(join(tmpdir(), "clay-size-"));
    try {
      writeFileSync(join(dir, "a.webp"), Buffer.alloc(200_000));
      writeFileSync(join(dir, "a.png"), Buffer.alloc(10_000));
      const r = lintFileSizes({ webp: join(dir, "a.webp"), still: join(dir, "a.png") });
      expect(r.violations).toHaveLength(1);
      expect(r.metrics.webpBytes).toBe(200_000);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("비교판", () => {
  const onWhiteBg = (img: Img): Img => {
    const o = blank(img.w, img.h);
    for (let i = 0; i < img.w * img.h; i++) if (img.data[i * 4 + 3]) o.data.set(img.data.subarray(i * 4, i * 4 + 4), i * 4);
    return o;
  };
  test("같은 그림은 IoU 1, 색 거리 0 으로 통과", () => {
    const a = onWhiteBg(ellipse("#4d77cc"));
    const r = compareImages(a, ellipse("#4d77cc"));
    expect(r.iou).toBeGreaterThan(0.99);
    expect(r.colorDist).toBeLessThan(0.01);
    expect(r.pass).toBe(true);
    expect(r.board.w).toBeGreaterThan(r.board.h * 2);
  });
  test("구도가 달라도 모양이 같으면 IoU 가 높다(정규화)", () => {
    const r = compareImages(onWhiteBg(ellipse("#4d77cc", 0.2, 0.2)), ellipse("#4d77cc", 0.4, 0.4));
    expect(r.iou).toBeGreaterThan(THRESHOLD.iou);
  });
  test("모양이나 색이 다르면 미달", () => {
    expect(compareImages(onWhiteBg(ellipse("#4d77cc")), ellipse("#4d77cc", 0.45, 0.15)).pass).toBe(false);
    expect(compareImages(onWhiteBg(ellipse("#4d77cc")), ellipse("#cc9c33")).pass).toBe(false);
  });
  test("반복 기록은 같은 아이콘의 판 번호를 올린다", () => {
    const dir = mkdtempSync(join(tmpdir(), "clay-log-"));
    try {
      const p = join(dir, "log.json");
      const e = { icon: "coin", preset: "blue", finish: "clay", iou: 0.71234, colorDist: 0.1, pass: false, note: "" };
      expect(recordIteration(p, e).iteration).toBe(1);
      expect(recordIteration(p, { ...e, iou: 0.9, pass: true }).iteration).toBe(2);
      expect(recordIteration(p, { ...e, icon: "wallet" }).iteration).toBe(1);
      expect(recordIteration(p, { ...e, finish: "gloss" }).iteration).toBe(1); // 결이 다르면 따로 센다
      expect(JSON.parse(readFileSync(p, "utf8"))).toHaveLength(4);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("기준 그림 마스크", () => {
  test("흰 바탕의 그림은 가장자리에서 이어진 바탕만 지우고 안쪽 흰색은 남긴다", () => {
    const img = blank(64, 64);
    for (let y = 8; y < 56; y++) for (let x = 8; x < 56; x++) img.data.set([200, 40, 120, 255], (y * 64 + x) * 4);
    for (let y = 24; y < 40; y++) for (let x = 24; x < 40; x++) img.data.set([250, 250, 250, 255], (y * 64 + x) * 4);
    const m = maskOf(img);
    expect(m.on[32 * 64 + 32]).toBe(1);
    expect(m.on[2 * 64 + 2]).toBe(0);
    expect(cutout(img).data[(2 * 64 + 2) * 4 + 3]).toBe(0);
    expect(cutout(img).data[(32 * 64 + 32) * 4 + 3]).toBe(255);
  });
});

const hasTools = spawnSync("ffmpeg", ["-version"]).status === 0 && spawnSync("img2webp", ["-version"]).status === 0;
describe.skipIf(!hasTools)("인코딩과 읽기(ffmpeg, img2webp)", () => {
  test("프레임 36장 -> WebP, WebM -> 다시 풀어 검사하면 통과한다", () => {
    const dir = mkdtempSync(join(tmpdir(), "clay-enc-"));
    try {
      const n = 36;
      for (let i = 0; i < n; i++) writePng(ellipse(tokens.palette.primary.base, 0.3 + 0.05 * Math.sin((2 * Math.PI * i) / n), 0.3, 0.5, 64), join(dir, String(i + 1).padStart(4, "0") + ".png"));
      const out = encodeFrames(dir, join(dir, "out", "x"), 24);
      const webp = readFrames(out.webp);
      expect(webp.frames).toHaveLength(36);
      expect(lintFrames(webp.frames, 24).violations).toEqual([]);
      const webm = readFrames(out.webm!);
      expect(webm.frames).toHaveLength(36);
      expect(webm.hasAudio).toBe(false);
      writePng(ellipse(tokens.palette.primary.base), join(dir, "still.png"));
      const full = lintIcon({ id: "t", parts: [{ shape: "sphere", pos: [0, 0, 0], size: [1, 1, 1], color: "primary" }, { shape: "sphere", pos: [1, 0, 0], size: [1, 1, 1], color: "white" }] } as never, "blue", tokens, { still: join(dir, "still.png"), webp: out.webp, webm: out.webm });
      expect(full.violations).toEqual([]);
      expect(full.pass).toBe(true);
      expect(full.metrics.frames).toBe(36);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
