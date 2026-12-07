// 다이얼 -> 원시 -> 시맨틱 -> 컴포넌트 토큰. 결과는 CSS 변수 맵과 대비 보정 기록.
// 포트폴리오 스튜디오의 엔진을 금융 제품용으로 다시 맞춘 것: 고딕 글꼴 쌍, 등락색, 시리즈 색, 숫자 크기, 터치 높이.
import { AA_TEXT, contrast, hexToOklch, oklchToHex } from "./color.ts";

export type Neutral = "cool" | "neutral" | "warm";
export type Pairing = "pretendard" | "geist" | "manrope";
export type Density = "compact" | "regular" | "airy";
export type Motion = "off" | "calm" | "lively";
export type Theme = "light" | "dark";
export type Paper = "tint" | "white" | "ink";
export type Trend = "kr" | "global";
export type Finish = "flat" | "glass";

export type Dials = {
  hue: number; // 0..360. 브랜드 색 램프의 색상각
  primary: string | null; // 프리셋의 브랜드 색(hex). 있으면 램프 대신 accent.default 가 된다
  secondary: string | null; // 프리셋의 둘째 색(hex). 없으면 accent 와 같다
  neutral: Neutral; // 중성색 온도
  paper: Paper; // 밝은 테마의 바탕. tint 는 연한 회색 바탕 + 흰 카드, white 는 순백 + 선, ink 는 white 에 셸(상단 바와 시트 바깥)만 어둡게
  pairing: Pairing;
  radius: number; // 0..20. 버튼 기준 값, 카드는 두 배
  scale: number; // 90..130. 큰 숫자 크기(%)
  density: Density;
  motion: Motion;
  theme: Theme;
  finish: Finish; // 면의 결. flat 은 불투명한 면과 선, glass 는 반투명 층에 안쪽 가는 선과 위에서 받는 빛
  trend: Trend; // 등락색. kr 은 상승 빨강 하락 파랑, global 은 상승 초록 하락 빨강
};

export const NEUTRALS: Neutral[] = ["cool", "neutral", "warm"];
export const PAIRINGS: Pairing[] = ["pretendard", "geist", "manrope"];
export const DENSITIES: Density[] = ["compact", "regular", "airy"];
export const MOTIONS: Motion[] = ["off", "calm", "lively"];
export const THEMES: Theme[] = ["light", "dark"];
export const PAPERS: Paper[] = ["tint", "white", "ink"];
export const TRENDS: Trend[] = ["kr", "global"];
export const FINISHES: Finish[] = ["flat", "glass"];

export const RADIUS_MAX = 20;
export const SCALE_MIN = 90;
export const SCALE_MAX = 130;

// 프리셋 밑바탕. 브랜드 색 없이 램프만 쓰고 보정이 0건이라 테스트의 기준점이다.
export const PRESET_BASE: Dials = {
  hue: 262,
  primary: null,
  secondary: null,
  neutral: "cool",
  paper: "tint",
  pairing: "pretendard",
  radius: 12,
  scale: 100,
  density: "regular",
  motion: "calm",
  theme: "light",
  finish: "flat",
  trend: "kr",
};

// 한글은 어떤 쌍에서도 Pretendard 가 받는다. 라틴만 1순위 글꼴이 다르다.
const HANGUL_STACK = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', system-ui, sans-serif";
export const PAIRING_META: Record<Pairing, { label: string; note: string; stack: string; weight: number; tracking: string }> = {
  pretendard: { label: "Pretendard", note: "기본, 한글과 숫자가 한 결", stack: HANGUL_STACK, weight: 700, tracking: "-0.02em" },
  geist: { label: "Geist + Pretendard", note: "라틴은 Geist, 한글은 Pretendard", stack: `'Geist Variable', ${HANGUL_STACK}`, weight: 600, tracking: "-0.025em" },
  manrope: { label: "Manrope + Pretendard", note: "둥근 숫자, 한글은 Pretendard", stack: `'Manrope Variable', ${HANGUL_STACK}`, weight: 700, tracking: "-0.02em" },
};

// ---------- 원시 층 ----------

export const ACCENT_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export const ACCENT_L = [0.975, 0.94, 0.88, 0.8, 0.71, 0.62, 0.55, 0.47, 0.39, 0.31, 0.24];
export const ACCENT_C = [0.02, 0.05, 0.1, 0.15, 0.19, 0.22, 0.22, 0.2, 0.16, 0.12, 0.08];

export function accentScale(hue: number): string[] {
  return ACCENT_STEPS.map((_, i) => oklchToHex({ l: ACCENT_L[i], c: ACCENT_C[i], h: hue }));
}

export const NEUTRAL_STEPS = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 1000] as const;
const NEUTRAL_L = [0.995, 0.968, 0.94, 0.9, 0.82, 0.72, 0.62, 0.53, 0.44, 0.36, 0.29, 0.225, 0.165];
const NEUTRAL_TEMP: Record<Neutral, { h: number; c: number }> = {
  cool: { h: 255, c: 0.016 },
  neutral: { h: 0, c: 0 },
  warm: { h: 75, c: 0.014 },
};

export function neutralScale(temp: Neutral): string[] {
  const { h, c } = NEUTRAL_TEMP[temp];
  return NEUTRAL_STEPS.map((_, i) => {
    const edge = i === 0 || i === NEUTRAL_STEPS.length - 1 ? 0.5 : 1;
    return oklchToHex({ l: NEUTRAL_L[i], c: c * edge, h });
  });
}

