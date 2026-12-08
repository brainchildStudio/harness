import { useLayoutEffect, useMemo, type ReactNode } from "react";
import { TokenContext, type TokenCtx } from "@/tokens/context";
import { buildTokens, sameDials, APP_DIALS, type Dials, type Tokens } from "@/tokens/engine";

const nothing = () => undefined;

/**
 * 작품 프레임 안의 토큰. 값은 쉘의 다이얼에서 받기만 하고, 저장과 주소 쓰기는 쉘이 해요.
 * 위젯이 읽는 useTokens 의 모양은 그대로 지켜요.
 */
export function FrameTokens({ dials, children }: { dials: Dials; children: (tokens: Tokens) => ReactNode }) {
  const tokens = useMemo(() => buildTokens(dials), [dials]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(tokens.vars)) root.style.setProperty(k, v);
    root.dataset.theme = dials.theme;
    root.dataset.motion = dials.motion;
    root.dataset.paper = dials.paper;
  }, [tokens, dials.theme, dials.motion, dials.paper]);

  const value = useMemo<TokenCtx>(
    () => ({
      dials,
      tokens,
      isDefault: sameDials(dials, APP_DIALS),
      set: nothing,
      reset: nothing,
      applyPreset: nothing,
      copyLink: async () => false,
      panelOpen: false,
      setPanelOpen: nothing,
      toasts: [],
      toast: nothing,
      history: { back: 0, fwd: 0 },
      undo: nothing,
      redo: nothing,
    }),
    [dials, tokens],
  );
  return <TokenContext.Provider value={value}>{children(tokens)}</TokenContext.Provider>;
}
