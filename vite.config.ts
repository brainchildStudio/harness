import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": at("./src") } },
  // frame.html 은 작업대의 작품 프레임(iframe)이에요. 쇼케이스 스타일이 이 문서 안에서만 먹도록 따로 빌드해요
  build: { rollupOptions: { input: { main: at("./index.html"), frame: at("./frame.html") } } },
  server: { port: 5188, strictPort: false },
});