// 본문 글자 하한은 고정, 큰 숫자 단계만 scale 로 벌린다 (hero 숫자는 CSS 에서 --num-scale 을 곱한다)
export const TYPE_STEPS = [
  { name: "xs", px: 12 },
  { name: "sm", px: 14 },
  { name: "base", px: 16 },
  { name: "lg", px: 18 },
  { name: "xl", px: 22 },
  { name: "2xl", px: 28 },
  { name: "3xl", px: 36 },
] as const;
export const NUMBER_STEPS = [
  { name: "sm", px: 24 },
  { name: "md", px: 30 },
  { name: "lg", px: 34 },
] as const;

const SPACE_MULT: Record<Density, number> = { compact: 0.875, regular: 1, airy: 1.125 };
export const SPACE_SCALE = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128] as const;
// 터치 높이는 어떤 밀도에서도 44 아래로 내려가지 않는다
export const TOUCH_MIN = 44;
const CONTROL_H: Record<Density, number> = { compact: 44, regular: 48, airy: 52 };
const ANT_CONTROL_H: Record<Density, number> = { compact: 44, regular: 44, airy: 48 };

export type MotionMeta = { d1: number; d2: number; d3: number; ease: string; emphasis: string; level: Motion; roll: number };
export const MOTION_META: Record<Motion, MotionMeta> = {
  off: { d1: 0, d2: 0, d3: 0, ease: "linear", emphasis: "linear", level: "off", roll: 0 },
  calm: { d1: 120, d2: 200, d3: 320, ease: "cubic-bezier(0.2, 0, 0, 1)", emphasis: "cubic-bezier(0.2, 0, 0, 1)", level: "calm", roll: 700 },
  lively: { d1: 160, d2: 320, d3: 560, ease: "cubic-bezier(0.2, 0, 0, 1)", emphasis: "cubic-bezier(0.34, 1.3, 0.64, 1)", level: "lively", roll: 1100 },
};

// ---------- 시맨틱 층 + 대비 보정 ----------

export type Fix = { token: string; from: string; to: string; reason: string };
export const NON_TEXT_MIN = 3;

export type Semantic = {
  /** shell 은 상단 바와 시트 바깥. 글자는 shell 끼리만 대비를 맞춰요(시트 안 canvas 와 따로) */
  surface: { canvas: string; raised: string; sunken: string; inverse: string; shell: string; shellRaised: string; shellActive: string };
  text: { default: string; muted: string; subtle: string; inverse: string; onShell: string; onShellMuted: string; onShellActive: string; onShellIcon: string };
  line: { default: string; strong: string; shell: string; shellStrong: string };
  accent: { default: string; on: string; text: string; soft: string; secondary: string; secondaryOn: string };
  /** 어두운 틀(셸) 위에서 읽히는 포인트 색. 프리셋의 보조색이 있으면 그것, 없으면 브랜드 색에서 밝기만 밀어 만들어요 */
  shell: { point: string; pointOn: string };
  trend: { up: string; down: string; upText: string; downText: string; upSoft: string; downSoft: string };
  status: { positive: string; negative: string; warning: string };
  series: { fill: string[]; text: string[] };
};

const idx = (steps: readonly number[], step: number) => steps.indexOf(step);

function walkForContrast(scale: string[], start: number, dir: 1 | -1, against: string[], min = AA_TEXT): number {
  let i = start;
  while (i >= 0 && i < scale.length) {
    if (against.every((bg) => contrast(scale[i], bg) >= min)) return i;
    i += dir;
  }
  return dir === 1 ? scale.length - 1 : 0;
}

// 밝기만 0.01 씩 밀어 모든 바탕에서 기준을 넘기는 첫 값. 색상과 chroma 는 그대로.
export function nudgeForContrast(hue: number, l: number, c: number, dir: 1 | -1, against: string[], min = AA_TEXT): string {
  let cur = l;
  for (let i = 0; i < 80; i++) {
    const hex = oklchToHex({ l: cur, c, h: hue });
    if (against.every((bg) => contrast(hex, bg) >= min)) return hex;
    cur = Math.min(0.99, Math.max(0.05, cur + dir * 0.01));
  }
  return oklchToHex({ l: dir === 1 ? 0.99 : 0.05, c, h: hue });
}

// 브랜드 색 위의 글자: 흰/먹 중 더 잘 보이는 쪽. 둘 다 AA 미만이면 브랜드 색 밝기를 민다
export function fitOnColor(hex: string, white: string, ink: string): { bg: string; on: string; moved: boolean } {
  const cw = contrast(white, hex);
  const ci = contrast(ink, hex);
  if (Math.max(cw, ci) >= AA_TEXT) return { bg: hex, on: cw >= ci ? white : ink, moved: false };
  const { l, c, h } = hexToOklch(hex);
  const bg = ci > cw ? nudgeForContrast(h, l, c, 1, [ink]) : nudgeForContrast(h, l, c, -1, [white]);
  return { bg, on: ci > cw ? ink : white, moved: true };
}

// 시리즈 색 6개: 브랜드 색상각에서 출발해 고르게 벌린다. 채움은 3:1, 글자는 4.5:1 을 바탕에서 넘긴다
const SERIES_OFFSET = [0, 150, 55, 215, 285, 330];
const SERIES_L = { light: 0.6, dark: 0.72 };
// 다크에서는 채도를 더 낮춰 막대와 점이 튀지 않고 차분히 놓이게 한다
const SERIES_C = { light: 0.13, dark: 0.085 };
// 유리 결은 범주색을 쨍하게: 채도를 올리고 어두운 면에서는 더 밝게. 색상각도 여섯이 고르게 벌어지게 따로 잡는다
// (기본 보라에서 보라, 노랑, 분홍, 초록, 하늘, 주황. 기본 간격은 끝의 셋이 파랑 쪽에 몰린다)
// 파랑에서 보라 사이는 밝으면 채도가 빠져서 그 구간만 밝기를 낮춘다
const VIVID_OFFSET = [0, 155, 55, 220, 285, 115];
const VIVID_L = { light: 0.6, dark: 0.79 };
const VIVID_C = { light: 0.2, dark: 0.175 };

