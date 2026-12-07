import { useEffect, useState } from "react";
import { entryHref, parseRoute, type Route } from "./routes";

const listeners = new Set<() => void>();

/** 앱 안에서 주소를 바꾼다(새로 고침 없이) */
export function navigate(href: string, replace = false) {
  if (href === location.pathname) return;
  history[replace ? "replaceState" : "pushState"](null, "", href);
  listeners.forEach((fn) => fn());
}

/** 클릭을 가로채 앱 안 이동으로. 새 탭·수정 키는 브라우저에 맡긴다 */
export function linkClick(e: React.MouseEvent<HTMLAnchorElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(e.currentTarget.getAttribute("href") ?? entryHref());
}

export function useRoute(): Route {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    listeners.add(on);
    window.addEventListener("popstate", on);
    return () => {
      listeners.delete(on);
      window.removeEventListener("popstate", on);
    };
  }, []);
  const route = parseRoute(path);
  useEffect(() => {
    if (route === null) navigate(entryHref(), true);
  }, [route]);
  return route ?? { kind: "entry" };
}
