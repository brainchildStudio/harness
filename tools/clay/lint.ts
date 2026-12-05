// clay-lint: 클레이 아이콘 검사. 정의(JSON)는 렌더 없이, 렌더 결과(PNG, WebP, WebM)는 만든 뒤에 본다.
// 규칙은 rules/icon-rules.ts 의 icon/* 이고, 결과는 ds-lint 위반과 같은 모양의 JSON 이다.
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import type { Severity } from "../../rules/rules.ts";
import { ICON_RULE_BY_ID } from "../../rules/icon-rules.ts";
import { hexToOklch } from "../../src/tokens/color.ts";
import { CLAY_ROLES, CLAY_TONES, type ClayTokens } from "../../src/tokens/clay.ts";
import { CLAY_SHAPES, GLYPH_FONTS, GLYPH_WEIGHT, SIZE_ARITY, type ClayShape } from "./dsl.ts";
import { dominantColors, maskOf, readPng, shrink, type Img, type Mask } from "./image.ts";

export type IconViolation = { ruleId: string; severity: Severity; message: string; how: string };
export type IconLint = {
  icon: string;
  preset: string;
  finish: string;
  pass: boolean;
  errors: number;
  warns: number;
  violations: IconViolation[];
  metrics: Record<string, number | string>;
};

export const LIMITS = {
  parts: { min: 2, max: 14 },
  silhouette: { px: 32, coverage: 0.22, solidity: 0.55, components: 3 },
  hueTolerance: 22,
  chromaNeutral: 0.04,
  shareMin: 0.04,
  seamFactor: 2.5,
  seamFloor: 0.8,
  frames: { min: 24, max: 60 },
  fps: { min: 24, max: 30 },
  seconds: { min: 1, max: 2 },
  bytes: { still: 250_000, webp: 180_000, webm: 120_000 },
};

const v = (ruleId: string, message: string): IconViolation => ({ ruleId, severity: ICON_RULE_BY_ID[ruleId].severity, message, how: ICON_RULE_BY_ID[ruleId].how });

// ---------- 정의 ----------

const HEX = /#[0-9a-fA-F]{3,8}\b/;

