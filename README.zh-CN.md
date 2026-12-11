# SteamHarness 官网

官网介绍 SteamHarness，提供 Windows x64 版 Studio 下载，并展示 Bot、Workflow 和 Kanban 在工作站里的界面。站点使用 Vite、React 和 Tailwind CSS 构建。Studio 下载按钮从公开发行接口读取版本信息。

[访问官网](https://steamharness.yuhe.space/) · [SteamHarness 源码](https://github.com/steamharness/steamharness) · [English](README.md)

## 本地开发

使用 Node.js 24.18.0 或同一主版本的较新版本。

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

打开 Vite 在终端显示的地址。开发时，控制台和 Store 的入口指向本机服务。要用正式发行接口验证下载按钮，运行 `STEAMHARNESS_SERVICE_CHANNEL=main corepack pnpm dev`。

## 验证与发布

```sh
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

每次推送 `main`，GitHub Actions 都会运行这些检查，并将 `dist/` 发布到 GitHub Pages。

[部署工作流](.github/workflows/pages.yml) · [MIT 许可证](LICENSE)
