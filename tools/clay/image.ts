// 아이콘 검사와 비교판에 쓰는 이미지 도구. PNG 읽기와 쓰기, 마스크, 축소, 지배색. 외부 도구 없이 pngjs 만 쓴다.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { PNG } from "pngjs";
import { hexToOklch, oklchToHex, type Oklch } from "../../src/tokens/color.ts";

export type Img = { w: number; h: number; data: Uint8Array }; // RGBA, 곧은 알파

export function readPng(path: string): Img {
  const p = PNG.sync.read(readFileSync(path));
  return { w: p.width, h: p.height, data: new Uint8Array(p.data) };
}
export function pngBuffer(img: Img): Buffer {
  const p = new PNG({ width: img.w, height: img.h });
  p.data = Buffer.from(img.data);
  return PNG.sync.write(p);
}
export const writePng = (img: Img, path: string) => writeFileSync(path, pngBuffer(img));

export const blank = (w: number, h: number, rgba: [number, number, number, number] = [255, 255, 255, 255]): Img => {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set(rgba, i * 4);
  return { w, h, data };
};

/** 면적 평균으로 줄이기(미리 곱한 알파). 줄이기만 한다. */
export function shrink(img: Img, w: number, h: number): Img {
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const y0 = Math.floor((y * img.h) / h);
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * img.h) / h));
    for (let x = 0; x < w; x++) {
      const x0 = Math.floor((x * img.w) / w);
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * img.w) / w));
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let yy = y0; yy < y1; yy++)
        for (let xx = x0; xx < x1; xx++) {
          const i = (yy * img.w + xx) * 4;
          const al = img.data[i + 3];
          r += img.data[i] * al;
          g += img.data[i + 1] * al;
          b += img.data[i + 2] * al;
          a += al;
          n++;
        }
      const o = (y * w + x) * 4;
      if (a > 0) {
        out[o] = Math.round(r / a);
        out[o + 1] = Math.round(g / a);
        out[o + 2] = Math.round(b / a);
      }
      out[o + 3] = Math.round(a / n);
    }
  }
  return { w, h, data: out };
}

