import { describe, expect, it } from "vite-plus/test";
import type { TrendingRepo } from "../api/trending.ts";
import { toCsv, toMarkdown } from "./export.ts";
import { validateBoardSearch } from "./search.ts";

const repo: TrendingRepo = {
  rank: 1,
  owner: "owner",
  name: "repo",
  fullName: "owner/repo",
  url: "https://github.com/owner/repo",
  description: "A useful repository.",
  language: "TypeScript",
  stars: 1234,
  forks: 56,
  starsThisWeek: 789,
};

describe("export", () => {
  it("renders a markdown table", () => {
    expect(toMarkdown("2026-W48", [repo])).toContain(
      "| 1 | [owner/repo](https://github.com/owner/repo) | TypeScript | 1234 | 56 | +789 |",
    );
  });

  it("escapes commas in CSV", () => {
    expect(toCsv([{ ...repo, description: 'a, "quoted" value' }])).toContain(
      "1,owner/repo,TypeScript,1234,56,789",
    );
  });

  it("neutralizes CSV formula injection", () => {
    const csv = toCsv([{ ...repo, fullName: "=cmd|/c calc", language: "@x" }]);
    expect(csv).toContain("'=cmd|/c calc");
    expect(csv).toContain("'@x");
    expect(csv).not.toMatch(/(^|,)=cmd/);
  });
});

describe("validateBoardSearch", () => {
  it("falls back to safe defaults", () => {
    expect(validateBoardSearch({ sort: "nope", week: "../etc" })).toEqual({
      sort: "gain",
      language: "all",
      q: "",
      week: "",
    });
  });

  it("keeps valid values", () => {
    expect(
      validateBoardSearch({
        sort: "stars",
        language: "Go",
        q: "chrome",
        week: "2026-W48",
      }),
    ).toEqual({
      sort: "stars",
      language: "Go",
      q: "chrome",
      week: "2026-W48",
    });
  });
});