export function buildSemantic(dials: Dials, accent: string[], neutral: string[]): { semantic: Semantic; fixes: Fix[] } {
  const fixes: Fix[] = [];
  const dark = dials.theme === "dark";
  const vivid = dials.finish === "glass";
  const n = (step: number) => neutral[idx(NEUTRAL_STEPS, step)];
  const a = (step: number) => accent[idx(ACCENT_STEPS, step)];

  const surface = dark
    ? { canvas: n(1000), raised: n(950), sunken: n(900), inverse: n(50) }
    : dials.paper === "white" || dials.paper === "ink"
      ? { canvas: "#ffffff", raised: "#ffffff", sunken: n(50), inverse: n(1000) }
      : { canvas: n(100), raised: "#ffffff", sunken: n(50), inverse: n(1000) };
  const textDefault = dark ? n(50) : n(1000);
  const textInverse = dark ? n(1000) : n(50);
  const line = dark ? { default: n(900), strong: n(700) } : { default: n(200), strong: n(400) };

  const toward: 1 | -1 = dark ? -1 : 1;
  const pick = (token: string, nominalStep: number, against: string[]) => {
    const start = idx(NEUTRAL_STEPS, nominalStep);
    const found = walkForContrast(neutral, start, toward, against);
    if (found !== start) fixes.push({ token, from: neutral[start], to: neutral[found], reason: "AA on surfaces" });
    return neutral[found];
  };
  const text = {
    default: textDefault,
    muted: pick("text.muted", dark ? 300 : 700, [surface.canvas, surface.raised, surface.sunken]),
    subtle: pick("text.subtle", dark ? 400 : 600, [surface.canvas, surface.raised]),
    inverse: textInverse,
  };

  // 셸: tint/white 는 canvas 와 같은 값(지금 모습 그대로). ink 는 거의 검정, 다크 테마는 canvas 보다 한 단계 더 어둡게
  const shellDark = dark || dials.paper === "ink";
  // 어두운 셸 값은 상단 바 실측값 그대로(중성색 온도와 상관없이 무채색)
  const shellSurface = shellDark
    ? { shell: "#0a0b0f", shellRaised: "#12141a", shellActive: "#f2f3f6" }
    : { shell: surface.canvas, shellRaised: surface.raised, shellActive: surface.inverse };
  const onShell = shellDark ? "#ffffff" : textDefault;
  let onShellMuted = shellDark ? "#a1a6b2" : text.muted;
  if (contrast(onShellMuted, shellSurface.shell) < AA_TEXT) {
    fixes.push({ token: "text.onShellMuted", from: onShellMuted, to: textDefault, reason: "AA on shell" });
    onShellMuted = textDefault;
  }
  const onShellIcon = shellDark ? "#cfd3dc" : onShellMuted;
  const onShellActive = shellDark ? "#0a0b0f" : textInverse;
  const shellLine = shellDark ? { shell: "#1d2028", shellStrong: "#303440" } : { shell: line.default, shellStrong: line.strong };

  const white = "#ffffff";
  const ink = neutral[neutral.length - 1];
  let on = dark ? ink : white;
  const accentStep = idx(ACCENT_STEPS, dark ? 400 : 600);
  const accentDir: 1 | -1 = dark ? 1 : -1;
  let accentDefault = a(ACCENT_STEPS[accentStep]);
  if (!dials.primary && contrast(on, accentDefault) < AA_TEXT) {
    const fixed = nudgeForContrast(dials.hue, ACCENT_L[accentStep], ACCENT_C[accentStep], accentDir, [on]);
    fixes.push({ token: "accent.default", from: accentDefault, to: fixed, reason: "AA for text on accent" });
    accentDefault = fixed;
  }
  if (dials.primary) {
    const fit = fitOnColor(dials.primary, white, ink);
    accentDefault = fit.bg;
    on = fit.on;
    if (fit.moved) fixes.push({ token: "accent.default", from: dials.primary, to: fit.bg, reason: "AA for text on accent" });
    // 먹 버튼이 어두운 바탕에 묻히면 글자색으로 뒤집는다
    if (dark && contrast(accentDefault, surface.canvas) < NON_TEXT_MIN) {
      fixes.push({ token: "accent.default", from: accentDefault, to: textDefault, reason: "visible on canvas" });
      accentDefault = textDefault;
      on = textInverse;
    }
  }

  // 유리 결의 어두운 면에서는 옅은 브랜드 판도 불투명한 진한 색 대신, 면 위에 브랜드 색을 얇게 얹은 값
  const soft = dark ? (dials.finish === "glass" ? mix(accentDefault, surface.raised, 0.22) : a(950)) : a(50);
  const textStep = idx(ACCENT_STEPS, dark ? 300 : 600);
  const textAgainst = [surface.canvas, surface.raised, soft];
  let accentText = a(ACCENT_STEPS[textStep]);
  if (!textAgainst.every((bg) => contrast(accentText, bg) >= AA_TEXT)) {
    const fixed = nudgeForContrast(dials.hue, ACCENT_L[textStep], ACCENT_C[textStep], accentDir, textAgainst);
    fixes.push({ token: "accent.text", from: accentText, to: fixed, reason: "AA on surfaces" });
    accentText = fixed;
  }
  // 프리셋에서 브랜드 색이 먹색이면 accent.text 도 먹색 쪽을 쓰는 편이 읽기 쉽지만, 램프 색을 지켜 브랜드 결을 남긴다

  let secondary = accentDefault;
  let secondaryOn = on;
  if (dials.secondary) {
    const fit = fitOnColor(dials.secondary, white, ink);
    secondary = fit.bg;
    secondaryOn = fit.on;
    if (fit.moved) fixes.push({ token: "accent.secondary", from: dials.secondary, to: fit.bg, reason: "AA for text on secondary" });
  }

  // 등락색: 한국식은 상승 빨강 하락 파랑, 글로벌은 상승 초록 하락 빨강
  const upHue = dials.trend === "kr" ? 25 : 150;
  const downHue = dials.trend === "kr" ? 255 : 25;
  const trendL = dark ? 0.72 : 0.6;
  const trendHex = (h: number) => oklchToHex({ l: trendL, c: 0.2, h });
  // 어두운 유리에서는 회색 면에 섞으면 탁해져서, 같은 색상각의 짙고 맑은 색을 따로 뽑는다
  const softOf = (hex: string, h: number) => (dark && vivid ? oklchToHex({ l: 0.3, c: 0.1, h }) : mix(hex, surface.raised, dark ? 0.2 : 0.1));
  const up = trendHex(upHue);
  const down = trendHex(downHue);
  const upSoft = softOf(up, upHue);
  const downSoft = softOf(down, downHue);
  const fitTrendText = (token: string, hex: string, h: number, soft: string) => {
    const against = [surface.canvas, surface.raised, soft];
    if (against.every((bg) => contrast(hex, bg) >= AA_TEXT)) return hex;
    const o = hexToOklch(hex);
    const fixed = nudgeForContrast(h, o.l, o.c, dark ? 1 : -1, against);
    fixes.push({ token, from: hex, to: fixed, reason: "AA on surfaces" });
    return fixed;
  };
  const upText = fitTrendText("trend.up-text", up, upHue, upSoft);
  const downText = fitTrendText("trend.down-text", down, downHue, downSoft);

  // 상태색(고정 의미): 긍정·부정·주의. 등락색과 따로 둔다
  const status = {
    positive: oklchToHex({ l: dark ? (vivid ? 0.82 : 0.76) : 0.52, c: vivid ? 0.21 : 0.15, h: 150 }),
    negative: oklchToHex({ l: dark ? 0.72 : 0.55, c: vivid ? 0.22 : 0.19, h: 25 }),
    warning: oklchToHex({ l: dark ? (vivid ? 0.84 : 0.8) : 0.5, c: vivid ? 0.17 : 0.13, h: vivid ? 80 : 70 }),
  };
  for (const k of ["positive", "negative", "warning"] as const) {
    if (contrast(status[k], surface.raised) < AA_TEXT) {
      const o = hexToOklch(status[k]);
      const fixed = nudgeForContrast(o.h, o.l, o.c, dark ? 1 : -1, [surface.raised, surface.canvas]);
      fixes.push({ token: `status.${k}`, from: status[k], to: fixed, reason: "AA on surfaces" });
      status[k] = fixed;
    }
  }

  const sl = vivid ? (dark ? VIVID_L.dark : VIVID_L.light) : dark ? SERIES_L.dark : SERIES_L.light;
  const sc = vivid ? (dark ? VIVID_C.dark : VIVID_C.light) : dark ? SERIES_C.dark : SERIES_C.light;
  const seriesFill: string[] = [];
  const seriesText: string[] = [];
  (vivid ? VIVID_OFFSET : SERIES_OFFSET).forEach((off, i) => {
    const h = (dials.hue + off) % 360;
    const deep = vivid && dark && h >= 250 && h <= 320 ? 0.1 : 0;
    let fill = oklchToHex({ l: sl - deep, c: sc + deep * 0.3, h });
    if (contrast(fill, surface.raised) < NON_TEXT_MIN) {
      const o = hexToOklch(fill);
      const fixed = nudgeForContrast(h, o.l, o.c, dark ? 1 : -1, [surface.raised], NON_TEXT_MIN);
      fixes.push({ token: `series.${i + 1}`, from: fill, to: fixed, reason: "3:1 on raised" });
      fill = fixed;
    }
    seriesFill.push(fill);
    const o = hexToOklch(fill);
    seriesText.push(contrast(fill, surface.raised) >= AA_TEXT ? fill : nudgeForContrast(h, o.l, o.c, dark ? 1 : -1, [surface.raised, surface.canvas]));
  });

  // 틀 위 포인트 색: 보조색, 없으면 브랜드 색. 틀 바탕에서 글자 기준(4.5:1)을 넘기도록 밝기만 민다
  const pointSrc = dials.secondary ?? dials.primary ?? accentDefault;
  const po = hexToOklch(pointSrc);
  const point = nudgeForContrast(po.h, po.l, po.c, shellDark ? 1 : -1, [shellSurface.shell, shellSurface.shellRaised]);
  const pointOn = fitOnColor(point, "#ffffff", shellSurface.shell).on;

  return {
    semantic: {
      surface: { ...surface, ...shellSurface },
      text: { ...text, onShell, onShellMuted, onShellActive, onShellIcon },
      line: { ...line, ...shellLine },
      accent: { default: accentDefault, on, text: accentText, soft, secondary, secondaryOn },
      shell: { point, pointOn },
      trend: { up, down, upText, downText, upSoft, downSoft },
      status,
      series: { fill: seriesFill, text: seriesText },
    },
    fixes,
  };
}

