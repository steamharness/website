/**
 * 官网的外链配置。
 *
 * Vite 按 dev、main 注入对应服务地址，显式 VITE_STEAMHARNESS_* 配置优先。
 * 默认值也由当前渠道提供；Store 与文档站各自使用独立入口。
 */

export interface SiteLinks {
  console: string;
  store: string;
  docs: string;
  studio: string;
  repository: string;
}

declare const __STEAMHARNESS_DEFAULT_SITE_LINKS__: Omit<SiteLinks, "studio" | "repository">;
const DEFAULT_LINKS = __STEAMHARNESS_DEFAULT_SITE_LINKS__;

export const SITE_LINKS: SiteLinks = {
  repository: "https://github.com/steamharness/steamharness",
  console: normalizeLink(import.meta.env.VITE_STEAMHARNESS_CONSOLE_URL, DEFAULT_LINKS.console),
  store: normalizeLink(import.meta.env.VITE_STEAMHARNESS_STORE_URL, DEFAULT_LINKS.store),
  docs: normalizeLink(import.meta.env.VITE_STEAMHARNESS_DOCS_URL, DEFAULT_LINKS.docs),
  studio: `${normalizeLink(import.meta.env.VITE_STEAMHARNESS_CONSOLE_URL, DEFAULT_LINKS.console).replace(/\/$/, "")}/api/studio/releases/${import.meta.env.VITE_STEAMHARNESS_SERVICE_CHANNEL}/latest/download`,
};

export function docsPage(language: string, route = ""): string {
  const base = SITE_LINKS.docs.replace(/\/$/u, "") + "/";
  return new URL(`${language === "en" ? "en/" : ""}${route}`, base).href;
}

export interface StudioDownload {
  href: string;
  macosHref?: string;
  githubRelease?: string;
  version: string;
  docsUrls: Record<"zh-CN" | "en", string>;
}

export type StudioReleaseStatus =
  | { state: "ready"; release: StudioDownload }
  | { state: "missing" }
  | { state: "unknown" };

export async function loadStudioDownload(signal: AbortSignal): Promise<StudioReleaseStatus> {
  const metadata = SITE_LINKS.studio.replace(/\/download$/u, "");
  try {
    const response = await fetch(metadata, { signal, cache: "no-store" });
    if (response.status === 404) return { state: "missing" };
    if (!response.ok) return { state: "unknown" };
    const { releaseId, version, distribution, docsUrls, macos } = await response.json();
    if (typeof releaseId !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/u.test(releaseId) || releaseId === "latest"
      || typeof version !== "string" || !/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*)?$/u.test(version)) return { state: "unknown" };
    const publicRelease = distribution === "github";
    const docsOrigin = publicRelease ? "https://docs.steamharness.yuhe.space" : SITE_LINKS.docs;
    const releaseRoot = publicRelease ? "/guides/releases" : "/enhanced/releases";
    const route = `${releaseRoot}/studio/v${version}/`;
    const zh = new URL(route, docsOrigin).href;
    const en = new URL(`/en${route}`, docsOrigin).href;
    if (docsUrls?.["zh-CN"] !== zh || docsUrls?.en !== en) return { state: "unknown" };
    const href = metadata.replace(/\/latest$/u, `/${releaseId}/download`);
    const release: StudioDownload = { href, version, docsUrls: { "zh-CN": zh, en } };
    if (publicRelease) release.githubRelease = `${SITE_LINKS.repository}/releases/tag/studio/v${version}`;
    if (macos?.platform === "darwin-arm64") {
      const macosUrl = new URL(href);
      macosUrl.searchParams.set("platform", macos.platform);
      release.macosHref = macosUrl.href;
    }
    return { state: "ready", release };
  } catch {
    return { state: "unknown" };
  }
}

/** 只接受不带凭据的 http(s) 绝对地址，配置错误时回退到当前渠道默认值。 */
export function normalizeLink(value: string | undefined, fallback: string): string {
  if (typeof value !== "string" || !value.trim() || value.length > 2_048) return fallback;
  try {
    const url = new URL(value.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return fallback;
    return url.toString();
  } catch {
    return fallback;
  }
}
