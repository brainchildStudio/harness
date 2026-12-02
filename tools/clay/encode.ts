// 프레임 PNG 묶음을 움직이는 WebP 와 알파 WebM 으로 묶는다. 소리 없음, 반복 재생.
import { mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

function run(cmd: string, args: string[]) {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} 실패: ${r.stderr || r.stdout}`);
}

/** framesDir 의 NNNN.png 를 base.webp, base.webm 으로. fps 는 토큰의 motion.fps. */
export function encodeFrames(framesDir: string, base: string, fps: number, opt: { quality?: number; webm?: boolean } = {}) {
  const names = readdirSync(framesDir).filter((f) => f.endsWith(".png")).sort();
  if (!names.length) throw new Error(`${framesDir} 에 프레임이 없어요`);
  mkdirSync(join(base, ".."), { recursive: true });
  const ms = Math.round(1000 / fps);
  run("img2webp", ["-loop", "0", "-lossy", "-q", String(opt.quality ?? 70), "-mt", "-d", String(ms), ...names.map((n) => join(framesDir, n)), "-o", `${base}.webp`]);
  if (opt.webm !== false)
    run("ffmpeg", ["-y", "-v", "error", "-framerate", String(fps), "-i", join(framesDir, "%04d.png"), "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "34", "-auto-alt-ref", "0", "-an", `${base}.webm`]);
  return { webp: `${base}.webp`, webm: opt.webm === false ? undefined : `${base}.webm`, frames: names.length };
}
