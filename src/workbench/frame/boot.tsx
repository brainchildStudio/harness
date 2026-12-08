// 작품 프레임의 진입점. 쇼케이스 전역 스타일(tailwind, src/ui/*.css, 토큰 변수)은 이 문서 안에서만 먹어요
import "../../styles.css";
import "./frame.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Frame } from "./Frame";

const mountPoint = document.querySelector<HTMLElement>("#root");
if (mountPoint === null) throw new Error("#root 요소가 없어요");

createRoot(mountPoint).render(
  <StrictMode>
    <Frame />
  </StrictMode>,
);