// sRGB 에서 hex 두 개를 비율로 섞는다 (t 가 a 의 비율)
export function mix(a: string, b: string, t: number): string {
  const p = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [ar, ag, ab] = p(a);
  const [br, bg, bb] = p(b);
  const c = (x: number, y: number) => Math.round(x * t + y * (1 - t)).toString(16).padStart(2, "0");
  return `#${c(ar, br)}${c(ag, bg)}${c(ab, bb)}`;
}

// ---------- 전체 빌드 ----------

export type Tokens = {
  dials: Dials;
  accent: string[];
  neutral: string[];
  semantic: Semantic;
  fixes: Fix[];
  vars: Record<string, string>;
  motion: MotionMeta;
};

const round = (v: number) => Math.round(v * 100) / 100;

export function buildTokens(dials: Dials): Tokens {
  const accent = accentScale(dials.hue);
  const neutral = neutralScale(dials.neutral);
  const { semantic, fixes } = buildSemantic(dials, accent, neutral);
  const pair = PAIRING_META[dials.pairing];
  const mult = SPACE_MULT[dials.density];
  const m = MOTION_META[dials.motion];
  const r = dials.radius;
  const dark = dials.theme === "dark";
  const glass = dials.finish === "glass";
  const hair = (a: number) => (dark ? `rgb(255 255 255 / ${a})` : `rgb(16 20 40 / ${round(a * 0.8)})`);

  const vars: Record<string, string> = {};
  // 원시
  ACCENT_STEPS.forEach((s, i) => (vars[`--accent-${s}`] = accent[i]));
  NEUTRAL_STEPS.forEach((s, i) => (vars[`--neutral-${s}`] = neutral[i]));
  SPACE_SCALE.forEach((px, i) => (vars[`--space-${i + 1}`] = `${round(px * mult)}px`));
  vars["--radius-1"] = `${round(r * 0.5)}px`;
  vars["--radius-2"] = `${r}px`;
  vars["--radius-3"] = `${round(r * 1.5)}px`;
  vars["--radius-4"] = `${r * 2}px`;
  vars["--radius-full"] = "999px";
  TYPE_STEPS.forEach((st) => (vars[`--text-${st.name}`] = `${st.px}px`));
  NUMBER_STEPS.forEach((st) => (vars[`--number-${st.name}`] = `${round((st.px * dials.scale) / 100)}px`));
  vars["--num-scale"] = String(dials.scale / 100);
  vars["--font-body"] = pair.stack;
  vars["--heading-weight"] = String(pair.weight);
  vars["--heading-tracking"] = pair.tracking;
  vars["--duration-1"] = `${m.d1}ms`;
  vars["--duration-2"] = `${m.d2}ms`;
  vars["--duration-3"] = `${m.d3}ms`;
  vars["--ease-default"] = m.ease;
  vars["--ease-emphasis"] = m.emphasis;
  vars["--touch-min"] = `${TOUCH_MIN}px`;
  // 시맨틱
  const s = semantic;
  vars["--surface-canvas"] = s.surface.canvas;
  vars["--surface-raised"] = s.surface.raised;
  vars["--surface-sunken"] = s.surface.sunken;
  vars["--surface-inverse"] = s.surface.inverse;
  vars["--surface-shell"] = s.surface.shell;
  vars["--surface-shell-raised"] = s.surface.shellRaised;
  vars["--surface-shell-active"] = s.surface.shellActive;
  vars["--text-on-shell"] = s.text.onShell;
  vars["--text-on-shell-muted"] = s.text.onShellMuted;
  vars["--text-on-shell-active"] = s.text.onShellActive;
  vars["--text-on-shell-icon"] = s.text.onShellIcon;
  vars["--line-shell"] = s.line.shell;
  vars["--line-shell-strong"] = s.line.shellStrong;
  vars["--shell-point"] = s.shell.point;
  vars["--shell-point-on"] = s.shell.pointOn;
  vars["--text-default"] = s.text.default;
  vars["--text-muted"] = s.text.muted;
  vars["--text-subtle"] = s.text.subtle;
  vars["--text-inverse"] = s.text.inverse;
  vars["--line-default"] = s.line.default;
  vars["--line-strong"] = s.line.strong;
  vars["--accent-default"] = s.accent.default;
  vars["--accent-on"] = s.accent.on;
  vars["--accent-text"] = s.accent.text;
  vars["--accent-soft"] = s.accent.soft;
  vars["--accent-secondary"] = s.accent.secondary;
  vars["--accent-secondary-on"] = s.accent.secondaryOn;
  vars["--trend-up"] = s.trend.up;
  vars["--trend-down"] = s.trend.down;
  vars["--trend-up-text"] = s.trend.upText;
  vars["--trend-down-text"] = s.trend.downText;
  vars["--trend-up-soft"] = s.trend.upSoft;
  vars["--trend-down-soft"] = s.trend.downSoft;
  vars["--status-positive"] = s.status.positive;
  vars["--status-negative"] = s.status.negative;
  vars["--status-warning"] = s.status.warning;
  s.series.fill.forEach((hex, i) => {
    vars[`--series-${i + 1}`] = hex;
    vars[`--series-${i + 1}-text`] = s.series.text[i];
  });
  vars["--focus-ring"] = "var(--accent-default)";
  // 컴포넌트
  vars["--widget-page"] = "var(--surface-canvas)";
  vars["--widget-surface"] = "var(--surface-raised)";
  vars["--widget-ring"] = (dials.paper === "white" || dials.paper === "ink") && !dark ? "var(--line-default)" : dark ? "rgb(255 255 255 / 0.08)" : "rgb(0 0 0 / 0.05)";
  // 떠 있는 것의 그림자, 눌림 바탕, 선택 테두리. 같은 값을 여러 곳에서 쓰니 토큰으로 둔다.
  vars["--elev-pop"] = glass ? (dark ? "inset 0 1px 0 rgb(255 255 255 / 0.12), 0 0 0 1px rgb(255 255 255 / 0.07), 0 28px 64px -24px rgb(0 0 0 / 0.72)" : "inset 0 1px 0 rgb(255 255 255 / 0.95), 0 0 0 1px rgb(16 20 40 / 0.07), 0 28px 64px -28px rgb(16 20 40 / 0.3)") : dark ? "0 8px 24px rgb(0 0 0 / 0.5)" : "0 8px 24px rgb(0 0 0 / 0.16)";
  vars["--elev-card"] = glass ? "0 0 0 0 transparent" : dark ? "0 1px 2px rgb(0 0 0 / 0.3)" : "0 1px 2px rgb(0 0 0 / 0.06)";
  vars["--elev-thumb"] = dark ? "0 2px 6px rgb(0 0 0 / 0.5)" : "0 2px 6px rgb(0 0 0 / 0.2)";
  vars["--scrim"] = dark ? "rgb(0 0 0 / 0.6)" : "rgb(10 12 20 / 0.4)";
  vars["--ring-sel"] = dark ? "rgb(255 255 255 / 0.55)" : "rgb(0 0 0 / 0.3)";
  // 면의 결. 유리는 면을 반쯤 비우고, 깊이를 그림자 대신 위쪽 밝은 선과 안쪽 가는 선으로 낸다.
  // 평면에서는 같은 변수가 지금까지의 선과 불투명한 면으로 풀려서 컴포넌트는 결을 몰라도 된다.
  vars["--glass-sheen"] = !glass ? "none" : dark ? "linear-gradient(180deg, rgb(255 255 255 / 0.065), rgb(255 255 255 / 0) 62%)" : "linear-gradient(180deg, rgb(255 255 255 / 0.9), rgb(255 255 255 / 0) 62%)";
  vars["--glass-edge"] = !glass ? "inset 0 0 0 1px var(--widget-ring)" : dark ? `inset 0 1px 0 ${hair(0.11)}, inset 0 0 0 1px ${hair(0.065)}` : `inset 0 1px 0 rgb(255 255 255 / 0.95), inset 0 0 0 1px ${hair(0.09)}`;
  vars["--glass-blur"] = glass ? "blur(22px) saturate(1.5)" : "none";
  vars["--glass-hair"] = glass ? hair(0.1) : "var(--line-default)";
  vars["--widget-fill"] = glass ? `color-mix(in oklab, var(--surface-raised) ${dark ? 58 : 64}%, transparent)` : "var(--widget-surface)";
  vars["--layer-fill"] = glass ? `color-mix(in oklab, var(--surface-raised) ${dark ? 80 : 84}%, transparent)` : "var(--surface-raised)";
  vars["--well-fill"] = glass ? (dark ? "rgb(0 0 0 / 0.28)" : "rgb(255 255 255 / 0.72)") : "var(--surface-raised)";
  vars["--well-edge"] = !glass ? "none" : dark ? "inset 0 1px 2px rgb(0 0 0 / 0.4)" : "inset 0 1px 2px rgb(16 20 40 / 0.06)";
  // 빛은 한 곳: 작품 영역 위쪽의 은은한 포인트 색 한 점, 그리고 주 버튼 아래
  vars["--stage-light"] = glass ? `radial-gradient(52% 340px at 76% 0%, color-mix(in oklab, var(--accent-default) ${dark ? 20 : 16}%, transparent), transparent 72%)` : "none";
  // 유리 결에서는 틀 위쪽 빛과 작품 영역 아래 번짐을 끄고 작품 영역의 한 점만 남긴다
  vars["--ground-light"] = glass ? "none" : "radial-gradient(70% 38% at 50% -8%, color-mix(in oklab, var(--shell-point) 13%, transparent), transparent 70%)";
  vars["--stage-shadow"] = glass ? "0 0 0 0 transparent" : "0 24px 80px -32px color-mix(in oklab, var(--shell-point) 38%, transparent)";
  vars["--chart-stroke"] = glass ? "1.75px" : "2.5px";
  vars["--widget-radius"] = "var(--radius-4)";
  vars["--widget-pad"] = `${round(16 * mult)}px`;
  vars["--widget-gap"] = `${round(16 * mult)}px`;
  vars["--chip-bg"] = "var(--surface-inverse)";
  vars["--chip-fg"] = "var(--text-inverse)";
  vars["--button-bg"] = "var(--accent-default)";
  vars["--button-fg"] = "var(--accent-on)";
  vars["--button-radius"] = "var(--radius-2)";
  vars["--button-edge"] = glass ? "inset 0 1px 0 rgb(255 255 255 / 0.3)" : "none";
  vars["--button-secondary-bg"] = glass ? (dark ? "rgb(255 255 255 / 0.05)" : "rgb(255 255 255 / 0.66)") : "transparent";
  vars["--button-height"] = `${CONTROL_H[dials.density]}px`;
  vars["--button-secondary-border"] = glass ? hair(0.16) : "var(--line-strong)";
  vars["--button-secondary-fg"] = "var(--text-default)";
  vars["--button-weak-bg"] = "var(--accent-soft)";
  vars["--button-weak-fg"] = "var(--accent-text)";
  vars["--card-bg"] = "var(--surface-raised)";
  vars["--card-fill"] = glass ? "var(--widget-fill)" : "var(--card-bg)";
  // 머리 붙은 카드: 유리에서는 바깥 판이 반투명 층, 안쪽 웰이 한 단 꺼진 어두운 면
  vars["--tile-fill"] = glass ? "var(--widget-fill)" : "var(--surface-sunken)";
  vars["--tile-edge"] = glass ? "var(--glass-edge)" : "inset 0 0 0 1px var(--line-default)";
  vars["--tile-well"] = glass ? "var(--well-fill)" : "var(--surface-raised)";
  vars["--tile-well-edge"] = glass ? `var(--well-edge), inset 0 0 0 1px ${hair(0.05)}` : "inset 0 0 0 1px var(--line-default)";
  vars["--card-edge"] = glass ? "var(--glass-edge)" : "none";
  vars["--card-line"] = "var(--line-default)";
  vars["--card-radius"] = "var(--radius-4)";
  vars["--card-pad"] = "var(--space-4)";
  vars["--field-bg"] = glass ? "var(--well-fill)" : "var(--surface-raised)";
  vars["--field-line"] = glass ? hair(0.18) : "var(--line-strong)";
  vars["--field-radius"] = "var(--radius-2)";
  vars["--field-height"] = `${CONTROL_H[dials.density]}px`;
  vars["--row-pad"] = "var(--space-3)";
  vars["--row-min-height"] = `${round(Math.max(TOUCH_MIN, 56 * mult))}px`;
  vars["--cta-bg"] = "var(--surface-raised)";
  vars["--cta-line"] = "var(--line-default)";
  vars["--tab-active"] = "var(--text-default)";
  vars["--tab-line"] = "var(--accent-default)";
  vars["--badge-bg"] = "var(--accent-soft)";
  vars["--badge-fg"] = "var(--accent-text)";
  vars["--badge-radius"] = glass ? "var(--radius-1)" : "var(--radius-full)";
  vars["--badge-edge"] = glass ? "inset 0 0 0 1px color-mix(in oklab, currentColor 26%, transparent)" : "none";
  vars["--amount-weight"] = "var(--heading-weight)";
  vars["--amount-tracking"] = "var(--heading-tracking)";
  vars["--selection-bg"] = "var(--accent-secondary)";
  vars["--selection-fg"] = "var(--accent-secondary-on)";
  vars["--antd-control-height"] = `${ANT_CONTROL_H[dials.density]}px`;

  return { dials, accent, neutral, semantic, fixes, vars, motion: m };
}