/** 흰 바탕에 올린 RGB 로 */
export function onWhite(img: Img): Img {
  const out = new Uint8Array(img.data.length);
  for (let i = 0; i < img.w * img.h; i++) {
    const a = img.data[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(img.data[i * 4 + c] * a + 255 * (1 - a));
    out[i * 4 + 3] = 255;
  }
  return { w: img.w, h: img.h, data: out };
}

export type Mask = { w: number; h: number; on: Uint8Array };

/** 알파가 있는 이미지: 알파 > thr. 바탕이 흰색인 이미지(기준 그림): 가장자리에서 이어진 밝고 채도 낮은 영역을 바탕으로 보고 나머지가 물체. */
/** 실루엣 비교용: 바깥과 이어지지 않은 구멍(손잡이 안쪽 같은 곳)은 채운다. 기준 그림은 구멍 안이 배경색이어도 바깥과 안 이어져 채워지고, 렌더는 알파가 비는 차이를 없앤다. */
function fillHoles(m: Mask): Mask {
  const { w, h, on } = m;
  const out = new Uint8Array(on);
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (i: number) => {
    if (!seen[i] && !on[i]) {
      seen[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w, y = (i - x) / w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (y > 0) push(i - w);
    if (y < h - 1) push(i + w);
  }
  for (let i = 0; i < w * h; i++) if (!seen[i]) out[i] = 1;
  return { w, h, on: out };
}

export function maskOf(img: Img, opt: { alpha?: number; bgMin?: number; bgSat?: number } = {}): Mask {
  return fillHoles(rawMaskOf(img, opt));
}

function rawMaskOf(img: Img, opt: { alpha?: number; bgMin?: number; bgSat?: number } = {}): Mask {
  const { alpha = 96, bgMin = 238, bgSat = 18 } = opt;
  const n = img.w * img.h;
  let transparent = 0;
  for (let i = 0; i < n; i++) if (img.data[i * 4 + 3] < 250) transparent++;
  const on = new Uint8Array(n);
  if (transparent > n * 0.05) {
    for (let i = 0; i < n; i++) on[i] = img.data[i * 4 + 3] >= alpha ? 1 : 0;
    return { w: img.w, h: img.h, on };
  }
  const isBg = (i: number) => {
    const r = img.data[i * 4], g = img.data[i * 4 + 1], b = img.data[i * 4 + 2];
    return Math.min(r, g, b) >= bgMin && Math.max(r, g, b) - Math.min(r, g, b) <= bgSat;
  };
  const seen = new Uint8Array(n);
  const stack: number[] = [];
  const push = (i: number) => {
    if (!seen[i] && isBg(i)) {
      seen[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < img.w; x++) {
    push(x);
    push((img.h - 1) * img.w + x);
  }
  for (let y = 0; y < img.h; y++) {
    push(y * img.w);
    push(y * img.w + img.w - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % img.w, y = (i - x) / img.w;
    if (x > 0) push(i - 1);
    if (x < img.w - 1) push(i + 1);
    if (y > 0) push(i - img.w);
    if (y < img.h - 1) push(i + img.w);
  }
  for (let i = 0; i < n; i++) on[i] = seen[i] ? 0 : 1;
  return { w: img.w, h: img.h, on };
}

export function bboxOf(m: Mask): { x0: number; y0: number; x1: number; y1: number } | null {
  let x0 = m.w, y0 = m.h, x1 = -1, y1 = -1;
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (m.on[y * m.w + x]) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

/** 가장 긴 변을 size 에 맞추고 가운데로 옮긴 size x size 마스크. 구도가 달라도 모양만 비교하려는 용도. */
export function normalizeMask(m: Mask, size = 128): Mask {
  const bb = bboxOf(m);
  const on = new Uint8Array(size * size);
  if (!bb) return { w: size, h: size, on };
  const bw = bb.x1 - bb.x0 + 1, bh = bb.y1 - bb.y0 + 1;
  const s = (size - 2) / Math.max(bw, bh);
  const ox = (size - bw * s) / 2, oy = (size - bh * s) / 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const sx = Math.floor(bb.x0 + (x - ox) / s), sy = Math.floor(bb.y0 + (y - oy) / s);
      if (sx >= bb.x0 && sx <= bb.x1 && sy >= bb.y0 && sy <= bb.y1) on[y * size + x] = m.on[sy * m.w + sx];
    }
  return { w: size, h: size, on };
}

export function iou(a: Mask, b: Mask): number {
  let i = 0, u = 0;
  for (let k = 0; k < a.on.length; k++) {
    const x = a.on[k], y = b.on[k];
    if (x & y) i++;
    if (x | y) u++;
  }
  return u ? i / u : 0;
}

/** 지배색: 물체 안 픽셀을 5비트 양자화로 모아 많은 순서로 k 개. 비율과 대표 hex. */
export function dominantColors(img: Img, mask: Mask, k = 5): { hex: string; share: number }[] {
  const bins = new Map<number, { r: number; g: number; b: number; n: number }>();
  let total = 0;
  for (let i = 0; i < img.w * img.h; i++) {
    if (!mask.on[i]) continue;
    const r = img.data[i * 4], g = img.data[i * 4 + 1], b = img.data[i * 4 + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const e = bins.get(key) ?? { r: 0, g: 0, b: 0, n: 0 };
    e.r += r; e.g += g; e.b += b; e.n++;
    bins.set(key, e);
    total++;
  }
  // 이웃 칸은 합치지 않고, 많은 칸부터 고르되 이미 고른 색과 너무 가까우면 건너뛴다
  const sorted = [...bins.values()].sort((a, b) => b.n - a.n);
  const picked: { hex: string; share: number; lab: Oklch }[] = [];
  for (const e of sorted) {
    const hex = "#" + [e.r, e.g, e.b].map((v) => Math.round(v / e.n).toString(16).padStart(2, "0")).join("");
    const lab = hexToOklch(hex);
    const near = picked.find((p) => oklabDist(p.lab, lab) < 0.06);
    if (near) near.share += e.n / total;
    else if (picked.length < k) picked.push({ hex, share: e.n / total, lab });
  }
  return picked.map(({ hex, share }) => ({ hex, share }));
}

export function oklabDist(a: Oklch, b: Oklch): number {
  const ar = (a.h * Math.PI) / 180, br = (b.h * Math.PI) / 180;
  const da = a.c * Math.cos(ar) - b.c * Math.cos(br);
  const db = a.c * Math.sin(ar) - b.c * Math.sin(br);
  return Math.hypot(a.l - b.l, da, db);
}
export const hexDist = (a: string, b: string) => oklabDist(hexToOklch(a), hexToOklch(b));
export { oklchToHex };

/** PNG 는 바로, WebP 같은 것은 ffmpeg 로 PNG 로 풀어서 읽는다 */
export function readImage(path: string): Img {
  if (path.endsWith(".png")) return readPng(path);
  const dir = mkdtempSync(join(tmpdir(), "clay-img-"));
  try {
    const r = spawnSync("ffmpeg", ["-v", "error", "-i", path, "-frames:v", "1", join(dir, "o.png")]);
    if (r.status !== 0) throw new Error(`ffmpeg 가 ${path} 를 읽지 못했어요`);
    return readPng(join(dir, "o.png"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** 흰 바탕의 기준 그림에서 바탕(그림자 포함)을 투명하게 만든다. 가장자리에서 이어진 밝고 채도 낮은 영역만 지우므로 물체 안의 흰색은 남는다. */
export function cutout(img: Img): Img {
  const m = maskOf(img, { alpha: 0 });
  const out = new Uint8Array(img.data);
  for (let i = 0; i < img.w * img.h; i++) if (!m.on[i]) out[i * 4 + 3] = 0;
  return { w: img.w, h: img.h, data: out };
}

/** 투명 바탕 그림의 흩어진 점(알파가 있는 작은 조각)을 지운다. 가장 큰 덩어리의 minShare 보다 작은 조각은 투명하게. 바탕이 흰색인 그림은 그대로 둔다. */
export function despeckle(img: Img, minShare = 0.02): Img {
  const n = img.w * img.h;
  const out = new Uint8Array(img.data);
  const comp = new Int32Array(n).fill(-1);
  const sizes: number[] = [];
  const on = (i: number) => img.data[i * 4 + 3] > 16;
  for (let s = 0; s < n; s++) {
    if (comp[s] >= 0 || !on(s)) continue;
    const id = sizes.length;
    let size = 0;
    const st = [s];
    comp[s] = id;
    while (st.length) {
      const i = st.pop()!;
      size++;
      const x = i % img.w;
      for (const j of [x > 0 ? i - 1 : -1, x < img.w - 1 ? i + 1 : -1, i - img.w, i + img.w]) if (j >= 0 && j < n && comp[j] < 0 && on(j)) (comp[j] = id), st.push(j);
    }
    sizes.push(size);
  }
  const max = Math.max(0, ...sizes);
  for (let i = 0; i < n; i++) if (comp[i] >= 0 ? sizes[comp[i]] < max * minShare : img.data[i * 4 + 3] > 0) out.fill(0, i * 4, i * 4 + 4);
  return { w: img.w, h: img.h, data: out };
}
