import { describe, expect, it } from "vitest";
import type { WidgetSize } from "@/motion/widget";
import { holes, pack } from "./pack";

const SIZES: WidgetSize[] = ["small", "medium", "large", "xlarge"];

describe("pack", () => {
  it("크기만 섞어도 열 수 2~6 에서 빈칸이 없어요", () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let t = 0; t < 400; t++) {
      const n = 3 + Math.floor(rnd() * 12);
      const sizes = Array.from({ length: n }, () => SIZES[Math.floor(rnd() * 4)]);
      for (let cols = 2; cols <= 6; cols++) {
        const slots = pack(sizes, cols);
        expect(holes(slots, cols), `${cols}열 ${sizes.join()}`).toBe(0);
      }
    }
  });
});
