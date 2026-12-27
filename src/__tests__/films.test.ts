import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { filmAsset, films, type FilmId, type Narration } from "@/lib/films";

function asset(url: string) {
  expect(url.startsWith(import.meta.env.BASE_URL)).toBe(true);
  return readFileSync(resolve("public", url.slice(import.meta.env.BASE_URL.length)));
}

function cueTimes(id: FilmId, narration: Narration, language: Narration) {
  const file = asset(filmAsset(id, `${language}.vtt`, false, narration));
  const [header, ...blocks] = file.toString().trim().split(/\r?\n\r?\n/u);
  expect(header).toBe("WEBVTT");
  let previousEnd = 0;
  return blocks.map((block) => {
    const [time, caption] = block.split(/\r?\n/u);
    expect(caption?.trim()).toBeTruthy();
    const match = /^00:00:(\d{2}\.\d{3}) --> 00:00:(\d{2}\.\d{3})$/u.exec(time);
    expect(match).not.toBeNull();
    const start = Number(match![1]);
    const end = Number(match![2]);
    expect(start).toBeGreaterThanOrEqual(previousEnd);
    expect(end - start).toBeGreaterThanOrEqual(1);
    expect(end).toBeLessThanOrEqual(id === "overview" ? 30 : 18);
    previousEnd = end;
    return [start, end];
  });
}

describe("Studio media published by Pages", () => {
  it("lists the overview once, followed by eight distinct feature films", () => {
    expect(films[0].id).toBe("overview");
    expect(films).toHaveLength(9);
    expect(new Set(films.map(({ id }) => id)).size).toBe(films.length);
  });

  it.each(films)("ships both dubs in both orientations with timed captions for $id", ({ id }) => {
    const cover = asset(filmAsset(id, "webp"));
    expect(cover.toString("ascii", 8, 12)).toBe("WEBP");
    const urls = new Set<string>();
    for (const narration of ["zh", "en"] as const) {
      for (const portrait of [false, true]) {
        const url = filmAsset(id, "mp4", portrait, narration);
        urls.add(url);
        const file = asset(url);
        expect(file.toString("ascii", 4, 8)).toBe("ftyp");
        expect(file.indexOf("moov")).toBeGreaterThan(0);
        expect(file.indexOf("moov")).toBeLessThan(file.indexOf("mdat"));
        expect(file.includes("mp4a")).toBe(true);
      }
      const timings = cueTimes(id, narration, "zh");
      expect(timings).toEqual(cueTimes(id, narration, "en"));
      // The opening breath and music-only ending do not need caption cues.
      expect(timings[0][0]).toBeLessThan(1);
      expect(timings.at(-1)![1]).toBeGreaterThan(id === "overview" ? 28 : 14);
    }
    expect(urls.size).toBe(4);
  });
});
