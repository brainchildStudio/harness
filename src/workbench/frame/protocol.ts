import type { Dials } from "@/tokens/engine";

/** 쉘과 작품 프레임이 주고받는 글. 작품 프레임은 iframe 이라 같은 출처의 postMessage 로만 이어요 */
export type FrameState = {
  dials: Dials;
  /** 고른 에셋의 주소 값(assetKey) */
  asset: string;
  /** 다시 재생을 누를 때마다 1씩 올라요 */
  replay: number;
  /** 쉘의 언어. 프레임 안에 보이는 문구와 문서 lang 을 맞춰요 */
  lang?: "ko" | "en";
  /** 검사 작업대의 화면: 어느 시연 화면을 그리고, 어느 요소에 어떤 번호 핀을 찍을지 */
  check?: { which: "before" | "after" | "final"; pins: { n: number; el: number; severity: "error" | "warn" }[]; active: number | null };
};

export type ToFrame = { src: "harness-bench"; state: FrameState };
export type FromFrame = { src: "harness-frame"; type: "ready" } | { src: "harness-frame"; type: "select"; asset: string } | { src: "harness-frame"; type: "pin"; n: number };

export const isToFrame = (d: unknown): d is ToFrame => typeof d === "object" && d !== null && (d as ToFrame).src === "harness-bench";
export const isFromFrame = (d: unknown): d is FromFrame => typeof d === "object" && d !== null && (d as FromFrame).src === "harness-frame";
