# SteamHarness Website

Watch a 30-second overview or choose one of eight feature videos. The interactive demo follows a single video project from a Bot conversation through a workflow to a Kanban board.

The site uses Vite, React and Tailwind CSS. The release endpoint supplies the Studio version for the Windows x64 installer, the macOS Apple Silicon installer when available, and the release notes. If the channel returns 404, the page links to the setup guide.

[Live website](https://steamharness.yuhe.space/) · [SteamHarness source](https://github.com/steamharness/steamharness) · [简体中文](README.zh-CN.md)

## Develop locally

Use Node.js 24.18.0 or a newer 24.x release.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the URL printed by Vite. In development, the Console and Store links point to the local services. To check the download button against the production release endpoint, run `STEAMHARNESS_SERVICE_CHANNEL=main corepack pnpm dev`.

## Preview the videos

The site serves MP4 files, WebP artwork and WebVTT captions from [public/films](public/films). Open the browser’s Network panel and reload the page. No MP4 should load until you select a video. Open one in a narrow portrait viewport to check the portrait cut. The player starts with AI narration and captions in the site's language. Use the audio selector to switch between Mandarin and English without losing your place. Change captions separately in the browser's video controls.

The Mandarin videos and their two caption tracks live in `public/films/`. The English videos and caption tracks live in `public/films/en/`. Both versions use the same Chinese interface illustrations. Each voice has its own cue times, shared by the landscape and portrait cuts.

## Verify and publish

```sh
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

On each push to `main`, GitHub Actions runs these checks and publishes `dist/` to GitHub Pages.

[Deployment workflow](.github/workflows/pages.yml) · [MIT license](LICENSE)
