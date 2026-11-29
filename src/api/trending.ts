import { queryOptions } from "@tanstack/react-query";

export interface TrendingRepo {
  rank: number;
  owner: string;
  name: string;
  fullName: string;
  url: string;
  description: string;
  language: string | null;
  stars: number;
  forks: number;
  starsThisWeek: number;
}

export interface TrendingResponse {
  week: string;
  weekStart: string;
  fetchedAt: string;
  source: string;
  repos: TrendingRepo[];
}

export interface WeekList {
  weeks: string[];
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return (await response.json()) as T;
}

export const weeksOptions = () =>
  queryOptions({
    queryKey: ["trending-weeks"],
    queryFn: () => fetchJson<WeekList>("/api/trending/weeks"),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

/** One cache entry per ISO week, so rotation happens at Monday 00:00 UTC. */
export const trendingOptions = (week: string) =>
  queryOptions({
    queryKey: ["trending", week],
    queryFn: () => fetchJson<TrendingResponse>(`/api/trending/${encodeURIComponent(week)}`),
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
