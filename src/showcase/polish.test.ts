import { describe, expect, it, vi } from "vitest";
import { OPTION_LABELS, TONES, buildPrompt, polish } from "./polish";

describe("polish 목업", () => {
  it("말투마다 세 안과 고친 점 한 줄을 돌려줘요", async () => {
    vi.useFakeTimers();
    for (const t of TONES) {
      const p = polish("아무 문구", t.id);
      await vi.runAllTimersAsync();
      const r = await p;
      expect(r.options).toHaveLength(OPTION_LABELS.length);
      expect(r.note).not.toContain("\n");
      for (const s of [...r.options, r.note]) expect(s).not.toContain("—");
    }
    vi.useRealTimers();
  });

  it("버튼 말투는 2~8자예요", async () => {
    vi.useFakeTimers();
    const p = polish("저장하기", "button");
    await vi.runAllTimersAsync();
    for (const s of (await p).options) expect(s.replace(/\s/g, "").length).toBeGreaterThanOrEqual(2), expect(s.replace(/\s/g, "").length).toBeLessThanOrEqual(8);
    vi.useRealTimers();
  });

  it("빈 문구는 거절해요", async () => {
    vi.useFakeTimers();
    const p = polish("  ", "screen").catch((e: Error) => e.message);
    await vi.runAllTimersAsync();
    expect(await p).toBe("empty");
    vi.useRealTimers();
  });

  it("지시문에 말투 규칙과 원문이 들어가요", () => {
    const s = buildPrompt("안녕", "hapsyo");
    expect(s).toContain("합쇼체");
    expect(s.endsWith("안녕")).toBe(true);
    expect(s).not.toContain("—");
  });
});
