// 아이콘 정의 DSL. 아이콘 하나는 둥근 도형 몇 개의 조합이고, 색은 역할로만 적는다.
// 좌표: x 오른쪽, y 깊이(카메라 쪽이 -y), z 위. 크기 단위는 임의이고 빌더가 긴 변을 2.0 으로 맞춘다.
import type { ClayRole, ClayTone } from "../../src/tokens/clay.ts";

export type ClayShape = "sphere" | "capsule" | "roundbox" | "cylinder" | "torus" | "glyph" | "puffy";
export type ClayMotion = "bounce" | "wiggle" | "breathe" | "pop";
export const CLAY_SHAPES: ClayShape[] = ["sphere", "capsule", "roundbox", "cylinder", "torus", "glyph", "puffy"];
/** glyph 에 쓸 수 있는 글꼴. 고딕만. 빌더가 파일 경로로 바꾼다. */
export const GLYPH_FONTS = ["Pretendard", "Apple SD Gothic Neo"] as const;
export const GLYPH_WEIGHT = { min: 400, max: 900 };
export const CLAY_MOTIONS: ClayMotion[] = ["bounce", "wiggle", "breathe", "pop"];

/** size 의 뜻: sphere [rx, ry, rz] 반지름 / roundbox [가로, 깊이, 높이] 전체 길이 / cylinder [반지름, 두께] (축은 z) / capsule [반지름, 전체 길이] (축은 z) / torus [큰 반지름, 작은 반지름] (축은 z) / glyph [글자 높이, 압출 두께] (글자는 xz 평면에 서고 정면이 -y) / puffy [부푼 두께(한쪽), 가장자리에서 꼭대기까지 거리] (outline 이 xz 평면에 서고 정면이 -y) */
export const SIZE_ARITY: Record<ClayShape, number> = { sphere: 3, roundbox: 3, cylinder: 2, capsule: 2, torus: 2, glyph: 2, puffy: 2 };

export type ClayPart = {
  shape: ClayShape;
  pos: [number, number, number];
  size: number[];
  /** 도 단위 XYZ 오일러 */
  rot?: [number, number, number];
  color: ClayRole;
  tone?: ClayTone;
  /** accent 면 토큰의 포인트 재질(accentMaterial)을 쓴다. 동전, 자물쇠, 선물 리본처럼 값어치가 있는 물건에만 쓴다. 클레이 결에서는 기본 재질과 같다. */
  material?: "accent";
  /** 모서리 둥글기 비율. 없으면 토큰 shape.bevel */
  bevel?: number;
  /** glyph 전용. 한글 글자 하나(또는 짧은 낱말) */
  text?: string;
  /** glyph 전용. GLYPH_FONTS 중 하나 */
  font?: (typeof GLYPH_FONTS)[number];
  /** glyph 전용. 획 굵기 400..900. 두툼한 둥근 고딕은 900 */
  weight?: number;
  /** glyph 전용. 획 끝과 모서리를 둥글리는 정도 0..1 */
  round?: number;
  /** puffy 전용. 닫힌 외곽선의 꼭짓점 [x, z] 3개 이상. 빌더가 모서리를 깎아 둥근 곡선으로 만든 뒤 베개처럼 부풀린다 */
  outline?: [number, number][];
  /** puffy 전용. 테두리 이음선 잔주름 세기 0..1. 없으면 0(매끈) */
  pleat?: number;
  /** puffy 전용. 위·오른쪽 끝의 톤. 아래(tone)에서 이 톤으로 꼭짓점 색 그라데이션이 흐른다 */
  gradient?: ClayTone;
  /** x 를 뒤집은 짝을 하나 더 만든다 */
  mirrorX?: boolean;
};

export type ClayIcon = {
  id: string;
  name: string;
  /** 호버에서 재생할 기본 움직임 */
  motion: ClayMotion;
  /** 아이콘 탭의 묶음. 정의 파일이 icons/hangul/ 에 있으면 hangul(로더가 채운다). 없으면 금융 */
  group?: "hangul";
  parts: ClayPart[];
};

/** 부품 하나가 차지하는 대략의 범위(회전은 무시). 빈 정의 판단과 요약에만 쓴다. */
export function partExtent(p: ClayPart): [number, number, number] {
  const s = p.size;
  switch (p.shape) {
    case "sphere":
      return [s[0] * 2, s[1] * 2, s[2] * 2];
    case "roundbox":
      return [s[0], s[1], s[2]];
    case "cylinder":
      return [s[0] * 2, s[0] * 2, s[1]];
    case "capsule":
      return [s[0] * 2, s[0] * 2, s[1]];
    case "torus":
      return [(s[0] + s[1]) * 2, (s[0] + s[1]) * 2, s[1] * 2];
    case "glyph":
      return [s[0] * (p.text?.length ?? 1), s[1], s[0]];
    case "puffy": {
      const o = p.outline ?? [[0, 0]];
      const xs = o.map((q) => q[0]);
      const zs = o.map((q) => q[1]);
      return [Math.max(...xs) - Math.min(...xs), s[0] * 2, Math.max(...zs) - Math.min(...zs)];
    }
  }
}
