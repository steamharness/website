# SteamHarness Website

The SteamHarness homepage introduces the project, links to the Windows x64 Studio download, and shows what Bots, workflows, and boards look like in Studio. The site is built with Vite, React, and Tailwind CSS. The Studio download button reads version information from the public release endpoint.

[Live website](https://steamharness.yuhe.space/) · [SteamHarness source](https://github.com/steamharness/steamharness) · [简体中文](README.zh-CN.md)

## Develop locally

Use Node.js 24.18.0 or a newer 24.x release.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the URL printed by Vite. In development, the Console and Store links point to the local services. To check the download button against the production release endpoint, run `STEAMHARNESS_SERVICE_CHANNEL=main corepack pnpm dev`.

## Verify and publish

```sh
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

On each push to `main`, GitHub Actions runs these checks and publishes `dist/` to GitHub Pages.

[Deployment workflow](.github/workflows/pages.yml) · [MIT license](LICENSE)
