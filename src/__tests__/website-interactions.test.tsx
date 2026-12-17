import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import {
  initWebsiteI18n,
  setWebsiteLocalePreference,
  WEBSITE_LOCALE_STORAGE_KEY,
} from "@/i18n";
import { SITE_LINKS } from "@/lib/links";
import { THEME_STORAGE_KEY } from "@/state";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
  localStorage.clear();
  localStorage.setItem(THEME_STORAGE_KEY, "light");
  localStorage.setItem(WEBSITE_LOCALE_STORAGE_KEY, "zh-CN");
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  initWebsiteI18n({ preference: "zh-CN", systemLanguages: ["zh-CN"] });
});
afterEach(() => vi.unstubAllGlobals());

describe("website visitor journeys", () => {
  it("leads to the configured Windows Studio download and keeps service entry points", () => {
    render(<App />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    for (const link of screen.getAllByRole("link", {
      name: "下载 Studio · Windows x64",
    })) {
      expect(link).toHaveAttribute("href", SITE_LINKS.studio);
    }
    expect(screen.getByRole("link", { name: "浏览商店" })).toHaveAttribute(
      "href",
      SITE_LINKS.store,
    );
    expect(
      screen.getByRole("link", { name: /CLI 参考/ }),
    ).toHaveAttribute("href", new URL("cli/overview", SITE_LINKS.docs).href);
    for (const link of screen.getAllByRole("link", { name: /^去到控制台/u })) {
      expect(link).toHaveAttribute("href", SITE_LINKS.console);
    }
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "去到控制台" })).toHaveAttribute("href", SITE_LINKS.console);
    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "去到控制台" })).toHaveAttribute("href", SITE_LINKS.console);
  });

  it("opens the setup guide for a channel without a published installer", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 404 }));
    render(<App />);
    expect(await screen.findByRole("link", { name: "Studio 安装指南" })).toHaveAttribute("href", new URL("guides/studio/installation", SITE_LINKS.docs).href);
    expect(screen.queryByRole("link", {name: "下载 Studio · Windows x64"})).toBeNull();
    expect(screen.queryByRole("link", {name: "下载 Studio · macOS Apple Silicon"})).toBeNull();
    await act(async () => { setWebsiteLocalePreference("en"); });
    expect(screen.getByRole("link", { name: "Studio setup guide" })).toHaveAttribute("href", new URL("en/guides/studio/installation", SITE_LINKS.docs).href);
  });

  it("pairs every download with the same release ID and localizes its version notes", async () => {
    const version = "0.1.15";
    const zh = `https://docs.steamharness.yuhe.space/guides/releases/studio/v${version}/`;
    const en = `https://docs.steamharness.yuhe.space/en/guides/releases/studio/v${version}/`;
    const windowsHref = SITE_LINKS.studio.replace("/latest/download", "/selected-build/download");
    const macosHref = `${windowsHref}?platform=darwin-arm64`;
    vi.mocked(fetch).mockResolvedValue(Response.json({
      releaseId: "selected-build", version, distribution: "github", docsUrls: { "zh-CN": zh, en },
      macos: { platform: "darwin-arm64", downloadUrl: "https://untrusted.example/installer" },
    }));
    render(<App />);
    const notes = await screen.findByRole("link", { name: "查看 v0.1.15 更新日志" });
    expect(notes).toHaveAttribute("href", zh);
    for (const link of screen.getAllByRole("link", { name: "下载 Studio · Windows x64" })) {
      expect(link).toHaveAttribute("href", windowsHref);
    }
    expect(screen.getByRole("link", { name: "下载 Studio · macOS Apple Silicon" })).toHaveAttribute("href", macosHref);
    await act(async () => { setWebsiteLocalePreference("en"); });
    expect(screen.getByRole("link", { name: "Download Studio · macOS Apple Silicon" })).toHaveAttribute("href", macosHref);
    expect(screen.getByRole("link", { name: "View v0.1.15 release notes" })).toHaveAttribute("href", en);
  });

  it("switches the illustrated project and exposes only the selected panel", () => {
    render(<App />);
    expect(screen.getByRole("tab", { name: "Bot" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      within(screen.getByRole("tabpanel")).getByText(
        "发布前还有哪些事要做？",
      ),
    ).toBeVisible();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Workflow" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(
      within(screen.getByRole("tabpanel")).getByText("读取清单文件"),
    ).toBeVisible();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Kanban" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(
      within(screen.getByRole("tabpanel")).getByText("运行回归测试"),
    ).toBeVisible();
    expect(screen.queryByText("读取清单文件")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Studio 的 Kanban 运行界面" }));
    expect(within(screen.getByRole("dialog")).getByRole("img")).toHaveAttribute("src", `${import.meta.env.BASE_URL}studio/zh-cn/kanban.webp`);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("界面示意")).toBeVisible();
  });

  it("closes mobile navigation after an anchor is chosen", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "打开导航菜单" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("link", { name: "去到控制台" })).toHaveAttribute("href", SITE_LINKS.console);
    expect(within(dialog).getByRole("link", { name: "运行指南" })).toHaveAttribute(
      "href",
      "#product",
    );
    fireEvent.click(within(dialog).getByRole("link", { name: "运行指南" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("updates content, document metadata, and the saved locale together", async () => {
    render(<App />);
    await act(async () => {
      setWebsiteLocalePreference("en");
    });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Create, run, and share your harness",
    );
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByRole("link", {name: "Read the Trace guide"})).toHaveAttribute("href", new URL("en/guides/studio/run-debug#read-trace", SITE_LINKS.docs).href);
    expect(screen.getByRole("link", {name: "Read the publishing guide"})).toHaveAttribute("href", new URL("en/enhanced/store/publishing", SITE_LINKS.docs).href);
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "Go to Console" })).toHaveAttribute("href", SITE_LINKS.console);
    expect(screen.getByRole("tab", { name: "Bot" })).toBeVisible();
    expect(screen.queryByRole("tab", { name: "Conversation" })).not.toBeInTheDocument();
    expect(document.title).toBe(
      "SteamHarness Studio · Create, run, and share your harness",
    );
    expect(localStorage.getItem(WEBSITE_LOCALE_STORAGE_KEY)).toBe("en");
    expect(
      screen.getByRole("region", { name: "Studio project preview" }),
    ).toBeVisible();
  });
});
