// 클레이 3D 층: 다이얼이 정한 토큰에서 재질, 조명, 카메라, 모서리, 움직임, 팔레트를 파생한다.
// 아이콘 정의는 색을 역할(primary, secondary, neutral, white)로만 적고, 실제 색은 여기서 나온다.
import { hexToOklch, oklchToHex } from "./color.ts";
import { buildTokens, neutralScale, type Dials, type Motion } from "./engine.ts";

/** 결(finish): clay 는 무광 클레이, gloss 는 매끈한 소프트 플라스틱, glass 는 반투명 유리 */
export type ClayFinish = "clay" | "gloss" | "glass";
export const CLAY_FINISHES: ClayFinish[] = ["clay", "gloss", "glass"];
export const FINISH_NAME: Record<ClayFinish, string> = { clay: "클레이", gloss: "소프트 글로시", glass: "글래스" };

export type ClayRole = "primary" | "secondary" | "neutral" | "white";
export type ClayTone = "soft" | "base" | "deep";
export const CLAY_ROLES: ClayRole[] = ["primary", "secondary", "neutral", "white"];
export const CLAY_TONES: ClayTone[] = ["soft", "base", "deep"];

export type ClayPalette = Record<ClayRole, Record<ClayTone, string>>;

export type ClayLight = { azimuth: number; elevation: number; energy: number; size: number; tint: string };

export type ClayTokens = {
  /** 이 토큰을 만든 다이얼의 프리셋 이름. 직접 조정이면 custom */
  preset: string;
  finish: ClayFinish;
  palette: ClayPalette;
  material: {
    roughness: number;
    specular: number; // 0..1, 무광 클레이는 낮게
    sheen: number; // 가장자리 부드러운 빛
    subsurface: number; // 반투명 느낌
    bump: number; // 손자국 요철 세기
    coat: number; // 겉면 코팅 광택(0..1). 클레이는 0
    transmission: number; // 빛이 통과하는 정도(0..1). 글래스만 값이 있다
    ior: number; // 굴절률. 글래스 1.45
    iridescence: number; // 테두리와 하이라이트에 도는 은은한 무지개빛(박막 간섭). 글래스만 값이 있다
  };
  /** 가치 있는 물건(동전, 자물쇠, 선물 리본)에 쓰는 포인트 재질. 아이콘 정의의 material: "accent" 가 가리킨다. 클레이 결에서는 기본 재질과 같다. */
  accentMaterial: { metallic: number; roughness: number; coat: number; iridescence: number };
  light: {
    key: ClayLight; // 도(deg). azimuth 0 이 카메라 쪽, 양수가 오른쪽
    fill: ClayLight;
    rim: ClayLight;
    ambient: number; // 월드 밝기
    exposure: number; // 노출 보정(EV). 렌더 색이 팔레트와 맞도록 맞춘다
    shadow: { softness: number; strength: number }; // 바닥에 깔리는 부드러운 그림자
  };
  camera: { azimuth: number; elevation: number; lens: number; fit: number }; // fit: 화면 안 아이콘 높이 비율
  shape: { bevel: number; subdivision: number }; // bevel: 가장 얇은 변 대비 모서리 반경 비율
  motion: { squash: number; hop: number; wiggle: number; breathe: number; fps: number; frames: number };
  render: { still: number; anim: number }; // 정지 PNG 는 2x, 움직임은 1x 픽셀 변
};

// 클레이는 채도를 낮추고 밝기를 올린 색. 같은 색상각 램프에서 세 단계(연한, 기본, 짙은)를 뽑는다.
const TONE_L: Record<ClayTone, number> = { soft: 0.86, base: 0.72, deep: 0.58 };
const TONE_C: Record<ClayTone, number> = { soft: 0.07, base: 0.13, deep: 0.14 };
// 소프트 글로시는 채도를 더 올린다
const GLOSS_L: Record<ClayTone, number> = { soft: 0.88, base: 0.72, deep: 0.56 };
const GLOSS_C: Record<ClayTone, number> = { soft: 0.1, base: 0.18, deep: 0.19 };

// 글래스는 유리 틴트라 밝고 맑게, 채도는 글로시보다 낮게
const GLASS_L: Record<ClayTone, number> = { soft: 0.93, base: 0.8, deep: 0.64 };
const GLASS_C: Record<ClayTone, number> = { soft: 0.05, base: 0.12, deep: 0.15 };

const MOTION_AMOUNT: Record<Motion, number> = { off: 0.4, calm: 0.7, lively: 1 };

const round = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

/** 보조색이 따로 없을 때 주색에서 떨어뜨리는 색상각. 반대편으로 밀면 보라 옆에 올리브가 생겨서 곁에 둔다 */
export const NEAR_SEC_OFFSET = 35;

/** 보조색 색상각. 프리셋 둘째 색이 주색과 30도 넘게 떨어져 있으면 그 색을, 아니면 주색 곁(주색 + 35도)을 쓴다. 화면의 아이콘과 3D 토큰이 이 규칙 하나를 같이 읽는다 */
export function claySecondaryHue(dials: Dials): number {
  const own = dials.secondary ? hexToOklch(dials.secondary).h : null;
  const apart = own !== null && Math.abs(((own - dials.hue + 540) % 360) - 180) > 30;
  return apart ? (own as number) : (dials.hue + NEAR_SEC_OFFSET) % 360;
}

