// 투명 배경 정지 그림(public/clay/still/<결>/personal/<id>.webp)을 두 층으로 나눈다.
//  <id>.pri.webp: 주색과 중성 층(보조색 자리는 같은 밝기의 회색으로 비운다)
//  <id>.sec.webp: 보조색 층(분홍 계열 픽셀만, 알파에 마스크를 곱한다)
// 화면은 두 층을 겹치고 층마다 색상각을 따로 돌린다. 마스크는 색상각과 채도로 만들고 경계는 부드럽게 둔다.
// 사용: node scripts/clay-layers.ts
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { blank, readImage, writePng } from "../tools/clay/image.ts";

const DIR = "public/clay/still";
/** 기준 그림 보조색(분홍)의 색상각과 마스크 폭 */
const SEC_HUE = 325;
const HUE_CORE = 38;
const HUE_EDGE = 62;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

for (const finish of ["clay", "gloss", "glass"]) {
  const dir = join(DIR, finish, "personal");
  let n = 0;
  for (const f of readdirSync(dir).filter((x) => /^[a-z]+\.webp$/.test(x))) {
    const id = f.replace(".webp", "");
    const img = readImage(join(dir, f));
    const pri = blank(img.w, img.h, [0, 0, 0, 0]);
    const sec = blank(img.w, img.h, [0, 0, 0, 0]);
    for (let i = 0; i < img.w * img.h; i++) {
      const r = img.data[i * 4], g = img.data[i * 4 + 1], b = img.data[i * 4 + 2], a = img.data[i * 4 + 3];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = (mx - mn) / 255;
      let m = 0;
      if (d > 0.05 && a > 0) {
        const h = mx === r ? (((g - b) / (mx - mn)) * 60 + 360) % 360 : mx === g ? ((b - r) / (mx - mn)) * 60 + 120 : ((r - g) / (mx - mn)) * 60 + 240;
        const dh = Math.abs(((h - SEC_HUE + 540) % 360) - 180);
        m = (1 - smooth(HUE_CORE, HUE_EDGE, dh)) * smooth(0.05, 0.14, d);
      }
      const gm = Math.min(1, m * 2);
      const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      pri.data.set([Math.round(r * (1 - gm) + gray * gm), Math.round(g * (1 - gm) + gray * gm), Math.round(b * (1 - gm) + gray * gm), a], i * 4);
      sec.data.set([r, g, b, Math.round(a * m)], i * 4);
    }
    for (const [name, im] of [["pri", pri], ["sec", sec]] as const) {
      const tmp = `/tmp/clay-layer-${finish}-${id}-${name}.png`;
      writePng(im, tmp);
      const w = spawnSync("cwebp", ["-quiet", "-q", "92", "-alpha_q", "100", "-exact", tmp, "-o", join(dir, `${id}.${name}.webp`)], { stdio: "inherit" });
      if (w.status !== 0) throw new Error(`${finish}/${id}.${name} 변환 실패`);
    }
    n++;
  }
  console.log(finish, n, "개");
}