export function lintDefinition(def: unknown): IconViolation[] {
  const out: IconViolation[] = [];
  const text = JSON.stringify(def);
  const icon = def as { parts?: unknown };
  if (HEX.test(text)) out.push(v("icon/palette-role", "정의 안에 hex 색 값이 있어요"));
  const parts = Array.isArray(icon?.parts) ? (icon.parts as Record<string, unknown>[]) : [];
  if (!parts.length) {
    out.push(v("icon/shape", "parts 가 비었어요"));
    return out;
  }
  parts.forEach((p, i) => {
    const at = `parts[${i}]`;
    if (!CLAY_ROLES.includes(p.color as never)) out.push(v("icon/palette-role", `${at} 의 color 가 역할이 아니에요: ${String(p.color)}`));
    if (p.material !== undefined && p.material !== "accent") out.push(v("icon/palette-role", `${at} 의 material 은 accent 만 쓸 수 있어요: ${String(p.material)}`));
    if (p.tone !== undefined && !CLAY_TONES.includes(p.tone as never)) out.push(v("icon/palette-role", `${at} 의 tone 이 soft, base, deep 이 아니에요: ${String(p.tone)}`));
    if (!CLAY_SHAPES.includes(p.shape as ClayShape)) {
      out.push(v("icon/shape", `${at} 의 도형을 몰라요: ${String(p.shape)}`));
      return;
    }
    const size = p.size as unknown;
    const want = SIZE_ARITY[p.shape as ClayShape];
    if (!Array.isArray(size) || size.length !== want || size.some((n) => typeof n !== "number" || !(n > 0))) out.push(v("icon/shape", `${at} 의 size 는 양수 ${want}개여야 해요`));
    const pos = p.pos as unknown;
    if (!Array.isArray(pos) || pos.length !== 3 || pos.some((n) => typeof n !== "number")) out.push(v("icon/shape", `${at} 의 pos 는 숫자 3개여야 해요`));
    if (p.shape === "glyph") {
      if (typeof p.text !== "string" || !p.text.trim()) out.push(v("icon/shape", `${at} 의 text 는 글자 하나 이상이어야 해요`));
      if (!GLYPH_FONTS.includes(p.font as never)) out.push(v("icon/shape", `${at} 의 font 는 고딕만 써요 (${GLYPH_FONTS.join(", ")}): ${String(p.font)}`));
      if (typeof p.weight !== "number" || p.weight < GLYPH_WEIGHT.min || p.weight > GLYPH_WEIGHT.max) out.push(v("icon/shape", `${at} 의 weight 는 ${GLYPH_WEIGHT.min}~${GLYPH_WEIGHT.max} 숫자여야 해요`));
      if (typeof p.round !== "number" || p.round < 0 || p.round > 1) out.push(v("icon/shape", `${at} 의 round 는 0~1 숫자여야 해요`));
    }
    if (p.shape === "puffy") {
      const o = p.outline as unknown;
      if (!Array.isArray(o) || o.length < 3 || o.some((q) => !Array.isArray(q) || q.length !== 2 || q.some((n) => typeof n !== "number")))
        out.push(v("icon/shape", `${at} 의 outline 은 [x, z] 꼭짓점 3개 이상이어야 해요`));
      if (p.pleat !== undefined && (typeof p.pleat !== "number" || p.pleat < 0 || p.pleat > 1)) out.push(v("icon/shape", `${at} 의 pleat 는 0~1 숫자여야 해요`));
      if (p.gradient !== undefined && !CLAY_TONES.includes(p.gradient as never)) out.push(v("icon/shape", `${at} 의 gradient 는 soft, base, deep 중 하나여야 해요`));
    }
  });
  // 글자 아이콘은 글자 하나가 전부라 부품 하나도 괜찮다
  const minParts = parts.every((p) => p.shape === "glyph") ? 1 : LIMITS.parts.min;
  if (parts.length < minParts || parts.length > LIMITS.parts.max) out.push(v("icon/part-count", `부품이 ${parts.length}개예요 (${minParts}~${LIMITS.parts.max}개)`));
  return out;
}

// ---------- 정지 이미지 ----------

