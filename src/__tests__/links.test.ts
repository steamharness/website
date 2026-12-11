import { afterEach, describe, expect, it, vi } from "vitest";
import { loadStudioDownload, normalizeLink, SITE_LINKS } from "../lib/links";

afterEach(() => vi.unstubAllGlobals());

describe("website service links", () => {
  it("uses the standalone Store and docs for the configured channel", () => {
    const repository = "https://github.com/steamharness/steamharness";
    const channel = import.meta.env.VITE_STEAMHARNESS_SERVICE_CHANNEL || "dev";
    expect(SITE_LINKS).toEqual(channel === "dev"
      ? { repository, console: "http://localhost:7126/", store: "http://localhost:7129/", docs: "https://docs.steamharness.yuhe.space/", studio: "http://localhost:7126/api/studio/releases/dev/latest/download" }
      : { repository, console: `https://server.steamharness.yuhe.space/`, store: `https://store.steamharness.yuhe.space/`, docs: `https://docs.steamharness.yuhe.space/`, studio: `https://server.steamharness.yuhe.space/api/studio/releases/${channel}/latest/download` });
  });
  it("rejects non-web links and embedded credentials", () => {
    for (const value of ["file:///private", "https://user:secret@host", "broken"]) expect(normalizeLink(value, "https://fallback.example/")).toBe("https://fallback.example/");
    expect(normalizeLink("https://selected.example", "https://fallback.example/")).toBe("https://selected.example/");
  });
  it("omits release links when metadata points to a different version or host", async () => {
    const version = "1.141.0";
    const zh = new URL(`/enhanced/releases/studio/v${version}/`, SITE_LINKS.docs).href;
    const signal = new AbortController().signal;
    const request = vi.fn(async () => Response.json({ releaseId: "selected-build", version, docsUrls: {
      "zh-CN": zh, en: "https://untrusted.example/en/enhanced/releases/studio/v1.141.0/",
    } }));
    vi.stubGlobal("fetch", request);
    expect(await loadStudioDownload(signal)).toEqual({ state: "unknown" });
    expect(request).toHaveBeenCalledWith(SITE_LINKS.studio.replace(/\/download$/u, ""), { signal, cache: "no-store" });
  });
});
