import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { App } from "./App";
import { initWebsiteI18n, WEBSITE_LOCALE_STORAGE_KEY } from "./i18n";

// 语言偏好持久化在浏览器里：首帧就是最终语言，避免先渲染中文再闪到英文。
initWebsiteI18n({ storageKey: WEBSITE_LOCALE_STORAGE_KEY });

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
