import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, fixSource, lintSource } from "./lint.ts";
import type { LintConfig } from "./types.ts";

// 다른 앱 폴더를 가리키는 설정(M4): 토큰은 앱의 :root 에서 읽어요
const root = mkdtempSync(join(tmpdir(), "ds-app-"));
mkdirSync(join(root, "src"));
writeFileSync(join(root, "src/app.css"), ":root{--gold:#d7b77e;--gold-rgb:215 183 126;--bg:#0b0917;--ink:#f0e9db}");
const app = (extra: Partial<LintConfig> = {}): LintConfig => ({
  ...DEFAULT_CONFIG,
  root,
  tokensCss: ["src/app.css"],
  tokenTheme: "dark",
  channelSuffix: "-rgb",
  typeScale: [11, 12, 13, 14, 16],
  minTextPx: 9,
  spaceStep: 2,
  spaceAllow: [1],
  extensions: [".css", ".js"],
  ...extra,
});
const ids = (file: string, src: string, cfg = app()) => lintSource(file, src, cfg).map((v) => v.ruleId);
const fix = (file: string, src: string, cfg = app()) => fixSource(file, src, cfg).text;

describe("앱 설정: 토큰", () => {
  it("앱 :root 의 색으로 고쳐요", () => {
    expect(fix("src/a.css", ".a{color:#d7b77e}")).toBe(".a{color:var(--gold)}");
  });
  it("알파 색은 채널 토큰으로 고쳐요", () => {
    expect(fix("src/a.css", ".a{border-color:rgba(215,183,126,.5)}")).toContain("rgb(var(--gold-rgb) / .5)");
  });
  it(":root 안의 토큰 정의는 검사하지 않아요", () => {
    expect(ids("src/b.css", ":root{--x:#123456}")).not.toContain("color/token-only");
  });
  it("일반 JS 의 색 문자열은 캔버스일 수 있어 자동으로 고치지 않아요", () => {
    const v = lintSource("src/c.js", "export const c = '#d7b77e'", app()).find((x) => x.ruleId === "color/token-only");
    expect(v).toBeDefined();
    expect(v?.fix).toBeUndefined();
  });
  it("설정이 다음 호출로 새지 않아요", () => {
    lintSource("src/a.css", ".a{color:#d7b77e}", app());
    expect(fixSource("src/x.tsx", `export const a = <div style={{ color: "#111111" }} />;`, DEFAULT_CONFIG).text).toContain("var(--text-default)");
  });
});

describe("앱 설정: 글자와 간격", () => {
  it("앱의 글자 단계에 맞춰요", () => {
    expect(ids("src/a.css", ".a{font-size:12px}")).not.toContain("type/scale");
    expect(ids("src/a.css", ".a{font-size:15px}")).toContain("type/scale");
    expect(fix("src/a.css", ".a{font-size:12.4px}")).toBe(".a{font-size:12px}");
  });
  it("간격은 앱의 단위(2px)로 보고, 1px 헤어라인은 허용해요", () => {
    expect(ids("src/a.css", ".a{margin:6px}")).not.toContain("space/scale");
    expect(ids("src/a.css", ".a{margin:7px}")).toContain("space/scale");
    expect(ids("src/a.css", ".a{margin:1px}")).not.toContain("space/scale");
  });
});

describe("앱 설정: 규칙 켜기와 끄기", () => {
  it("rules 로 끄면 나오지 않아요", () => {
    expect(ids("src/a.css", ".a{margin:7px}", app({ rules: { "space/scale": "off" } }))).not.toContain("space/scale");
  });
  it("ruleScopes 밖의 파일은 그 규칙을 건너뛰어요", () => {
    const cfg = app({ ruleScopes: { "copy/hapsyo": ["src/copy/**"] } });
    const s = "export const t = { a: '지금 바로 시작해요.' }";
    expect(ids("src/other.js", s, cfg)).not.toContain("copy/hapsyo");
  });
});

describe("앱 설정: 합쇼체", () => {
  it("copyTone 이 hapsyo 면 해요체 설명을 잡아요", () => {
    const cfg = app({ copyTone: "hapsyo" });
    expect(ids("src/copy.js", "export const t = { a: '오늘은 쉬어 가도 좋아요.' }", cfg)).toContain("copy/hapsyo");
    expect(ids("src/copy.js", "export const t = { a: '오늘은 쉬어 가도 좋습니다.' }", cfg)).not.toContain("copy/hapsyo");
  });
});

describe("앱 설정: 예외 세기", () => {
  const cfg = app({ reportSuppressed: true });
  it("ds-decor 줄은 예외로 따로 세요", () => {
    const out = lintSource("src/d.css", "/* ds-decor: 일러스트 */ .a{background:#ff00ff}", cfg);
    const hit = out.find((v) => v.ruleId === "color/token-only");
    expect(hit?.suppressed).toBe(true);
  });
  it("ds-allow-file 은 파일 전체를 예외로 세요", () => {
    const out = lintSource("src/e.js", "// ds-allow-file color/token-only: 캔버스\nexport const a = '#ff00ff', b = '#00ffff'", cfg);
    const hits = out.filter((v) => v.ruleId === "color/token-only");
    expect(hits.length).toBe(2);
    expect(hits.every((v) => v.suppressed)).toBe(true);
  });
  it("예외 표시가 없으면 보고하지 않을 때 결과에서 빠져요", () => {
    const out = lintSource("src/e.js", "// ds-allow-file color/token-only: 캔버스\nexport const a = '#ff00ff'", app());
    expect(out.filter((v) => v.ruleId === "color/token-only")).toEqual([]);
  });
});
