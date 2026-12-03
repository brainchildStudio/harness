import { useEffect, type ReactNode } from "react";

/** 앱 루트. 테마 밝기를 html 에 class 와 color-scheme 으로 알려서 dark: 변형과 기본 위젯이 따르게 한다. */
export function ThemeRoot({ dark, children }: { dark: boolean; children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.classList.toggle("light", !dark);
    root.style.colorScheme = dark ? "dark" : "light";
  }, [dark]);
  return <div className="app-root">{children}</div>;
}
