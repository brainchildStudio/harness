// 토큰 컨텍스트의 모양. 훅과 Provider 는 각자 파일에 둔다 (fast refresh 때문에 분리).
import { createContext } from "react";
import type { Dials, Tokens } from "./engine.ts";

export type ToastItem = { id: number; text: string };

export type TokenCtx = {
  dials: Dials;
  tokens: Tokens;
  isDefault: boolean;
  set: (patch: Partial<Dials>) => void;
  reset: () => void;
  applyPreset: (slug: string) => void;
  copyLink: () => Promise<boolean>;
  panelOpen: boolean;
  setPanelOpen: (open: boolean | ((v: boolean) => boolean)) => void;
  toasts: ToastItem[];
  toast: (text: string) => void;
  history: { back: number; fwd: number };
  undo: () => void;
  redo: () => void;
};

export const TokenContext = createContext<TokenCtx | null>(null);
