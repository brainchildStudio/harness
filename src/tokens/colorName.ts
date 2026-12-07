// 색을 사람이 읽는 이름으로. 다이얼과 머리줄에서 hex 대신 「먹색」 「보라」처럼 보여 줘요
import { hexToOklch } from "./color.ts";

const HUES: [number, string][] = [
  [20, "빨강"],
  [45, "빨강"],
  [75, "주황"],
  [115, "노랑"],
  [165, "초록"],
  [200, "청록"],
  [245, "하늘색"],
  [275, "파랑"],
  [320, "보라"],
  [355, "분홍"],
];

export function colorName(hex: string): string {
  const { l, c, h } = hexToOklch(hex);
  if (c < 0.03) return l < 0.35 ? "먹색" : l > 0.92 ? "흰색" : "회색";
  const hit = HUES.find(([max]) => h < max);
  return hit ? hit[1] : "빨강";
}
