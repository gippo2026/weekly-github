import type { TrendingRepo } from "../api/trending.ts";

export type SortKey = "gain" | "stars" | "forks";

export interface BoardSearch {
  sort: SortKey;
  language: string;
  q: string;
  week: string;
}

export const sortOptions: { key: SortKey; label: string; short: string }[] = [
  { key: "gain", label: "Weekly gain", short: "stars gained this week" },
  { key: "stars", label: "Total stars", short: "total stars" },
  { key: "forks", label: "Forks", short: "forks" },
];
export const sortLabels = Object.fromEntries(
  sortOptions.map((option) => [option.key, option.short]),
) as Record<SortKey, string>;

const sorts = sortOptions.map((option) => option.key);

export const defaultBoardSearch: BoardSearch = {
  sort: "gain",
  language: "all",
  q: "",
  week: "",
};

export function validateBoardSearch(search: Record<string, unknown>): BoardSearch {
  const sort = search.sort;
  const week = typeof search.week === "string" ? search.week : "";

  return {
    sort: sorts.includes(sort as SortKey) ? (sort as SortKey) : "gain",
    language:
      typeof search.language === "string" && search.language !== "all" ? search.language : "all",
    q: typeof search.q === "string" ? search.q : "",
    week: /^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/.test(week) ? week : "",
  };
}

const sortFields: Record<SortKey, "starsThisWeek" | "stars" | "forks"> = {
  gain: "starsThisWeek",
  stars: "stars",
  forks: "forks",
};

export function selectRepos(
  allRepos: TrendingRepo[],
  sort: SortKey,
  language: string,
  query: string,
): TrendingRepo[] {
  const needle = query.trim().toLowerCase();
  const filtered = allRepos.filter((repo) => {
    const matchesLanguage = language === "all" || repo.language === language;
    const matchesQuery =
      needle === "" ||
      `${repo.fullName} ${repo.description} ${repo.language ?? ""}`.toLowerCase().includes(needle);
    return matchesLanguage && matchesQuery;
  });

  const field = sortFields[sort];
  return [...filtered].sort((a, b) => {
    const delta = b[field] - a[field];
    return delta === 0 ? a.rank - b.rank : delta;
  });
}
