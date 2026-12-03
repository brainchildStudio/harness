// 기준 그림(public/clay/ref/<결>/personal/*.webp, 흰 바탕)을 투명 배경 webp 로 따서 public/clay/still/<결>/personal/ 에 둔다.
// 크기와 여백을 맞추려고 물체 영역(바깥 배경과 이어진 밝은 영역을 뺀 것)의 바운딩 박스를 가운데에 맞춘다. 바닥 그림자는 투명도로 살린다.
// ffmpeg 와 cwebp 가 필요하다. 사용: node scripts/clay-cutouts.ts
import { mkdirSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { bboxOf, blank, maskOf, readImage, writePng } from "../tools/clay/image.ts";

const REF = "public/clay/ref";
const OUT = "public/clay/still";
const SIZE = 512;
const FIT = 400;

for (const finish of ["clay", "gloss", "glass"]) {
  const dir = join(REF, finish, "personal");
  const out = join(OUT, finish, "personal");
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".webp"))) {
    const id = f.replace(".webp", "");
    const img = readImage(join(dir, f));
    const m = maskOf(img, { alpha: 128 });
    const bb = bboxOf(m);
    if (!bb) continue;
    const pad = 6;
    const x0 = Math.max(0, bb.x0 - pad), y0 = Math.max(0, bb.y0 - pad);
    const x1 = Math.min(img.w - 1, bb.x1 + pad), y1 = Math.min(img.h - 1, bb.y1 + pad);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const cut = blank(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const sx = x + x0, sy = y + y0, si = sy * img.w + sx, di = y * w + x;
        // 물체 안은 3x3 평균으로 가장자리를 부드럽게, 바깥은 흰 바탕 위 그림자를 검정 투명도로 되살린다
        let cover = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = Math.min(img.w - 1, Math.max(0, sx + dx)), ny = Math.min(img.h - 1, Math.max(0, sy + dy));
          cover += m.on[ny * img.w + nx];
        }
        const r = img.data[si * 4], g = img.data[si * 4 + 1], b = img.data[si * 4 + 2];
        if (m.on[si]) cut.data.set([r, g, b, Math.round((cover / 9) * 255)], di * 4);
        else if (cover > 0) cut.data.set([r, g, b, Math.round((cover / 9) * 255)], di * 4);
        else {
          const lum = Math.min(r, g, b);
          cut.data.set([0, 0, 0, Math.round(Math.max(0, (254 - lum) / 254) * 255)], di * 4);
        }
      }
    const tmp = `/tmp/clay-cut-${finish}-${id}.png`;
    writePng(cut, tmp);
    const big = tmp.replace(".png", "-fit.png");
    const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", tmp, "-vf", `scale=${FIT}:${FIT}:force_original_aspect_ratio=decrease:flags=lanczos,format=rgba,pad=${SIZE}:${SIZE}:(ow-iw)/2:(oh-ih)/2:color=0x00000000`, big], { stdio: "inherit" });
    const w2 = spawnSync("cwebp", ["-quiet", "-q", "92", "-alpha_q", "100", big, "-o", join(out, `${id}.webp`)], { stdio: "inherit" });
    if (r.status !== 0 || w2.status !== 0) throw new Error(`${finish}/${id} 변환 실패`);
  }
  console.log(finish, readdirSync(out).length, "개");
}
