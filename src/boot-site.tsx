import "./styles.css";
import { createRoot } from "react-dom/client";
// 앱 바깥 틀
import { TokenProvider } from "./tokens/store";
import { ThemeRoot } from "./ui/ThemeRoot";
// 앱 본체
import { App } from "./app";
// 개발 모드 검사
import { StrictMode } from "react";

const mountPoint = document.querySelector<HTMLElement>("#root");
if (mountPoint === null) throw new Error("#root 요소가 없어요");

createRoot(mountPoint).render(
  <StrictMode>
    <TokenProvider>
      {(tokens) => (
        <ThemeRoot dark={tokens.dials.theme === "dark"}>
          <App />
        </ThemeRoot>
      )}
    </TokenProvider>
  </StrictMode>,
);
