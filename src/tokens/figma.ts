// M6 Figma 연결. 다이얼을 Figma 변수로 내보내고, Figma 변수를 읽어 다이얼로 되돌린다.
// Figma 쪽 실행은 Figma MCP 의 use_figma(Plugin API)로 한다. 여기서는 명세와 실행할 스크립트만 만든다.
import { ACCENT_STEPS, MOTION_META, NEUTRALS, NEUTRAL_STEPS, NUMBER_STEPS, PAIRINGS, SPACE_SCALE, TYPE_STEPS, accentScale, buildTokens, dialsToQuery, hueOf, neutralScale, type Density, type Dials, type Motion, type Pairing } from "./engine.ts";

export const FIGMA_PRIMITIVE = "하네스 원시";
export const FIGMA_SEMANTIC = "하네스 시맨틱";
export const FIGMA_MODES = { light: "밝게", dark: "어둡게" } as const;

export type FigmaValue = string | number | { alias: string };
export type FigmaVar = { name: string; type: "COLOR" | "FLOAT" | "STRING"; scopes: string[]; css: string; values: Record<string, FigmaValue> };
export type FigmaCollection = { name: string; modes: string[]; vars: FigmaVar[] };
export type FigmaSpec = { version: 1; query: string; collections: FigmaCollection[] };

const px = (v: string) => Number.parseFloat(v);
// Figma 글꼴 변수에는 실제 글꼴 이름이 들어가야 해요. 라틴 글꼴을 적고, 한글은 Figma 가 Pretendard 로 받쳐요
export const FIGMA_FONT: Record<Pairing, string> = { pretendard: "Pretendard", geist: "Geist", manrope: "Manrope" };

// 시맨틱 변수: Figma 이름, CSS 변수, 쓰는 자리
const SEMANTIC: [string, string, string[]][] = [
  ...["canvas", "raised", "sunken", "inverse"].map((k): [string, string, string[]] => [`surface/${k}`, `--surface-${k}`, ["FRAME_FILL", "SHAPE_FILL"]]),
  ...["default", "muted", "subtle", "inverse"].map((k): [string, string, string[]] => [`text/${k}`, `--text-${k}`, ["TEXT_FILL"]]),
  ...["default", "strong"].map((k): [string, string, string[]] => [`line/${k}`, `--line-${k}`, ["STROKE_COLOR"]]),
  ...["default", "on", "text", "soft"].map((k): [string, string, string[]] => [`accent/${k}`, `--accent-${k}`, ["ALL_FILLS", "STROKE_COLOR"]]),
  ...["up", "down", "up-text", "down-text"].map((k): [string, string, string[]] => [`trend/${k}`, `--trend-${k}`, ["ALL_FILLS", "STROKE_COLOR"]]),
  ...["positive", "negative", "warning"].map((k): [string, string, string[]] => [`status/${k}`, `--status-${k}`, ["ALL_FILLS", "STROKE_COLOR"]]),
  ...[1, 2, 3, 4, 5, 6].map((i): [string, string, string[]] => [`series/${i}`, `--series-${i}`, ["ALL_FILLS", "STROKE_COLOR"]]),
];

/** 지금 다이얼을 Figma 변수 명세로 */
export function toFigmaSpec(d: Dials): FigmaSpec {
  const light = buildTokens({ ...d, theme: "light" });
  const dark = buildTokens({ ...d, theme: "dark" });
  const v = light.vars;
  const one = (x: FigmaValue) => ({ [FIGMA_MODES.light]: x });

  // 색 램프는 밝기와 상관없이 같다. 그래서 시맨틱 두 모드가 같은 원시 색을 가리킬 수 있다
  const prim: FigmaVar[] = [
    ...ACCENT_STEPS.map((s, i): FigmaVar => ({ name: `color/accent/${s}`, type: "COLOR", scopes: [], css: `--accent-${s}`, values: one(light.accent[i]) })),
    ...NEUTRAL_STEPS.map((s, i): FigmaVar => ({ name: `color/neutral/${s}`, type: "COLOR", scopes: [], css: `--neutral-${s}`, values: one(light.neutral[i]) })),
    ...SPACE_SCALE.map((_, i): FigmaVar => ({ name: `space/${i + 1}`, type: "FLOAT", scopes: ["GAP"], css: `--space-${i + 1}`, values: one(px(v[`--space-${i + 1}`])) })),
    ...["1", "2", "3", "4"].map((k): FigmaVar => ({ name: `radius/${k}`, type: "FLOAT", scopes: ["CORNER_RADIUS"], css: `--radius-${k}`, values: one(px(v[`--radius-${k}`])) })),
    ...TYPE_STEPS.map((s): FigmaVar => ({ name: `font-size/${s.name}`, type: "FLOAT", scopes: ["FONT_SIZE"], css: `--text-${s.name}`, values: one(px(v[`--text-${s.name}`])) })),
    ...NUMBER_STEPS.map((s): FigmaVar => ({ name: `number/${s.name}`, type: "FLOAT", scopes: ["FONT_SIZE"], css: `--number-${s.name}`, values: one(px(v[`--number-${s.name}`])) })),
    { name: "font/body", type: "STRING", scopes: ["FONT_FAMILY"], css: "--font-body", values: one(FIGMA_FONT[d.pairing]) },
    ...["1", "2", "3"].map((k): FigmaVar => ({ name: `motion/duration-${k}`, type: "FLOAT", scopes: [], css: `--duration-${k}`, values: one(px(v[`--duration-${k}`])) })),
  ];

  const ref = (hex: string): FigmaValue => {
    const a = light.accent.indexOf(hex);
    if (a >= 0) return { alias: `color/accent/${ACCENT_STEPS[a]}` };
    const n = light.neutral.indexOf(hex);
    if (n >= 0) return { alias: `color/neutral/${NEUTRAL_STEPS[n]}` };
    return hex;
  };
  const sem: FigmaVar[] = SEMANTIC.map(([name, css, scopes]) => ({
    name,
    type: "COLOR",
    scopes,
    css,
    values: { [FIGMA_MODES.light]: ref(light.vars[css]), [FIGMA_MODES.dark]: ref(dark.vars[css]) },
  }));

  return {
    version: 1,
    query: dialsToQuery(d),
    collections: [
      { name: FIGMA_PRIMITIVE, modes: [FIGMA_MODES.light], vars: prim },
      { name: FIGMA_SEMANTIC, modes: [FIGMA_MODES.light, FIGMA_MODES.dark], vars: sem },
    ],
  };
}