export function buildClayTokens(dials: Dials, preset = "custom", finish: ClayFinish = "clay"): ClayTokens {
  const glass = finish === "glass";
  const gloss = finish === "gloss" || glass;
  const tl = glass ? GLASS_L : gloss ? GLOSS_L : TONE_L;
  const tc = glass ? GLASS_C : gloss ? GLOSS_C : TONE_C;
  const t = buildTokens(dials);
  const hue = dials.hue;
  const secHue = claySecondaryHue(dials);
  const ramp = (h: number) => Object.fromEntries((Object.keys(TONE_L) as ClayTone[]).map((tone) => [tone, oklchToHex({ l: tl[tone], c: tc[tone], h })])) as Record<ClayTone, string>;

  // 중성과 흰색은 중성 램프(온도가 반영된다)에서 가져온다
  const n = neutralScale(dials.neutral);
  const neutral: Record<ClayTone, string> = { soft: n[3], base: n[4], deep: n[5] };
  const white: Record<ClayTone, string> = { soft: n[0], base: n[1], deep: n[2] };

  const amount = MOTION_AMOUNT[dials.motion];
  const dark = dials.theme === "dark";
  // 둥근 정도는 라운드 다이얼을 따라간다(0..20 -> 0.22..0.34)
  const bevel = round((glass ? 0.32 : gloss ? 0.3 : 0.22) + (dials.radius / 20) * 0.12);

  const motion = { squash: round(0.16 * amount), hop: round(0.2 * amount), wiggle: round(7 * amount, 1), breathe: round(0.035 * amount, 3), fps: 24, frames: dials.motion === "lively" ? 30 : 36 };
  const palette = { primary: ramp(hue), secondary: ramp(secHue), neutral, white };

  if (glass)
    return {
      preset,
      finish,
      palette,
      // 반투명 유리: 거칠기 낮게, 빛 투과 0.9, 굴절률 1.45. 테두리에 박막 간섭으로 은은한 무지개빛
      material: { roughness: 0.06, specular: 0.8, sheen: 0, subsurface: 0, bump: 0, coat: 0, transmission: 0.9, ior: 1.45, iridescence: 0.45 },
      // 금속 포인트(동전 테두리, 자물쇠 고리, 선물 리본)는 글로시와 같이 유지
      accentMaterial: { metallic: 0.85, roughness: 0.18, coat: 1, iridescence: 0.35 },
      light: {
        // 위에서 부드럽게 비추고 뒤쪽 테두리 빛을 세게 해서 가장자리에 무지개빛이 맺히게 한다
        key: { azimuth: -30, elevation: 55, energy: 420, size: 12, tint: "#ffffff" },
        fill: { azimuth: 50, elevation: 18, energy: 200, size: 12, tint: t.neutral[1] },
        rim: { azimuth: 150, elevation: 30, energy: 320, size: 8, tint: "#ffffff" },
        ambient: dark ? 0.45 : 0.85,
        exposure: 0,
        shadow: { softness: 1, strength: 0.04 },
      },
      camera: { azimuth: 0, elevation: 3, lens: 100, fit: 0.72 }, // 정면에 가깝다
      shape: { bevel, subdivision: 3 },
      motion,
      render: { still: 512, anim: 256 },
    };

  if (gloss)
    return {
      preset,
      finish,
      palette,
      // 매끈한 플라스틱: 낮은 거칠기에 코팅을 얹어 은은한 광택과 부드러운 그라데이션을 낸다
      material: { roughness: 0.28, specular: 0.55, sheen: 0.1, subsurface: 0.1, bump: 0, coat: 0.6, transmission: 0, ior: 1.45, iridescence: 0 },
      accentMaterial: { metallic: 0.85, roughness: 0.18, coat: 1, iridescence: 0.35 },
      light: {
        // 왼쪽 위 소프트 라이트. 그림자는 거의 없다.
        key: { azimuth: -35, elevation: 52, energy: 480, size: 10, tint: "#ffffff" },
        fill: { azimuth: 50, elevation: 20, energy: 190, size: 10, tint: t.neutral[1] },
        rim: { azimuth: 150, elevation: 38, energy: 130, size: 6, tint: "#ffffff" },
        ambient: dark ? 0.4 : 0.7,
        exposure: 0,
        shadow: { softness: 1, strength: dark ? 0.12 : 0.05 },
      },
      camera: { azimuth: -4, elevation: 8, lens: 100, fit: 0.72 }, // 정면에 가깝고 살짝 내려봄
      shape: { bevel, subdivision: 3 },
      motion,
      render: { still: 512, anim: 256 },
    };

  return {
    preset,
    finish,
    palette,
    material: { roughness: 0.82, specular: 0.28, sheen: 0.35, subsurface: 0.12, bump: 0.05, coat: 0, transmission: 0, ior: 1.45, iridescence: 0 },
    accentMaterial: { metallic: 0, roughness: 0.82, coat: 0, iridescence: 0 },
    light: {
      key: { azimuth: -38, elevation: 48, energy: 520, size: 7, tint: t.neutral[1] },
      fill: { azimuth: 52, elevation: 18, energy: 150, size: 8, tint: t.neutral[2] },
      rim: { azimuth: 160, elevation: 40, energy: 220, size: 5, tint: "#ffffff" },
      ambient: dark ? 0.3 : 0.5,
      exposure: -0.4,
      shadow: { softness: 0.6, strength: dark ? 0.5 : 0.28 },
    },
    camera: { azimuth: -16, elevation: 13, lens: 90, fit: 0.7 },
    shape: { bevel, subdivision: 2 },
    motion,
    render: { still: 512, anim: 256 },
  };
}

/** 아이콘 정의의 (역할, 톤) 를 실제 hex 로 */
export const clayColor = (p: ClayPalette, role: ClayRole, tone: ClayTone = "base") => p[role][tone];

/** 팔레트에 있는 hex 전부 */
export const clayHexes = (p: ClayPalette): string[] => CLAY_ROLES.flatMap((r) => CLAY_TONES.map((tn) => p[r][tn]));
