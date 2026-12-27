# SteamHarness 官网

在官网上可以看 30 秒的 Studio 总览，也可以从八支短片里挑一项功能。切换项目演示里的 Bot、Workflow 和 Kanban 标签，看看同一个视频项目如何从对话进入渲染，再到看板里播放成片。

官网用 Vite、React 和 Tailwind CSS 构建。Windows x64 下载和更新日志对应发行接口返回的同一个版本。有 macOS Apple Silicon 安装包时，页面也会显示该版本的下载按钮。如果当前渠道返回 404，页面会提供安装指南。

[访问官网](https://steamharness.yuhe.space/) · [SteamHarness 源码](https://github.com/steamharness/steamharness) · [English](README.md)

## 本地开发

使用 Node.js 24.18.0 或同一主版本的较新版本。

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

打开 Vite 在终端显示的地址。开发时，控制台和 Store 的入口指向本机服务。要用正式发行接口验证下载按钮，运行 `STEAMHARNESS_SERVICE_CHANNEL=main corepack pnpm dev`。

## 预览视频

[public/films](public/films) 存放 MP4 视频、WebP 图片和 WebVTT 字幕。打开浏览器开发者工具的「网络」面板，刷新首页，确认选中影片后才请求 MP4。把窗口调成手机竖屏尺寸后再打开影片，检查是否播放竖版。

播放器默认使用页面语言的 AI 解说和字幕。用播放器右上角的菜单切换普通话和英语，播放进度会保留。要切换或关闭字幕，使用浏览器的视频控件。

`public/films/` 存放普通话版和配套的中英文字幕，`public/films/en/` 存放英语版和配套字幕。两版共用中文界面示意图。每种解说都有自己的字幕时间轴，同一种语言的横竖版时间一致。

## 验证与发布

```sh
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

每次推送 `main`，GitHub Actions 都会运行这些检查，并将 `dist/` 发布到 GitHub Pages。

[部署工作流](.github/workflows/pages.yml) · [MIT 许可证](LICENSE)