/** 명세를 한 모드의 「이름 → 값」으로 편다. 별칭은 끝까지 따라간다. 시험과 받기 확인에 쓴다 */
export function flattenSpec(spec: FigmaSpec, mode: string = FIGMA_MODES.light): Record<string, string | number> {
  const byName = new Map(spec.collections.flatMap((c) => c.vars.map((v) => [v.name, { v, c }] as const)));
  const resolve = (name: string, depth = 0): string | number => {
    const hit = byName.get(name);
    if (!hit || depth > 8) throw new Error(`없는 변수: ${name}`);
    const m = hit.c.modes.includes(mode) ? mode : hit.c.modes[0];
    const val = hit.v.values[m];
    return typeof val === "object" ? resolve(val.alias, depth + 1) : val;
  };
  return Object.fromEntries([...byName.keys()].map((n) => [n, resolve(n)]));
}

const closest = <T,>(items: readonly T[], score: (t: T) => number): T => items.reduce((a, b) => (score(b) < score(a) ? b : a));
const hexDist = (a: string, b: string) => {
  const n = (h: string) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a.toLowerCase()), n(b.toLowerCase())];
  return x.reduce((s, c, i) => s + Math.abs(c - y[i]), 0);
};

/**
 * Figma 에서 읽은 값(밝게 모드, 별칭을 푼 값)으로 다이얼을 되살린다.
 * 바탕, 등락색, 둘째 색, 테마는 Figma 변수에 없으니 base 를 그대로 둔다.
 */
export function dialsFromFigma(values: Record<string, string | number>, base: Dials): Dials {
  const str = (k: string) => String(values[k] ?? "");
  const num = (k: string) => Number(values[k]);
  const out: Dials = { ...base };

  // 색상각: 500 단계에서 짐작하고, 램프 전체가 맞는 각을 근처에서 찾는다
  const a500 = str("color/accent/500");
  if (a500) {
    const guess = hueOf(a500);
    const want = ACCENT_STEPS.map((s) => str(`color/accent/${s}`).toLowerCase());
    let best = guess;
    let bestScore = Infinity;
    for (let dh = -4; dh <= 4; dh++) {
      const h = (guess + dh + 360) % 360;
      const ramp = accentScale(h);
      const score = ramp.reduce((s, hex, i) => s + hexDist(hex, want[i] || hex), 0);
      if (score < bestScore) [best, bestScore] = [h, score];
    }
    out.hue = best;
  }
  const n500 = str("color/neutral/500");
  if (n500) out.neutral = closest(NEUTRALS, (t) => hexDist(neutralScale(t)[NEUTRAL_STEPS.indexOf(500)], n500));
  if (values["radius/2"] !== undefined) out.radius = Math.round(num("radius/2"));
  if (values["number/md"] !== undefined) out.scale = Math.round((num("number/md") / NUMBER_STEPS[1].px) * 100);
  if (values["space/4"] !== undefined) {
    const mult: Record<Density, number> = { compact: 0.875, regular: 1, airy: 1.125 };
    out.density = closest(Object.keys(mult) as Density[], (k) => Math.abs(mult[k] * SPACE_SCALE[3] - num("space/4")));
  }
  const font = str("font/body").toLowerCase();
  if (font) out.pairing = PAIRINGS.find((p) => font.startsWith(FIGMA_FONT[p].toLowerCase())) ?? out.pairing;
  if (values["motion/duration-2"] !== undefined) out.motion = closest(Object.keys(MOTION_META) as Motion[], (k) => Math.abs(MOTION_META[k].d2 - num("motion/duration-2")));

  // 브랜드 색: 램프에서 나온 값이면 비우고, 아니면 그 색을 쓴다
  const accent = str("accent/default").toLowerCase();
  if (accent) {
    const fromRamp = buildTokens({ ...out, primary: null, theme: "light" }).vars["--accent-default"].toLowerCase();
    out.primary = accent === fromRamp ? null : accent;
  }
  return out;
}

