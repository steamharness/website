export const films = [
  { id: "overview", title: "overviewTitle", description: "overviewSummary" },
  { id: "desk", title: "deskTitle", description: "deskSummary" },
  { id: "bot", title: "botTitle", description: "botSummary" },
  { id: "flow", title: "flowTitle", description: "flowSummary" },
  { id: "board", title: "boardTitle", description: "boardSummary" },
  { id: "link", title: "linkTitle", description: "linkSummary" },
  { id: "trace", title: "traceTitle", description: "traceSummary" },
  { id: "team", title: "teamTitle", description: "teamSummary" },
  { id: "store", title: "storeFilmTitle", description: "storeSummary" },
] as const;

export type Film = (typeof films)[number];
export type FilmId = Film["id"];

export type Narration = "zh" | "en";

export function filmAsset(
  id: FilmId,
  extension: "webp" | "mp4" | "en.vtt" | "zh.vtt",
  portrait = false,
  narration: Narration = "zh",
) {
  // Each dub has its own timings for both caption tracks. Posters are shared.
  const directory = narration === "en" && extension !== "webp" ? "en/" : "";
  const name = extension === "webp" && id === "overview" ? "hero" : id;
  const suffix = extension === "mp4" && portrait ? "-portrait" : "";
  return `${import.meta.env.BASE_URL}films/${directory}${name}${suffix}.${extension}`;
}
