import "pretendard/dist/web/variable/pretendardvariable.css";
import "./workbench.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { WorkbenchApp } from "./WorkbenchApp";

const mountPoint = document.querySelector<HTMLElement>("#root");
if (mountPoint === null) throw new Error("#root 요소가 없어요");

createRoot(mountPoint).render(
  <StrictMode>
    <WorkbenchApp />
  </StrictMode>,
);
