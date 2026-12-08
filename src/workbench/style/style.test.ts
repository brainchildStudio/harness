import { describe, expect, it } from "vitest";
import { EXPORTS, exportText } from "@/tokens/export";
import { APP_DIALS, PRESETS, dialsToQuery, parseDials, presetDials, type Dials } from "@/tokens/engine";
import { exportFiles, figmaPlan } from "./exports";
import { follow, startTrail } from "./trail";

const custom: Dials = { ...presetDials(PRESETS[1]!), hue: 150, radius: 3, scale: 118, pairing: "manrope", theme: "dark" };
const samples: Dials[] = [...PRESETS.map((p) => presetDials(p)), APP_DIALS, custom];

describe("스타일 작업대 내보내기", () => {
  it("같은 다이얼이면 쇼케이스 내보내기와 한 글자도 다르지 않아요", () => {
    for (const d of samples) {
      for (const f of exportFiles(d)) expect(f.text).toBe(exportText(f.kind, d));
    }
  });
  it("주소를 거쳐 다시 읽은 다이얼로도 같은 파일이 나와요(새로고침 뒤에도 같은 값)", () => {
    for (const d of samples) {
      const back = parseDials(new URLSearchParams(dialsToQuery(d)));
      for (const e of EXPORTS) expect(exportFiles(back).find((f) => f.kind === e.kind)?.text).toBe(exportText(e.kind, d));
    }
  });
  it("Figma 명세의 변수 수가 0 이 아니고 주소가 다이얼을 담아요", () => {
    const p = figmaPlan(custom);
    expect(p.vars).toBeGreaterThan(50);
    expect(p.command).toContain("hue=150");
  });
});

describe("되돌리기 기록 따라가기", () => {
  const a = APP_DIALS;
  const b = { ...a, radius: a.radius + 4 };
  const c = { ...b, scale: b.scale + 6 };
  it("새 변경은 쌓고, 이미 있는 값으로 가면 자리만 옮겨요", () => {
    let t = startTrail(a);
    t = follow(t, b, 1000);
    t = follow(t, c, 5000);
    expect(t.steps).toHaveLength(3);
    expect(t.at).toBe(2);
    t = follow(t, b, 6000);
    expect(t.at).toBe(1);
    t = follow(t, a, 7000);
    expect(t.at).toBe(0);
    t = follow(t, c, 8000);
    expect(t.at).toBe(2);
  });
  it("짧은 간격으로 잇달아 오는 변경은 한 단계로 묶어요", () => {
    let t = startTrail(a);
    t = follow(t, { ...a, radius: 9 }, 1000);
    t = follow(t, { ...a, radius: 10 }, 1100);
    expect(t.steps).toHaveLength(2);
    expect(t.steps[1]!.label).toBe("모서리 10px");
  });
  it("되돌린 뒤 새로 바꾸면 다시하기 칸은 버려요", () => {
    let t = startTrail(a);
    t = follow(t, b, 1000);
    t = follow(t, c, 5000);
    t = follow(t, a, 6000);
    t = follow(t, { ...a, hue: 10 }, 9000);
    expect(t.steps).toHaveLength(2);
  });
});
