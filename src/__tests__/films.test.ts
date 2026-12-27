import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { filmAsset, films } from "@/lib/films";

function asset(url: string) {
  expect(url.startsWith(import.meta.env.BASE_URL)).toBe(true);
  return readFileSync(resolve("public", url.slice(import.meta.env.BASE_URL.length)));
}

describe("Studio media published by Pages", () => {
  it("lists the overview once, followed by eight distinct feature films", () => {
    expect(films[0].id).toBe("overview");
    expect(films).toHaveLength(9);
    expect(new Set(films.map(({ id }) => id)).size).toBe(films.length);
  });

  it.each(films)("includes both fast-start MP4s, artwork and synced captions for $id", ({ id }) => {
    const cover = asset(filmAsset(id, "webp"));
    expect(cover.toString("ascii", 8, 12)).toBe("WEBP");
    for (const portrait of [false, true]) {
      const file = asset(filmAsset(id, "mp4", portrait));
      expect(file.toString("ascii", 4, 8)).toBe("ftyp");
      expect(file.indexOf("moov")).toBeGreaterThan(0);
      expect(file.indexOf("moov")).toBeLessThan(file.indexOf("mdat"));
    }
    const cues = (suffix: "zh.vtt" | "en.vtt") => {
      const [header, ...blocks] = asset(filmAsset(id, suffix)).toString().trim().split(/\r?\n\r?\n/u);
      expect(header).toBe("WEBVTT");
      return blocks.map((block) => {
        const [time, caption] = block.split(/\r?\n/u);
        expect(caption?.trim()).toBeTruthy();
        return time;
      });
    };
    const timings = cues("en.vtt");
    expect(timings).toEqual(cues("zh.vtt"));
    expect(timings[0]).toMatch(/^00:00:00\.000 --> /u);
    expect(timings.at(-1)).toMatch(id === "overview" ? /00:00:30\.000$/u : /00:00:18\.000$/u);
  });
});
