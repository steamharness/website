import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
  window.history.replaceState(null, "", window.location.pathname);
  // jsdom does not implement layout or scrolling. Observe the element selected on mount.
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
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
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("website visitor journeys", () => {
  it("leads to the configured Windows Studio download and keeps service entry points", () => {
    render(<App />);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    for (const id of ["top", "studio", "product", "ecosystem", "resources", "films"]) {
      expect(document.getElementById(id)).not.toBeNull();
    }
    expect(screen.getByRole("link", {name: "查看发布流程"})).toHaveAttribute(
      "href", new URL("guides/studio/assistant#提交商店审核", SITE_LINKS.docs).href,
    );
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
    for (const link of screen.getAllByRole("link", { name: /^进入控制台/u })) {
      expect(link).toHaveAttribute("href", SITE_LINKS.console);
    }
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "进入控制台" })).toHaveAttribute("href", SITE_LINKS.console);
    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "进入控制台" })).toHaveAttribute("href", SITE_LINKS.console);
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
    const githubRelease = `${SITE_LINKS.repository}/releases/tag/studio/v${version}`;
    expect(screen.getByRole("link", { name: "GitHub 备用下载" })).toHaveAttribute("href", githubRelease);
    for (const link of screen.getAllByRole("link", { name: "下载 Studio · Windows x64" })) {
      expect(link).toHaveAttribute("href", windowsHref);
    }
    expect(screen.getByRole("link", { name: "下载 Studio · macOS Apple Silicon" })).toHaveAttribute("href", macosHref);
    await act(async () => { setWebsiteLocalePreference("en"); });
    expect(screen.getByRole("link", { name: "Download Studio · macOS Apple Silicon" })).toHaveAttribute("href", macosHref);
    expect(screen.getByRole("link", { name: "GitHub release" })).toHaveAttribute("href", githubRelease);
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
        "帮我做一支 18 秒的 Bot 助手介绍片。",
      ),
    ).toBeVisible();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Workflow" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(
      within(screen.getByRole("tabpanel")).getByText("读取分镜"),
    ).toBeVisible();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Kanban" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(
      within(screen.getByRole("tabpanel")).getByText("系列作品"),
    ).toBeVisible();
    expect(screen.queryByText("读取分镜")).not.toBeInTheDocument();
    const panel = within(screen.getByRole("tabpanel"));
    expect(panel.getAllByRole("listitem")).toHaveLength(3);
    fireEvent.click(panel.getByRole("button", { name: /工作流/u }));
    expect(screen.getByRole("dialog").querySelector("video")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/flow.mp4`);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Studio 的 Kanban 运行界面" }));
    expect(within(screen.getByRole("dialog")).getByRole("img")).toHaveAttribute("src", `${import.meta.env.BASE_URL}studio/zh-cn/kanban.webp`);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("界面示意")).toBeVisible();
  });

  it("scrolls to the requested section when opening a deep link", async () => {
    window.history.replaceState(null, "", "#studio");
    render(<App />);
    const scroll = vi.mocked(HTMLElement.prototype.scrollIntoView);
    await waitFor(() => expect(scroll).toHaveBeenCalledOnce());
    expect(scroll.mock.contexts[0]).toBe(document.getElementById("studio"));
  });

  it("closes mobile navigation and focuses the selected section", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "打开导航菜单" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("link", { name: "进入控制台" })).toHaveAttribute("href", SITE_LINKS.console);
    expect(within(dialog).getByRole("link", { name: "运行指南" })).toHaveAttribute(
      "href",
      "#product",
    );
    fireEvent.click(within(dialog).getByRole("link", { name: "运行指南" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(document.getElementById("product")).toHaveFocus());
  });

  it("updates content, document metadata, and the saved locale together", async () => {
    render(<App />);
    await act(async () => {
      setWebsiteLocalePreference("en");
    });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Build AI tools you can reuse",
    );
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByRole("link", {name: "Read the Trace guide"})).toHaveAttribute("href", new URL("en/guides/studio/run-debug#read-trace", SITE_LINKS.docs).href);
    expect(screen.getByRole("link", {name: "Read the publishing guide"})).toHaveAttribute("href", new URL("en/guides/studio/assistant#submit-a-project-for-store-review", SITE_LINKS.docs).href);
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "Go to Console" })).toHaveAttribute("href", SITE_LINKS.console);
    expect(screen.getByRole("tab", { name: "Bot" })).toBeVisible();
    expect(screen.queryByRole("tab", { name: "Conversation" })).not.toBeInTheDocument();
    expect(document.title).toBe(
      "SteamHarness Studio · Build AI tools you can reuse",
    );
    expect(localStorage.getItem(WEBSITE_LOCALE_STORAGE_KEY)).toBe("en");
    expect(
      screen.getByRole("region", { name: "Studio project preview" }),
    ).toBeVisible();
  });
});

describe("Studio films", () => {
  it("only loads a selected clip and pauses the old one on navigation and close", () => {
    render(<App />);
    expect(document.querySelector("video, source, track")).toBeNull();
    const gallery = within(screen.getByRole("region", { name: "Studio 功能短片" }));
    expect(gallery.getAllByRole("listitem")).toHaveLength(8);
    fireEvent.click(screen.getByRole("button", { name: /观看 Studio 介绍/u }));
    const dialog = screen.getByRole("dialog");
    const video = dialog.querySelector("video")!;
    expect(video).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/overview.mp4`);
    expect(video.controls && video.playsInline && video.autoplay).toBe(true);
    expect(video.querySelectorAll("track")).toHaveLength(2);
    expect(video.querySelector("track[default]")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/overview.zh.vtt`);
    expect(within(dialog).getByRole("combobox", { name: "解说语言" })).toHaveValue("zh");
    fireEvent.click(within(dialog).getByRole("button", { name: "下一部短片" }));
    expect(video.isConnected).toBe(false);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledOnce();
    expect(dialog.querySelector("video")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/desk.mp4`);
    fireEvent.click(within(dialog).getByRole("button", { name: "上一部短片" }));
    expect(dialog.querySelector("video")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/overview.mp4`);
    fireEvent.click(within(dialog).getByRole("button", { name: "关闭" }));
    expect(document.querySelector("video")).toBeNull();
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(3);
  });

  it("selects the portrait file and English captions on a narrow portrait viewport", async () => {
    render(<App />);
    await act(async () => { setWebsiteLocalePreference("en"); });
    vi.mocked(window.matchMedia).mockReturnValueOnce({matches: true} as MediaQueryList);
    fireEvent.click(screen.getByRole("button", { name: /Bot assistant/ }));
    const video = screen.getByRole("dialog").querySelector("video")!;
    expect(video).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/en/bot-portrait.mp4`);
    expect(video.querySelector("track[default]")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/en/bot.en.vtt`);
    fireEvent.error(video);
    expect(screen.getByRole("alert")).toHaveTextContent("The video could not load.");
    expect(screen.getByRole("link", {name: "Open alternate MP4"})).toHaveAttribute(
      "href", `${import.meta.env.BASE_URL}films/en/bot.mp4`,
    );
    fireEvent.click(screen.getByRole("button", {name: "Next video"}));
    expect(document.querySelector("video")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/en/flow-portrait.mp4`);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
  });

  it("changes only the narration, preserves the paused position and keeps the dub for the next film", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /观看 Studio 介绍/u }));
    const first = document.querySelector("video")!;
    Object.defineProperties(first, {
      readyState: { value: 4 },
      textTracks: { value: [{ mode: "showing", language: "zh-CN" }] },
    });
    first.currentTime = 7.16;
    first.playbackRate = 1.25;
    first.volume = 0.6;
    first.muted = true;
    fireEvent.change(screen.getByRole("combobox", { name: "解说语言" }), { target: { value: "en" } });
    const second = document.querySelector("video")!;
    expect(first.isConnected).toBe(false);
    expect(second).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/en/overview.mp4`);
    expect(second.autoplay).toBe(false);
    fireEvent.loadedMetadata(second);
    expect(second.currentTime).toBeCloseTo(7.16);
    expect(second.volume).toBeCloseTo(0.6);
    expect(second.muted).toBe(true);
    expect(second.playbackRate).toBe(1.25);
    expect(second.querySelector("track[default]")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/en/overview.zh.vtt`);
    fireEvent.click(screen.getByRole("button", { name: "下一部短片" }));
    const third = document.querySelector("video")!;
    fireEvent.loadedMetadata(third);
    expect(third).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/en/desk.mp4`);
    expect(third.currentTime).toBe(0);
    expect(third.autoplay).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
  });

  it("opens the film shown in the Bot reply and pauses it when the page is hidden", () => {
    render(<App />);
    fireEvent.click(within(screen.getByRole("tabpanel")).getByRole("button", { name: /Bot 助手介绍/u }));
    expect(document.querySelector("video")).toHaveAttribute("src", `${import.meta.env.BASE_URL}films/bot.mp4`);
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
