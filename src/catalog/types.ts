import type { WidgetSize } from "@/motion/widget";
import type { ComponentType } from "react";

/** 분류 하나. 사이드바 항목이 돼요. */
export interface Category {
  name: string;
  slug: string;
  /** 속한 분야 slug. 카탈로그가 채워요 */
  domain?: string;
}

/** 분야 하나(금융, 여행 같은 큰 묶음). src/widgets/<slug>/catalog.ts 가 내보내요 */
export interface Domain {
  slug: string;
  name: string;
  /** 사이드바와 전체 보기에서의 순서, 작을수록 앞 */
  order: number;
}

/** 진열장의 한 칸. 위젯이든 컴포넌트 예시든 같은 모양이에요. */
export interface Entry {
  id: string;
  title: string;
  /** 무엇을 보여 주고 어떻게 움직이는지 한 문장(해요체) */
  description: string;
  size: WidgetSize;
  /** 소스 탭이 읽는 파일. src/widgets 아래 경로, 확장자 없이(예: finance/spending) */
  file?: string;
  /** 속한 분류의 slug */
  category: string;
  /** 속한 분야 slug. 카탈로그가 채워요 */
  domain?: string;
  /** 전체 보기 4열 격자의 고정 자리 [열, 행], 1부터 */
  place?: [number, number];
  /** 검사 창이 사슬을 풀어 보여 줄 토큰 이름 */
  tokens: string[];
  Component: ComponentType<{ index?: number }>;
}
