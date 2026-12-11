import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

const port = Number(process.env.STEAMHARNESS_WEBSITE_PORT ?? 4173);
const pagesPath = (process.env.STEAMHARNESS_WEBSITE_BASE_PATH ?? "").replace(/^\/+|\/+$/gu, "");

function serviceBuildConfig(mode: string, env: NodeJS.ProcessEnv) {
  const channel = env.STEAMHARNESS_SERVICE_CHANNEL?.trim() || (mode === "development" || mode === "dev" ? "dev" : "main");
  if (channel !== "dev" && channel !== "main") throw new Error("Service channel must be dev or main.");
  const defaults = {
    console: channel === "dev" ? "http://localhost:7126" : "https://server.steamharness.yuhe.space",
    store: channel === "dev" ? "http://localhost:7129" : "https://store.steamharness.yuhe.space",
    docs: "https://docs.steamharness.yuhe.space",
  };
  const values = {
    VITE_STEAMHARNESS_CONSOLE_URL: env.VITE_STEAMHARNESS_CONSOLE_URL?.trim() || defaults.console,
    VITE_STEAMHARNESS_STORE_URL: env.VITE_STEAMHARNESS_STORE_URL?.trim() || defaults.store,
    VITE_STEAMHARNESS_DOCS_URL: env.VITE_STEAMHARNESS_DOCS_URL?.trim() || defaults.docs,
  };
  for (const [key, value] of Object.entries(values)) {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) {
      throw new Error(`Invalid service URL: ${key}`);
    }
  }
  return {
    ...Object.fromEntries(Object.entries(values).map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)])),
    "import.meta.env.VITE_STEAMHARNESS_SERVICE_CHANNEL": JSON.stringify(channel),
    __STEAMHARNESS_DEFAULT_SITE_LINKS__: JSON.stringify(defaults),
  };
}

export default defineConfig(({ mode }) => ({
  base: pagesPath ? `/${pagesPath}/` : "/",
  define: serviceBuildConfig(mode, { ...loadEnv(mode, __dirname, ""), ...process.env }),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [{ find: "@", replacement: resolve(__dirname, "src") }],
    dedupe: ["react", "react-dom"],
  },
  server: { host: "127.0.0.1", port, strictPort: true },
  preview: { host: "127.0.0.1", port },
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: { main: resolve(__dirname, "index.html") },
      output: {
        manualChunks(id: string) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("/react/") || id.includes("/react-dom/") || id.includes("/scheduler/")) return "react-vendor";
          return undefined;
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: [resolve(__dirname, "src/__tests__/setup.ts")],
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
}));
