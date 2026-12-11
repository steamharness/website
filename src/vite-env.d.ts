/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STEAMHARNESS_SERVICE_CHANNEL: "dev" | "main";
  /** 控制台入口。 */
  readonly VITE_STEAMHARNESS_CONSOLE_URL?: string;
  /** 商店入口。 */
  readonly VITE_STEAMHARNESS_STORE_URL?: string;
  /** 文档站入口。 */
  readonly VITE_STEAMHARNESS_DOCS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