// ---------- 토큰 사슬 (검사 모드용) ----------

export type ChainLink = { name: string };
export type Chain = { links: ChainLink[]; value: string; text: string };

const varToName = (v: string) => v.replace(/^--/, "").replace("-", ".");
const nameToVar = (name: string) => "--" + name.replace(".", "-");

function primitiveName(hex: string, t: Tokens): string | null {
  const ai = t.accent.indexOf(hex);
  if (ai >= 0) return `accent.${ACCENT_STEPS[ai]}`;
  const ni = t.neutral.indexOf(hex);
  if (ni >= 0) return `neutral.${NEUTRAL_STEPS[ni]}`;
  return null;
}

// "card.bg" -> card.bg → surface.raised = #ffffff
export function resolveToken(name: string, t: Tokens): Chain | null {
  const links: ChainLink[] = [];
  let cur = nameToVar(name);
  let value = t.vars[cur];
  if (value === undefined) return null;
  links.push({ name });
  for (let guard = 0; guard < 8; guard++) {
    const m = value.match(/^var\((--[a-z0-9-]+)\)$/);
    if (!m) break;
    cur = m[1];
    value = t.vars[cur];
    if (value === undefined) return null;
    links.push({ name: varToName(cur) });
  }
  const prim = primitiveName(value, t);
  if (prim && prim !== links[links.length - 1].name) links.push({ name: prim });
  return { links, value, text: `${links.map((l) => l.name).join(" → ")} = ${value}` };
}

