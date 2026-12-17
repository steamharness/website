# 官网修改规则

- 官网通过 GitHub Pages 发布。改动在 `main` 提交并推送，推送前运行 `corepack pnpm typecheck`、`corepack pnpm test`、`corepack pnpm build` 和 `git diff --check`。
- 保持现有 Minimalism & Swiss Style、响应式布局、主题和语言偏好。两种语言同步维护，包括可访问名称、页面标题和描述。
- 官网产品入口统一通过 `SITE_LINKS` 配置。Studio 下载标注平台。根据正式发行接口提供 Windows x64 和 macOS Apple Silicon 入口。演示内容标明是界面示意。
- 构建配置和静态资源都对访客可见。只提交公开素材，凭据和本地构建产物留在检出之外。
