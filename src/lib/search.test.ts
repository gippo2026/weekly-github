import { describe, expect, it } from "vite-plus/test";
import type { TrendingRepo } from "../api/trending.ts";
import { selectRepos } from "./search.ts";

const repos: TrendingRepo[] = [
  {
    rank: 1,
    owner: "a",
    name: "small",
    fullName: "a/small",
    url: "https://github.com/a/small",
    description: "A tiny tool",
    language: "TypeScript",
    stars: 100,
    forks: 10,
    starsThisWeek: 50,
  },
  {
    rank: 2,
    owner: "b",
    name: "big",
    fullName: "b/big",
    url: "https://github.com/b/big",
    description: "A large tool",
    language: "Go",
    stars: 900,
    forks: 5,
    starsThisWeek: 20,
  },
  {
    rank: 3,
    owner: "c",
    name: "tied",
    fullName: "c/tied",
    url: "https://github.com/c/tied",
    description: "Another tool",
    language: "TypeScript",
    stars: 900,
    forks: 30,
    starsThisWeek: 20,
  },
];

describe("selectRepos", () => {
  it("sorts by the chosen field and keeps trending rank as the tie-breaker", () => {
    expect(selectRepos(repos, "gain", "all", "").map((r) => r.fullName)).toEqual([
      "a/small",
      "b/big",
      "c/tied",
    ]);
    expect(selectRepos(repos, "stars", "all", "").map((r) => r.fullName)).toEqual([
      "b/big",
      "c/tied",
      "a/small",
    ]);
    expect(selectRepos(repos, "forks", "all", "").map((r) => r.fullName)).toEqual([
      "c/tied",
      "a/small",
      "b/big",
    ]);
  });

  it("filters by language and query before sorting", () => {
    expect(selectRepos(repos, "stars", "TypeScript", "tiny").map((r) => r.fullName)).toEqual([
      "a/small",
    ]);
    expect(selectRepos(repos, "gain", "Go", "tiny")).toEqual([]);
  });
});
