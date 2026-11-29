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
