import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import { TokenProvider } from "./tokens/store";
import { KitProvider } from "./ui/kit/providers/kit-provider";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root not found");

createRoot(root).render(
  <StrictMode>
    <TokenProvider>
      {(tokens) => (
        <KitProvider tokens={tokens}>
          <App />
        </KitProvider>
      )}
    </TokenProvider>
  </StrictMode>,
);