function hull(points: [number, number][]): [number, number][] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: [number, number][] = [];
  for (const q of [...p].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
const polyArea = (h: [number, number][]) => Math.abs(h.reduce((s, p, i) => s + p[0] * h[(i + 1) % h.length][1] - h[(i + 1) % h.length][0] * p[1], 0)) / 2;

/** 마스크의 채움 비율, 볼록도(면적 / 볼록껍질 면적), 덩어리 수 */
export function silhouetteStats(m: Mask): { coverage: number; solidity: number; components: number } {
  let area = 0;
  const pts: [number, number][] = [];
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (m.on[y * m.w + x]) {
        area++;
        pts.push([x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]);
      }
  if (!area) return { coverage: 0, solidity: 0, components: 0 };
  const seen = new Uint8Array(m.on.length);
  let components = 0;
  for (let s = 0; s < m.on.length; s++) {
    if (!m.on[s] || seen[s]) continue;
    let size = 0;
    const st = [s];
    seen[s] = 1;
    while (st.length) {
      const i = st.pop()!;
      size++;
      const x = i % m.w;
      for (const j of [x > 0 ? i - 1 : -1, x < m.w - 1 ? i + 1 : -1, i - m.w, i + m.w]) if (j >= 0 && j < m.on.length && m.on[j] && !seen[j]) (seen[j] = 1), st.push(j);
    }
    if (size >= 3) components++;
  }
  return { coverage: area / m.on.length, solidity: area / polyArea(hull(pts)), components };
}

export function lintStill(img: Img, tokens: ClayTokens): { violations: IconViolation[]; metrics: Record<string, number | string> } {
  const out: IconViolation[] = [];
  const metrics: Record<string, number | string> = {};
  // 줄인 모양
  const px = LIMITS.silhouette.px;
  const small = shrink(img, px, px);
  const st = silhouetteStats(maskOf(small, { alpha: 128 }));
  metrics.coverage32 = round(st.coverage);
  metrics.solidity = round(st.solidity);
  metrics.components = st.components;
  const S = LIMITS.silhouette;
  if (st.coverage < S.coverage) out.push(v("icon/silhouette", `32px 에서 채움이 ${pct(st.coverage)} 예요 (${pct(S.coverage)} 이상)`));
  if (st.solidity < S.solidity) out.push(v("icon/silhouette", `볼록도가 ${round(st.solidity)} 예요 (${S.solidity} 이상)`));
  if (st.components > S.components) out.push(v("icon/silhouette", `덩어리가 ${st.components}개예요 (${S.components}개 이하)`));
  // 색
  const mask = maskOf(img, { alpha: 128 });
  const dom = dominantColors(img, mask, 6).filter((d) => d.share >= LIMITS.shareMin);
  const hues = CLAY_ROLES.flatMap((r) => CLAY_TONES.map((t) => hexToOklch(tokens.palette[r][t]))).filter((o) => o.c >= LIMITS.chromaNeutral);
  metrics.colors = dom.map((d) => `${d.hex}:${round(d.share)}`).join(" ");
  for (const d of dom) {
    const o = hexToOklch(d.hex);
    if (o.c < LIMITS.chromaNeutral) continue;
    const near = Math.min(...hues.map((h) => Math.abs(((o.h - h.h + 540) % 360) - 180)));
    if (near > LIMITS.hueTolerance) out.push(v("icon/palette-render", `${d.hex} (${pct(d.share)})의 색상각이 팔레트에서 ${Math.round(near)}도 벗어났어요`));
  }
  return { violations: out, metrics };
}

// ---------- 움직임 ----------

const frameDiff = (a: Img, b: Img) => {
  let s = 0;
  for (let i = 0; i < a.data.length; i++) s += Math.abs(a.data[i] - b.data[i]);
  return (s / a.data.length / 255) * 100;
};

export function lintFrames(frames: Img[], fps: number, opt: { hasAudio?: boolean } = {}): { violations: IconViolation[]; metrics: Record<string, number | string> } {
  const out: IconViolation[] = [];
  const n = frames.length;
  const secs = n / fps;
  const F = LIMITS;
  if (n < F.frames.min || n > F.frames.max) out.push(v("icon/frames", `프레임이 ${n}장이에요 (${F.frames.min}~${F.frames.max}장)`));
  if (fps < F.fps.min || fps > F.fps.max) out.push(v("icon/frames", `${fps}fps 예요 (${F.fps.min}~${F.fps.max}fps)`));
  if (secs < F.seconds.min - 1e-6 || secs > F.seconds.max + 1e-6) out.push(v("icon/frames", `길이가 ${round(secs)}초예요 (${F.seconds.min}~${F.seconds.max}초)`));
  if (opt.hasAudio) out.push(v("icon/frames", "소리 트랙이 들어 있어요"));
  const metrics: Record<string, number | string> = { frames: n, fps, seconds: round(secs) };
  if (n >= 3) {
    const steps = frames.slice(1).map((f, i) => frameDiff(frames[i], f));
    const med = [...steps].sort((a, b) => a - b)[Math.floor(steps.length * 0.75)];
    const seam = frameDiff(frames[n - 1], frames[0]);
    metrics.seam = round(seam);
    metrics.stepP75 = round(med);
    if (seam > Math.max(F.seamFactor * med, F.seamFloor)) out.push(v("icon/loop-seam", `이음 차이 ${round(seam)}, 프레임 사이 차이(상위 25% 경계) ${round(med)} 의 ${round(seam / Math.max(med, 1e-6))}배예요`));
  }
  return { violations: out, metrics };
}

// ---------- 파일 ----------

export function lintFileSizes(files: { still?: string; webp?: string; webm?: string }): { violations: IconViolation[]; metrics: Record<string, number | string> } {
  const out: IconViolation[] = [];
  const metrics: Record<string, number | string> = {};
  for (const kind of ["still", "webp", "webm"] as const) {
    const p = files[kind];
    if (!p || !existsSync(p)) continue;
    const bytes = statSync(p).size;
    metrics[`${kind}Bytes`] = bytes;
    if (bytes > LIMITS.bytes[kind]) out.push(v("icon/file-size", `${kind} 가 ${Math.round(bytes / 1000)}KB 예요 (${Math.round(LIMITS.bytes[kind] / 1000)}KB 이하)`));
  }
  return { violations: out, metrics };
}

/** WebP, WebM 을 ffmpeg 로 PNG 프레임으로 풀어 읽는다. 폴더를 주면 그 안의 PNG 를 이름순으로 읽는다. */
export function readFrames(path: string): { frames: Img[]; fps: number; hasAudio: boolean } {
  if (existsSync(path) && statSync(path).isDirectory()) {
    const names = readdirSync(path).filter((f) => f.endsWith(".png")).sort();
    return { frames: names.map((f) => readPng(join(path, f))), fps: 24, hasAudio: false };
  }
  const dir = mkdtempSync(join(tmpdir(), "clay-lint-"));
  try {
    const dec = path.endsWith(".webm") ? ["-c:v", "libvpx-vp9"] : [];
    const r = spawnSync("ffmpeg", ["-v", "error", ...dec, "-i", path, join(dir, "%04d.png")]);
    if (r.status !== 0) throw new Error(`ffmpeg 가 ${path} 를 풀지 못했어요: ${r.stderr}`);
    const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,r_frame_rate", "-of", "json", path]);
    const streams: { codec_type: string; r_frame_rate?: string }[] = JSON.parse(probe.stdout.toString() || "{}").streams ?? [];
    const rate = streams.find((s) => s.codec_type === "video")?.r_frame_rate ?? "24/1";
    const [a, b] = rate.split("/").map(Number);
    return { frames: readdirSync(dir).sort().map((f) => readPng(join(dir, f))), fps: Math.round(a / (b || 1)), hasAudio: streams.some((s) => s.codec_type === "audio") };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function summarizeLint(icon: string, preset: string, finish: string, violations: IconViolation[], metrics: Record<string, number | string>): IconLint {
  const errors = violations.filter((x) => x.severity === "error").length;
  return { icon, preset, finish, pass: errors === 0, errors, warns: violations.length - errors, violations, metrics };
}

/** 한 아이콘의 정의와 만들어진 파일을 한꺼번에 검사. 파일이 없으면 정의만 본다. */
export function lintIcon(def: { id: string }, preset: string, tokens: ClayTokens, files: { still?: string; webp?: string; webm?: string } = {}): IconLint {
  const violations = lintDefinition(def);
  const parts = (def as unknown as { parts?: unknown[] }).parts;
  let metrics: Record<string, number | string> = { parts: Array.isArray(parts) ? parts.length : 0 };
  if (files.still && existsSync(files.still)) {
    const r = lintStill(readPng(files.still), tokens);
    violations.push(...r.violations);
    metrics = { ...metrics, ...r.metrics };
  }
  const anim = files.webp && existsSync(files.webp) ? files.webp : files.webm && existsSync(files.webm) ? files.webm : undefined;
  if (anim) {
    const { frames, fps, hasAudio } = readFrames(anim);
    const r = lintFrames(frames, fps, { hasAudio });
    violations.push(...r.violations);
    metrics = { ...metrics, ...r.metrics };
  }
  const sz = lintFileSizes(files);
  violations.push(...sz.violations);
  metrics = { ...metrics, ...sz.metrics };
  return summarizeLint(def.id, preset, tokens.finish, violations, metrics);
}

const round = (x: number) => Math.round(x * 100) / 100;
const pct = (x: number) => `${Math.round(x * 100)}%`;
