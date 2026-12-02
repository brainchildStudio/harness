// 비교판: 기준 그림(GPT)과 Blender 렌더를 나란히 놓고 실루엣 IoU 와 주요 색 거리를 잰다.
// 기준 미달이면 아이콘 정의를 고쳐 다시 렌더하고, 매 판의 점수를 compare-log.json 에 쌓는다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { hexToOklch } from "../../src/tokens/color.ts";
import { blank, dominantColors, iou, maskOf, normalizeMask, oklabDist, onWhite, shrink, type Img } from "./image.ts";

export const THRESHOLD = { iou: 0.85, colorDist: 0.08 };
const TILE = 384;
const GAP = 8;

export type CompareResult = { iou: number; colorDist: number; pass: boolean; board: Img };

/** 기준의 주요 색마다 렌더에서 가장 가까운 색까지의 OKLab 거리를, 기준의 면적 비율로 가중 평균 */
export function colorDistance(ref: Img, render: Img): number {
  const a = dominantColors(ref, maskOf(ref, { alpha: 128 }), 4);
  const b = dominantColors(render, maskOf(render, { alpha: 128 }), 6);
  if (!a.length || !b.length) return 1;
  const total = a.reduce((s, c) => s + c.share, 0);
  return a.reduce((s, c) => s + (c.share / total) * Math.min(...b.map((d) => oklabDist(hexToOklch(c.hex), hexToOklch(d.hex)))), 0);
}

export function compareImages(ref: Img, render: Img): CompareResult {
  const ma = normalizeMask(maskOf(ref, { alpha: 128 }));
  const mb = normalizeMask(maskOf(render, { alpha: 128 }));
  const score = iou(ma, mb);
  const dist = colorDistance(ref, render);
  const board = blank(TILE * 3 + GAP * 2, TILE);
  const put = (img: Img, ox: number) => {
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) board.data.set(img.data.subarray((y * TILE + x) * 4, (y * TILE + x) * 4 + 4), (y * board.w + ox + x) * 4);
  };
  put(shrink(onWhite(ref), TILE, TILE), 0);
  put(shrink(onWhite(render), TILE, TILE), TILE + GAP);
  const overlay = blank(TILE, TILE);
  const k = TILE / ma.w;
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const i = Math.floor(y / k) * ma.w + Math.floor(x / k);
      const A = ma.on[i], B = mb.on[i];
      if (!A && !B) continue;
      overlay.data.set(A && B ? [200, 200, 200, 255] : A ? [235, 80, 80, 255] : [60, 110, 235, 255], (y * TILE + x) * 4);
    }
  put(overlay, (TILE + GAP) * 2);
  return { iou: score, colorDist: dist, pass: score >= THRESHOLD.iou && dist <= THRESHOLD.colorDist, board };
}

export type LogEntry = { icon: string; preset: string; finish: string; iteration: number; iou: number; colorDist: number; pass: boolean; note: string };

export function recordIteration(logPath: string, e: Omit<LogEntry, "iteration">): LogEntry {
  const log: LogEntry[] = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : [];
  const entry: LogEntry = { ...e, iteration: log.filter((l) => l.icon === e.icon && l.preset === e.preset && l.finish === e.finish).length + 1, iou: Math.round(e.iou * 1000) / 1000, colorDist: Math.round(e.colorDist * 1000) / 1000 };
  log.push(entry);
  mkdirSync(dirname(logPath), { recursive: true });
  writeFileSync(logPath, JSON.stringify(log, null, 1) + "\n");
  return entry;
}
