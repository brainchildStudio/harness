// 위젯을 크기만으로 빈칸 없이 채우는 배치. 자리(place)를 적지 않아도 되도록 열 수에서 계산해요.
import type { WidgetSize } from "@/motion/widget";

export type Slot = { col: number; row: number; w: number; h: number };

/** 크기 이름을 [가로 칸, 세로 칸] 으로 */
function footprint(size: WidgetSize): [number, number] {
  switch (size) {
    case "small":
      return [1, 1];
    case "medium":
      return [2, 1];
    case "large":
      return [2, 2];
    default:
      return [4, 2];
  }
}

const key = (row: number, col: number) => `${row}:${col}`;

/** 한 번 놓아 보는 단계. 입력 순서대로 빈 칸을 훑으며 들어가는 첫 위젯을 놓고, 남은 구멍은 이웃이 늘어나 메워요 */
function layout(sizes: WidgetSize[], cols: number): Slot[] {
  const want = sizes.map((s) => {
    const [w, h] = footprint(s);
    return { w: Math.min(w, cols), h };
  });
  const slots: (Slot | undefined)[] = sizes.map(() => undefined);
  const owner = new Map<string, number>();
  const free = (row: number, col: number) => !owner.has(key(row, col));
  const area = (row: number, col: number, w: number, h: number) => Array.from({ length: w * h }, (_, n) => key(row + Math.floor(n / w), col + (n % w)));
  const room = (row: number, col: number, w: number, h: number) => col + w <= cols && area(row, col, w, h).every((k) => !owner.has(k));
  const claim = (i: number, row: number, col: number, w: number, h: number) => {
    area(row, col, w, h).forEach((k) => owner.set(k, i));
    slots[i] = { col, row, w, h };
  };

  let remaining = sizes.length;
  for (let row = 0; remaining > 0; row++) {
    for (let col = 0; col < cols && remaining > 0; col++) {
      if (!free(row, col)) continue;
      const i = want.findIndex((m, k) => slots[k] === undefined && room(row, col, m.w, m.h));
      if (i < 0) continue;
      claim(i, row, col, want[i].w, want[i].h);
      remaining--;
    }
  }

  const bottom = Math.max(...slots.map((s) => (s ? s.row + s.h : 0)));
  for (let pass = 0; pass < 4; pass++) {
    for (let row = 0; row < bottom; row++) {
      for (let col = 0; col < cols; col++) {
        if (!free(row, col)) continue;
        let end = col;
        while (end < cols && free(row, end)) end++;
        const stretch = (i: number, toLeft: boolean) => {
          const s = slots[i]!;
          if (s.row > row || s.row + s.h <= row) return false;
          if (!area(s.row, col, end - col, s.h).every((k) => !owner.has(k))) return false;
          area(s.row, col, end - col, s.h).forEach((k) => owner.set(k, i));
          s.w += end - col;
          if (toLeft) s.col = col;
          return true;
        };
        const before = col > 0 ? owner.get(key(row, col - 1)) : undefined;
        const after = end < cols ? owner.get(key(row, end)) : undefined;
        if (before !== undefined && stretch(before, false)) continue;
        if (after !== undefined && stretch(after, true)) continue;
        // 가로로 안 되면 바로 위 위젯을 한 줄 아래로 늘려요
        const above = row > 0 ? owner.get(key(row - 1, col)) : undefined;
        const u = above === undefined ? undefined : slots[above];
        if (u && u.row + u.h === row && u.col >= col && u.col + u.w <= end) {
          area(row, u.col, u.w, 1).forEach((k) => owner.set(k, above!));
          u.h += 1;
        }
      }
    }
  }
  return slots.map((s, i) => s ?? { col: 0, row: 0, ...want[i] });
}

/** 빈칸이 몇 칸 남았는지. 시험에서 써요 */
export function holes(slots: Slot[], cols: number): number {
  const rows = Math.max(0, ...slots.map((s) => s.row + s.h));
  const filled = new Set<string>();
  for (const s of slots) for (let n = 0; n < s.w * s.h; n++) filled.add(key(s.row + Math.floor(n / s.w), s.col + (n % s.w)));
  return rows * cols - filled.size;
}

/**
 * 입력 순서대로 놓아 보고 빈칸이 남으면 순서를 바꿔 다시 놓는다(큰 것 먼저, 그다음 섞어서).
 * 빈칸 없는 첫 배치를 돌려주고, 끝까지 없으면 빈칸이 가장 적은 배치예요.
 */
export function pack(sizes: WidgetSize[], cols: number): Slot[] {
  let best = layout(sizes, cols);
  let fewest = holes(best, cols);
  if (fewest === 0) return best;
  const cells = (i: number) => footprint(sizes[i])[0] * footprint(sizes[i])[1];
  const indexes = sizes.map((_, i) => i);
  const orders: number[][] = [[...indexes].sort((a, b) => cells(b) - cells(a))];
  let seed = sizes.length * 31 + cols;
  for (let t = 0; t < 60; t++) {
    const o = [...indexes];
    for (let i = o.length - 1; i > 0; i--) {
      seed = (seed * 48271) % 2147483647;
      const j = seed % (i + 1);
      [o[i], o[j]] = [o[j], o[i]];
    }
    orders.push(o);
  }
  for (const order of orders) {
    const got = layout(order.map((i) => sizes[i]), cols);
    const n = holes(got, cols);
    if (n >= fewest) continue;
    const back: Slot[] = [];
    order.forEach((orig, k) => (back[orig] = got[k]));
    best = back;
    fewest = n;
    if (n === 0) break;
  }
  return best;
}
