import type { Severity } from "../../rules/rules.ts";

/** 원본 글자 위치(UTF-16 오프셋)를 바꿔 쓰는 자동 수정 한 건 */
export interface Edit {
  start: number;
  end: number;
  text: string;
}

export interface Violation {
  file: string;
  line: number;
  col: number;
  ruleId: string;
  severity: Severity;
  /** 무엇이 문제인지 */
  message: string;
  /** 고칠 방법 (고칠 값을 알면 그 값까지) */
  how: string;
  /** --fix 가 적용할 수정. 없으면 직접 고쳐야 해요. */
  fix?: Edit;
  /** 잘린 원문 */
  snippet?: string;
}

export interface LintConfig {
  include: string[];
  ignore: string[];
  /** 훅이 건너뛸 경로 (일부러 규칙을 어긴 파일) */
  hookIgnore: string[];
  /** 외부 키트 컴포넌트의 눈에 보이는 높이(px). import 경로에 /kit/ 이 들어간 것만 */
  kitHeights: Record<string, Record<string, number>>;
  /** 이 거리(OKLab)를 넘으면 hex 를 토큰으로 자동 수정하지 않아요 */
  maxColorDistance: number;
}

export const DEFAULT_CONFIG: LintConfig = {
  include: ["src"],
  ignore: ["**/node_modules/**", "src/ui/kit/**", "src/tokens/**", "**/*.test.ts", "**/*.test.tsx", "**/*.generated.ts"],
  hookIgnore: ["fixtures/**"],
  kitHeights: {},
  maxColorDistance: 0.14,
};