// ---------- Figma 안에서 돌릴 스크립트 (use_figma) ----------

/** 명세를 Figma 변수로 넣는 스크립트. 이름이 같으면 고쳐 쓰고, 없으면 만든다. 여러 번 돌려도 된다 */
export function figmaPushScript(spec: FigmaSpec): string {
  return `const spec = ${JSON.stringify(spec)};
const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const existing = await figma.variables.getLocalVariableCollectionsAsync();
const all = await figma.variables.getLocalVariablesAsync();
const byName = new Map();
const later = [];
const report = { collections: [], created: 0, updated: 0, splitModes: [] };
const upsert = (col, v) => {
  let variable = all.find((x) => x.name === v.name && x.variableCollectionId === col.id);
  if (!variable) { variable = figma.variables.createVariable(v.name, col, v.type); report.created++; } else report.updated++;
  variable.scopes = v.scopes;
  variable.setVariableCodeSyntax("WEB", "var(" + v.css + ")");
  return variable;
};
const collection = (name) => existing.find((x) => x.name === name) ?? figma.variables.createVariableCollection(name);
for (const c of spec.collections) {
  const col = collection(c.name);
  col.renameMode(col.modes[0].modeId, c.modes[0]);
  const modeIds = { [c.modes[0]]: col.modes[0].modeId };
  for (const name of c.modes.slice(1)) {
    let m = col.modes.find((x) => x.name === name);
    if (!m) { try { col.addMode(name); m = col.modes.find((x) => x.name === name); } catch (e) { m = null; } }
    if (m) { modeIds[name] = m.modeId; continue; }
    // 무료 플랜은 컬렉션마다 모드가 하나라서, 남은 모드는 「컬렉션 이름 + 모드 이름」 컬렉션으로 따로 둔다
    const side = collection(c.name + " " + name);
    side.renameMode(side.modes[0].modeId, name);
    for (const v of c.vars) later.push({ variable: upsert(side, v), v, mode: name, modeId: side.modes[0].modeId });
    report.splitModes.push(side.name);
    report.collections.push({ id: side.id, name: side.name, modes: [name], vars: c.vars.length });
  }
  for (const v of c.vars) {
    const variable = upsert(col, v);
    byName.set(v.name, variable);
    for (const [mode, modeId] of Object.entries(modeIds)) later.push({ variable, v, mode, modeId });
  }
  report.collections.push({ id: col.id, name: c.name, modes: col.modes.map((m) => m.name), vars: c.vars.length });
}
for (const { variable, v, mode, modeId } of later) {
  const val = v.values[mode];
  if (val === undefined) continue;
  if (typeof val === "object") variable.setValueForMode(modeId, figma.variables.createVariableAlias(byName.get(val.alias)));
  else variable.setValueForMode(modeId, v.type === "COLOR" ? hex(val) : val);
}
return report;`;
}

/** 하네스 변수를 읽어 오는 스크립트. 모드 이름을 주면 그 모드, 별칭은 끝까지 풀어 돌려준다 */
export const figmaPullScript = (mode: string = FIGMA_MODES.light) => `const names = ${JSON.stringify([FIGMA_PRIMITIVE, FIGMA_SEMANTIC])};
const want = ${JSON.stringify(mode)};
const cols = (await figma.variables.getLocalVariableCollectionsAsync()).filter((c) => names.includes(c.name));
const two = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
const toHex = (c) => "#" + two(c.r) + two(c.g) + two(c.b);
const colById = new Map(cols.map((c) => [c.id, c]));
const modeFor = (c) => (c.modes.find((m) => m.name === want) ?? c.modes[0]).modeId;
const read = async (variable, depth) => {
  const col = colById.get(variable.variableCollectionId);
  const val = variable.valuesByMode[col ? modeFor(col) : Object.keys(variable.valuesByMode)[0]];
  if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") {
    if (depth > 8) return null;
    const next = await figma.variables.getVariableByIdAsync(val.id);
    return next ? read(next, depth + 1) : null;
  }
  return variable.resolvedType === "COLOR" ? toHex(val) : val;
};
const values = {};
for (const c of cols) for (const id of c.variableIds) {
  const variable = await figma.variables.getVariableByIdAsync(id);
  if (variable) values[variable.name] = await read(variable, 0);
}
return { collections: cols.map((c) => c.name), count: Object.keys(values).length, values };`;