// ---------- 프리셋 ----------

export type Preset = { slug: string; name: string; note: string; swatches: string[]; /** 이 프리셋이 처음 열리는 밝기. 없으면 밝게 */ theme?: Theme; dials: Partial<Dials> };

export const hueOf = (hex: string) => Math.round(hexToOklch(hex).h);

export const PRESETS: Preset[] = [
  // 개인: 흰 종이(바깥 셸은 어둡게), 먹 버튼, 보라 한 점, 각진 모서리. 포트폴리오 스튜디오의 기본값과 같은 결
  {
    slug: "personal",
    name: "개인",
    note: "먹색 버튼, 보라 한 점",
    swatches: ["#ffffff", "#0e0e0e", "#5b44a8"],
    dials: { hue: hueOf("#5b44a8"), primary: "#0e0e0e", secondary: "#5b44a8", neutral: "neutral", paper: "ink", pairing: "geist", radius: 4, scale: 100, density: "regular", motion: "calm", trend: "kr" },
  },
  // 블루 핀테크: 선명한 파랑, 차분한 차가운 중성색, 큰 숫자, 둥근 카드
  {
    slug: "blue",
    name: "블루 핀테크",
    note: "선명한 파랑, 큰 숫자",
    swatches: ["#f2f4f7", "#1a5cf0", "#ffffff"],
    dials: { hue: hueOf("#1a5cf0"), primary: "#1a5cf0", secondary: null, neutral: "cool", paper: "tint", pairing: "pretendard", radius: 12, scale: 112, density: "regular", motion: "calm", trend: "kr" },
  },
  // 유리: 어두운 면 위 반투명 층, 판 14 버튼 7 의 작은 모서리(킬른·핀치 앱과 같게), 깊이는 밝기 차와 안쪽 가는 선. 포인트 색은 한 곳만 은은하게 빛난다
  {
    slug: "glass",
    name: "유리",
    note: "어두운 유리, 빛나는 한 점",
    swatches: ["#15171d", "#f2f3f6", "#9a85ff"],
    theme: "dark",
    dials: { hue: hueOf("#9a85ff"), primary: "#9a85ff", secondary: null, neutral: "cool", paper: "tint", pairing: "geist", radius: 7, scale: 104, density: "regular", motion: "calm", finish: "glass", trend: "kr" },
  },
];

