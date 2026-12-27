import { useLayoutEffect, useState } from "react";

export const THEME_STORAGE_KEY = "workflow-website:theme";
export type ThemeMode = "light" | "dark" | "system";

function readTheme(): ThemeMode {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Storage is optional, e.g. in a restricted browser view.
  }
  return "system";
}

export function useWebsiteTheme() {
  const [theme, setTheme] = useState(readTheme);

  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function applyTheme() {
      const dark = theme === "system" ? media.matches : theme === "dark";
      const root = document.documentElement;
      root.classList.toggle("dark", dark);
      root.classList.toggle("light", !dark);
      root.dataset.theme = dark ? "dark" : "light";
      const color = getComputedStyle(root).getPropertyValue("--background").trim();
      if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
    }
    function syncTab(event: StorageEvent) {
      if (event.key === null || event.key === THEME_STORAGE_KEY) setTheme(readTheme());
    }
    applyTheme();
    if (theme === "system") media.addEventListener("change", applyTheme);
    window.addEventListener("storage", syncTab);
    return () => {
      media.removeEventListener("change", applyTheme);
      window.removeEventListener("storage", syncTab);
    };
  }, [theme]);

  function changeTheme(value: ThemeMode) {
    setTheme(value);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value);
    } catch {
      // Still apply the preference for this page.
    }
  }
  return { theme, changeTheme };
}
