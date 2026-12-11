# SteamHarness 官网

SteamHarness 的公开官网使用 Vite、React 和 Tailwind CSS 构建。首页提供 Windows x64 下载、Store、文档链接和双语 Studio 截图。下载版本由公开 Server 接口提供。

## 本地开发

使用 Node.js 24.18.0 或同一主版本的较新版本。

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

打开终端显示的地址。开发服务器默认使用本机控制台和 Store。要用正式服务验证下载，可以运行 `STEAMHARNESS_SERVICE_CHANNEL=main corepack pnpm dev`。

## 验证与发布

```sh
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

推送 `main` 时，GitHub Actions 运行这些检查并将 `dist/` 发布到 GitHub Pages。官网地址是 [steamharness.yuhe.space](https://steamharness.yuhe.space/)。
