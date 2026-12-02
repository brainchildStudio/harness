// GPT(Codex)로 그린 기준 그림을 레포에 맞게 줄여 넣는다. 사용: node scripts/clay-refs.ts <원본 폴더>
// 원본 폴더: <결>/<프리셋>/<아이콘>.png (결은 clay 또는 gloss, 1024px, 흰 바탕). 원본은 올리지 않고 아래만 만든다.
//   public/clay/ref/<결>/<프리셋>/<아이콘>.webp  640px 손실 WebP. 쇼케이스 아이콘 탭과 비교판의 기준
//   docs/shots/m7/samples/[gloss-]<프리셋>-<아이콘>-ref.png  샘플 넷의 투명 배경 512px (클레이는 접두어 없음)
//   docs/shots/m7/samples/sheet-[gloss-]<프리셋>.png  샘플 넷 나란히
import { mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { blank, cutout, readPng, shrink, writePng } from "../tools/clay/image.ts";

const SRC = resolve(process.argv[2] ?? "");
const SAMPLES = ["coin", "wallet", "piggy", "shield"];
const sampleDir = "docs/shots/m7/samples";
mkdirSync(sampleDir, { recursive: true });

for (const finish of readdirSync(SRC).filter((d) => d === "clay" || d === "gloss"))
  for (const preset of readdirSync(join(SRC, finish))) {
    const dir = join(SRC, finish, preset);
    if (!readdirSync(dir).some((f) => f.endsWith(".png"))) continue;
    const tag = finish === "gloss" ? "gloss-" : "";
    const refOut = join("public/clay/ref", finish, preset);
    mkdirSync(refOut, { recursive: true });
    const tiles = [];
    for (const f of readdirSync(dir).filter((f) => f.endsWith(".png")).sort()) {
      const id = f.replace(".png", "");
      const r = spawnSync("cwebp", ["-quiet", "-q", "86", "-resize", "640", "640", join(dir, f), "-o", join(refOut, `${id}.webp`)]);
      if (r.status !== 0) throw new Error(`cwebp 실패: ${r.stderr}`);
      if (SAMPLES.includes(id)) {
        const cut = shrink(cutout(readPng(join(dir, f))), 512, 512);
        writePng(cut, join(sampleDir, `${tag}${preset}-${id}-ref.png`));
        tiles.push(shrink(readPng(join(dir, f)), 384, 384));
      }
    }
    if (tiles.length) {
      const sheet = blank(384 * tiles.length, 384);
      tiles.forEach((t, k) => {
        for (let y = 0; y < 384; y++) sheet.data.set(t.data.subarray(y * 384 * 4, (y + 1) * 384 * 4), (y * sheet.w + k * 384) * 4);
      });
      writePng(sheet, join(sampleDir, `sheet-${tag}${preset}.png`));
    }
  }
console.log("기준 그림을 넣었어요");
