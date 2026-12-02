// 출처: brainchild-space/src/lib/chat.ts (패널 보기: 열림, 모드, 전체 페이지 전 모드, localStorage 저장, useMedia)
import { useSyncExternalStore } from "react";

export type DialMode = "sidebar" | "floating" | "full";
export const DIAL_MODES: DialMode[] = ["sidebar", "floating", "full"];

const VIEW_KEY = "ds-dial-view";
const viewListeners = new Set<() => void>();
type DialView = { open: boolean; mode: DialMode; /** 전체 페이지를 풀 때 돌아갈 모드 */ docked: Exclude<DialMode, "full"> };
let view: DialView = (() => {
  try {
    const raw = localStorage.getItem(VIEW_KEY);
    const saved = JSON.parse(raw ?? "{}") as Partial<Record<keyof DialView, unknown>>;
    return {
      // 처음 오는 사람은 넓은 화면에서 열린 채로 시작해요
      open: raw === null ? window.innerWidth >= 1024 : saved.open === true,
      mode: DIAL_MODES.includes(saved.mode as DialMode) ? (saved.mode as DialMode) : "sidebar",
      docked: saved.docked === "floating" ? "floating" : "sidebar",
    };
  } catch {
    return { open: false, mode: "sidebar", docked: "sidebar" };
  }
})();

function setView(next: DialView) {
  view = next;
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify(next));
  } catch {
    // 저장소가 막혀 있으면 이번 방문 동안만
  }
  viewListeners.forEach((fn) => fn());
}

export const setDialOpen = (open: boolean) => setView({ ...view, open });
export const setDialMode = (mode: DialMode) => setView({ ...view, mode, docked: mode === "full" ? view.docked : mode });
export const leaveFullPage = () => setDialMode(view.docked);

export function useDialView() {
  return useSyncExternalStore(
    (fn) => {
      viewListeners.add(fn);
      return () => viewListeners.delete(fn);
    },
    () => view,
  );
}

export function useMedia(query: string) {
  return useSyncExternalStore(
    (fn) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", fn);
      return () => mq.removeEventListener("change", fn);
    },
    () => window.matchMedia(query).matches,
  );
}

/** 셸이 정하는 붙는 자리. 휴대폰(768 미만)은 아래 시트, 사이드바는 1024 이상에서만(그보다 좁으면 플로팅) */
export function useDialAt(force = false): DialMode | "sheet" | null {
  const v = useDialView();
  const desktop = useMedia("(min-width: 768px)");
  const roomy = useMedia("(min-width: 1024px)");
  return !v.open && !force ? null : !desktop ? "sheet" : v.mode === "sidebar" && !roomy ? "floating" : v.mode;
}
