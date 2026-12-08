import { describe, expect, it } from "vitest";
import { widgets, components } from "@/catalog";
import { ICON_SECTIONS } from "@/icons/Icons";
import { TOKEN_SECTIONS } from "@/showcase/TokenBoards";
import { ICON_PARTS, TOKEN_PARTS, assetKey, entriesOf, parseAsset } from "./assets";

describe("에셋 주소", () => {
  it("쇼케이스의 절 목록과 같아요", () => {
    expect(ICON_PARTS.map((p) => [p.slug, p.label])).toEqual(ICON_SECTIONS.map((s) => [s.slug, s.label]));
    expect(TOKEN_PARTS.map((p) => [p.slug, p.label])).toEqual(TOKEN_SECTIONS.map((s) => [s.slug, s.label]));
  });
  it("위젯 39개와 컴포넌트 75개가 모두 주소로 돌아와요", () => {
    for (const e of widgets) expect(parseAsset(assetKey({ kind: "widgets", group: e.domain, id: e.id }))?.kind).toBe("widgets");
    for (const e of components) expect(entriesOf(parseAsset(assetKey({ kind: "components", group: e.domain, id: e.id }))!)).toEqual([e]);
    expect(widgets).toHaveLength(39);
    expect(components).toHaveLength(75);
  });
  it("모르는 값은 null", () => {
    expect(parseAsset("widget.nope.nope")).toBeNull();
    expect(parseAsset("icons.nope")).toBeNull();
    expect(parseAsset(null)).toBeNull();
  });
});
