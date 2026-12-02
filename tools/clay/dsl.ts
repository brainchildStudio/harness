// 아이콘 정의 DSL. 아이콘 하나는 둥근 도형 몇 개의 조합이고, 색은 역할로만 적는다.
// 좌표: x 오른쪽, y 깊이(카메라 쪽이 -y), z 위. 크기 단위는 임의이고 빌더가 긴 변을 2.0 으로 맞춘다.
import type { ClayRole, ClayTone } from "../../src/tokens/clay.ts";

export type ClayShape = "sphere" | "capsule" | "roundbox" | "cylinder" | "torus";
export type ClayMotion = "bounce" | "wiggle" | "breathe" | "pop";
export const CLAY_SHAPES: ClayShape[] = ["sphere", "capsule", "roundbox", "cylinder", "torus"];
export const CLAY_MOTIONS: ClayMotion[] = ["bounce", "wiggle", "breathe", "pop"];

/** size 의 뜻: sphere [rx, ry, rz] 반지름 / roundbox [가로, 깊이, 높이] 전체 길이 / cylinder [반지름, 두께] (축은 z) / capsule [반지름, 전체 길이] (축은 z) / torus [큰 반지름, 작은 반지름] (축은 z) */
export const SIZE_ARITY: Record<ClayShape, number> = { sphere: 3, roundbox: 3, cylinder: 2, capsule: 2, torus: 2 };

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
  /** x 를 뒤집은 짝을 하나 더 만든다 */
  mirrorX?: boolean;
};

export type ClayIcon = {
  id: string;
  name: string;
  /** 호버에서 재생할 기본 움직임 */
  motion: ClayMotion;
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
  }
}
