// 바깥 틀(머리줄, 바탕, 다이얼 패널, 바닥줄)의 색 변수. 형제 서비스처럼 어두운 바탕에 포인트 색 하나를 얹어요.
// 작품 영역(Stage)은 이 변수를 쓰지 않고 다이얼이 정한 토큰 그대로 칠해져요.
import { useMemo, type CSSProperties } from "react";
import { buildTokens } from "@/tokens/engine";
import { useTokens } from "@/tokens/useTokens";

export function useFrameVars(): CSSProperties {
  const { dials, tokens } = useTokens();
  return useMemo(() => {
    const dark = dials.theme === "dark" || dials.paper === "ink";
    // 라이트 테마라도 어두운 틀이면 다크 토큰을 틀에만 건다
    const base = dark && dials.theme !== "dark" ? buildTokens({ ...dials, theme: "dark" }) : tokens;
    const s = base.semantic;
    const v: Record<string, string> = { ...base.vars };
    if (dark) {
      v["--surface-canvas"] = s.surface.shell;
      v["--surface-raised"] = s.surface.shellRaised;
      v["--surface-sunken"] = `color-mix(in oklab, ${s.surface.shell} 75%, black)`;
      v["--line-default"] = s.line.shell;
      v["--line-strong"] = s.line.shellStrong;
    }
    v["--accent-default"] = s.shell.point;
    v["--accent-on"] = s.shell.pointOn;
    v["--accent-text"] = s.shell.point;
    v["--accent-soft"] = `color-mix(in oklab, ${s.shell.point} 16%, transparent)`;
    return v as CSSProperties;
  }, [dials, tokens]);
}
