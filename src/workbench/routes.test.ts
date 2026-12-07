import { describe, expect, it } from "vitest";
import { LANES, parseRoute } from "./routes";

describe("작업대 주소", () => {
  it("입구와 길 넷을 읽어요", () => {
    expect(parseRoute("/app")?.kind).toBe("entry");
    expect(parseRoute("/app/")?.kind).toBe("entry");
    for (const l of LANES) {
      const r = parseRoute(`/app/${l.id}`);
      expect(r?.kind === "lane" && r.lane.id).toBe(l.id);
    }
  });
  it("모르는 주소는 null", () => {
    expect(parseRoute("/app/nope")).toBeNull();
    expect(parseRoute("/app/check/x")).toBeNull();
    expect(parseRoute("/")).toBeNull();
  });
  it("길마다 판 셋과 단계 셋", () => {
    for (const l of LANES) {
      expect(l.panes).toHaveLength(3);
      expect(l.steps).toHaveLength(3);
    }
  });
});
