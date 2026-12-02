import type { ComponentType } from "react";
import type { WidgetSize } from "@/motion/widget";

/** 보여 줄 한 칸. 위젯이든 컴포넌트 예시든 같은 모양이에요. */
export interface Entry {
  id: string;
  title: string;
  /** 무엇을 보여 주고 어떻게 움직이는지 한 문장 (해요체) */
  description: string;
  size: WidgetSize;
  /** src/widgets 아래 파일 이름(확장자 없이). 폴더가 없으면 finance 로 봐요. 소스 탭이 읽어요 */
  file?: string;
  /** 사이드바 항목 slug */
  category: string;
  /** 전체 보기에서 4열 격자의 고정 자리 [열, 행] (1부터) */
  place?: [number, number];
  /** 검사 창에서 사슬을 풀어 보여 줄 토큰 이름 */
  tokens: string[];
  Component: ComponentType<{ index?: number }>;
}

export interface Category {
  slug: string;
  name: string;
}
