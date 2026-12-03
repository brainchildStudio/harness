import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import { TokenProvider } from "./tokens/store";
import { ThemeRoot } from "./ui/ThemeRoot";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root not found");

createRoot(root).render(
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
