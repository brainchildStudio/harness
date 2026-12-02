import { expect, test } from "vitest";
import { DEFAULT_DIALS } from "./engine.ts";
import { HISTORY_LIMIT, record, redo, seal, startHistory, undo } from "./history.ts";

const at = (hue: number) => ({ ...DEFAULT_DIALS, hue });

test("드래그 한 번(잇달아 온 변경)은 한 단계로 묶인다", () => {
  let h = startHistory(DEFAULT_DIALS);
  for (let i = 1; i <= 30; i++) h = record(h, at(200 + i), 1000 + i * 16);
  expect(h.past).toHaveLength(1);
  expect(h.present.hue).toBe(230);
  h = undo(h);
  expect(h.present.hue).toBe(DEFAULT_DIALS.hue);
});

test("손을 떼거나 시간이 지나면 새 단계", () => {
  let h = startHistory(DEFAULT_DIALS);
  h = record(h, at(10), 1000);
  h = seal(h);
  h = record(h, at(20), 1010);
  h = record(h, at(30), 5000);
  expect(h.past.map((d) => d.hue)).toEqual([DEFAULT_DIALS.hue, 10, 20]);
});

test("같은 값은 기록하지 않고, 출발점으로 돌아온 드래그는 지운다", () => {
  let h = startHistory(DEFAULT_DIALS);
  expect(record(h, { ...DEFAULT_DIALS }, 1000)).toBe(h);
  h = record(h, at(100), 1000);
  h = record(h, at(DEFAULT_DIALS.hue), 1100);
  expect(h.past).toHaveLength(0);
});

test("되돌리기와 다시하기, 단계 상한", () => {
  let h = startHistory(DEFAULT_DIALS);
  for (let i = 1; i <= HISTORY_LIMIT + 5; i++) {
    h = record(h, at(i), i * 10_000);
    h = seal(h);
  }
  expect(h.past).toHaveLength(HISTORY_LIMIT);
  const back = undo(h);
  expect(redo(back).present.hue).toBe(h.present.hue);
});
