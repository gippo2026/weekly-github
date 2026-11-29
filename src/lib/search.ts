export type SortKey = "gain" | "stars" | "forks";

export interface BoardSearch {
  sort: SortKey;
  language: string;
  q: string;
  week: string;
}

const sorts: SortKey[] = ["gain", "stars", "forks"];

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
