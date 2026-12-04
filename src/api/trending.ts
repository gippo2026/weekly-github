import { queryOptions } from "@tanstack/react-query";

// The API's types are the single source of truth for the client contract.
import type {
  SearchRepo,
  SearchResponse,
  TrendingRepo,
  TrendingResponse,
} from "../../api/src/trending/trending.types.ts";
export type { SearchRepo, SearchResponse, TrendingRepo, TrendingResponse };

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

export const searchOptions = (query: string) =>
  queryOptions({
    queryKey: ["github-search", query],
    queryFn: () => fetchJson<SearchResponse>(`/api/trending/search?q=${encodeURIComponent(query)}`),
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
