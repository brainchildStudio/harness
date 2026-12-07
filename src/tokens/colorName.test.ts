import { describe, expect, test } from "vitest";
import { colorName } from "./colorName.ts";

describe("색 이름", () => {
  test("프리셋 색이 사람이 읽는 이름으로 나온다", () => {
    expect(colorName("#0e0e0e")).toBe("먹색");
    expect(colorName("#5b44a8")).toBe("보라");
    expect(colorName("#1a5cf0")).toBe("파랑");
    expect(colorName("#ffffff")).toBe("흰색");
    expect(colorName("#2fb880")).toBe("초록");
  });
});
