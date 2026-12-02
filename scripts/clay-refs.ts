// GPT(Codex)로 그린 기준 그림을 레포에 맞게 줄여 넣는다. 사용: node scripts/clay-refs.ts <원본 폴더>
// 원본 폴더: <결>/<프리셋>/<아이콘>.png (결은 clay, gloss, glass, 1024px, 흰 바탕 또는 투명 바탕). 원본은 올리지 않고 아래만 만든다.
//   public/clay/ref/<결>/<프리셋>/<아이콘>.webp  640px 손실 WebP(흰 바탕). 쇼케이스 아이콘 탭과 비교판의 기준
//   docs/shots/m7/samples/[<결>-]<프리셋>-<아이콘>-ref.png  샘플 넷의 투명 배경 512px (클레이는 접두어 없음)
//   docs/shots/m7/samples/sheet-[<결>-]<프리셋>.png  샘플 넷(동전, 지갑, 저금통, 방패) 나란히
//   docs/shots/m7/samples/sheet-hangul-<결>-<프리셋>.png  한글 글자 넷(원, 한, ㄱ, 돈) 나란히
// 시트는 원본 폴더에 없는 그림도 public/clay/ref 의 WebP 에서 읽어 채운다(일부만 다시 그려도 시트가 온전하다).
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { blank, cutout, despeckle, onWhite, readImage, readPng, shrink, writePng, type Img } from "../tools/clay/image.ts";

const SRC = resolve(process.argv[2] ?? "");
const SAMPLES = ["coin", "wallet", "piggy", "shield"];
const HANGUL = ["won", "han", "giyeok", "don"];
const FINISHES = ["clay", "gloss", "glass"];
const sampleDir = "docs/shots/m7/samples";
mkdirSync(sampleDir, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "clay-refs-"));

const sheetOf = (ids: string[], refDir: string, out: string) => {
  const tiles = ids.filter((id) => existsSync(join(refDir, `${id}.webp`))).map((id) => shrink(readImage(join(refDir, `${id}.webp`)), 384, 384));
  if (!tiles.length) return;
  const sheet = blank(384 * tiles.length, 384);
  tiles.forEach((t, k) => {
    for (let y = 0; y < 384; y++) sheet.data.set(t.data.subarray(y * 384 * 4, (y + 1) * 384 * 4), (y * sheet.w + k * 384) * 4);
  });
  writePng(sheet, out);
};

try {
  for (const finish of readdirSync(SRC).filter((d) => FINISHES.includes(d)))
    for (const preset of readdirSync(join(SRC, finish))) {
      const dir = join(SRC, finish, preset);
      if (!readdirSync(dir).some((f) => f.endsWith(".png"))) continue;
      const tag = finish === "clay" ? "" : `${finish}-`;
      const refOut = join("public/clay/ref", finish, preset);
      mkdirSync(refOut, { recursive: true });
      for (const f of readdirSync(dir).filter((f) => f.endsWith(".png")).sort()) {
        const id = f.replace(".png", "");
        const raw: Img = readPng(join(dir, f));
        // 투명 바탕이면 흩어진 점을 지우고 흰 바탕에 올린다. 흰 바탕이면 그대로
        const transparent = raw.data.some((_, i) => i % 4 === 3 && raw.data[i] < 250);
        const clean = transparent ? despeckle(raw) : raw;
        const flat = join(tmp, `${finish}-${preset}-${id}.png`);
        writePng(transparent ? onWhite(clean) : clean, flat);
        const r = spawnSync("cwebp", ["-quiet", "-q", "86", "-resize", "640", "640", flat, "-o", join(refOut, `${id}.webp`)]);
        if (r.status !== 0) throw new Error(`cwebp 실패: ${r.stderr}`);
        if (SAMPLES.includes(id)) writePng(shrink(transparent ? clean : cutout(clean), 512, 512), join(sampleDir, `${tag}${preset}-${id}-ref.png`));
      }
      const names = readdirSync(dir).map((f) => f.replace(".png", ""));
      if (SAMPLES.some((id) => names.includes(id))) sheetOf(SAMPLES, refOut, join(sampleDir, `sheet-${tag}${preset}.png`));
      if (HANGUL.some((id) => names.includes(id))) sheetOf(HANGUL, refOut, join(sampleDir, `sheet-hangul-${finish}-${preset}.png`));
    }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log("기준 그림을 넣었어요");
