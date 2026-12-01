import { afterEach, describe, expect, it } from "vitest";
import {
  readPersonalizationHistory,
  recordPersonalizedSearch,
  recordPersonalizedWatch,
} from "../lib/personalization";

describe("personalization history", () => {
  afterEach(() => localStorage.clear());

  it("starts empty so new users have no personal recommendations", () => {
    localStorage.setItem("bb-continue-watching", JSON.stringify([
      { id: 157336, type: "movie", title: "Interstellar", progress: 35 },
      { id: 1399, type: "tv", title: "Game of Thrones", season: 1, episode: 3, progress: 60 },
    ]));

    expect(readPersonalizationHistory()).toEqual({ searches: [], watched: [] });
  });

  it("migrates real continue-watching items but ignores demo seed titles", () => {
    localStorage.setItem("bb-continue-watching", JSON.stringify([
      { id: 157336, type: "movie", title: "Interstellar", progress: 35 },
      { id: 123, type: "movie", title: "A watched movie", progress: 5 },
    ]));

    expect(readPersonalizationHistory().watched).toEqual([
      { id: 123, type: "movie", title: "A watched movie" },
    ]);
  });

  it("stores recent searches without duplicate queries", () => {
    recordPersonalizedSearch("  Sci-fi   movies ");
    recordPersonalizedSearch("sci-fi movies");

    expect(readPersonalizationHistory().searches).toEqual(["sci-fi movies"]);
  });

  it("keeps the most recently watched title first and deduplicates it", () => {
    recordPersonalizedWatch({ id: 11, type: "movie", title: "First" });
    recordPersonalizedWatch({ id: 22, type: "tv", title: "Second" });
    recordPersonalizedWatch({ id: 11, type: "movie", title: "First" });

    expect(readPersonalizationHistory().watched).toEqual([
      { id: 11, type: "movie", title: "First" },
      { id: 22, type: "tv", title: "Second" },
    ]);
  });
});