// 엔진과 도구(내보내기, 검사, 클레이)의 기준 프리셋은 개인. 앱이 처음 열리는 프리셋은 따로 둔다
export const DEFAULT_PRESET = PRESETS[0];
export const APP_PRESET = PRESETS.find((p) => p.slug === "glass") ?? DEFAULT_PRESET;
export const presetBySlug = (slug: string) => PRESETS.find((p) => p.slug === slug);
export const presetDials = (p: Preset, theme: Theme = p.theme ?? "light"): Dials => ({ ...PRESET_BASE, ...p.dials, theme });
export const DEFAULT_DIALS: Dials = presetDials(DEFAULT_PRESET);
export const APP_DIALS: Dials = presetDials(APP_PRESET);

// ---------- URL 직렬화 ----------

const KEYS: (keyof Dials)[] = ["hue", "primary", "secondary", "neutral", "paper", "pairing", "radius", "scale", "density", "motion", "theme", "finish", "trend"];
const QUERY_KEY: Record<keyof Dials, string> = { hue: "hue", primary: "pri", secondary: "sec", neutral: "neutral", paper: "paper", pairing: "pairing", radius: "radius", scale: "scale", density: "density", motion: "motion", theme: "theme", finish: "finish", trend: "trend" };
export const QUERY_KEYS = ["preset", ...Object.values(QUERY_KEY)];

export const sameDials = (a: Dials, b: Dials) => KEYS.every((k) => a[k] === b[k]);
const sameIgnoringTheme = (a: Dials, b: Dials) => sameDials({ ...a, theme: "light" }, { ...b, theme: "light" });

// 프리셋과 같으면 preset=slug 한 줄, 아니면 기본값과 다른 다이얼만 적는다
export function dialsToQuery(d: Dials): string {
  const q = new URLSearchParams();
  const hit = PRESETS.find((p) => sameIgnoringTheme(d, presetDials(p)));
  const base = hit ? presetDials(hit) : DEFAULT_DIALS;
  if (hit && hit !== DEFAULT_PRESET) q.set("preset", hit.slug);
  for (const k of KEYS) {
    if (d[k] === base[k]) continue;
    const v = d[k];
    q.set(QUERY_KEY[k], v === null ? "" : String(v).replace("#", ""));
  }
  return q.toString();
}

const clampNum = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

// 알 수 없는 값은 버리고 기본값으로. 부분 입력도 받는다.
export function parseDials(input: URLSearchParams | Record<string, unknown> | null | undefined, base: Dials = DEFAULT_DIALS): Dials {
  const isQ = input instanceof URLSearchParams;
  const get = (key: keyof Dials | "preset"): unknown => {
    const name = key === "preset" ? "preset" : isQ ? QUERY_KEY[key] : key;
    return isQ ? input.get(name) ?? undefined : input ? (input as Record<string, unknown>)[name] : undefined;
  };
  let out: Dials = { ...base };
  const slug = get("preset");
  const preset = typeof slug === "string" ? presetBySlug(slug) : undefined;
  if (preset) out = presetDials(preset);
  const num = (k: "hue" | "radius" | "scale", lo: number, hi: number) => {
    const v = get(k);
    if (v === undefined || v === "") return;
    const n = Number(v);
    if (Number.isFinite(n)) out[k] = clampNum(Math.round(n), lo, hi);
  };
  num("hue", 0, 360);
  num("radius", 0, RADIUS_MAX);
  num("scale", SCALE_MIN, SCALE_MAX);
  for (const k of ["primary", "secondary"] as const) {
    const v = get(k);
    if (v === undefined) continue;
    if (v === null || v === "") out[k] = null;
    else if (typeof v === "string") {
      const hex = v.startsWith("#") ? v : `#${v}`;
      if (/^#[0-9a-f]{6}$/i.test(hex)) out[k] = hex.toLowerCase();
    }
  }
  const pickEnum = <T extends string>(k: keyof Dials, allowed: readonly T[]) => {
    const v = get(k);
    if (typeof v === "string" && (allowed as readonly string[]).includes(v)) (out as unknown as Record<string, unknown>)[k] = v;
  };
  pickEnum("neutral", NEUTRALS);
  pickEnum("pairing", PAIRINGS);
  pickEnum("density", DENSITIES);
  pickEnum("motion", MOTIONS);
  pickEnum("theme", THEMES);
  pickEnum("paper", PAPERS);
  pickEnum("trend", TRENDS);
  pickEnum("finish", FINISHES);
  return out;
}

// 지금 다이얼이 어느 프리셋과 같은지 (밝기 모드는 무시). 없으면 null
export const activePreset = (d: Dials): Preset | null => PRESETS.find((p) => sameIgnoringTheme(d, presetDials(p))) ?? null;
