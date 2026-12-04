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

export interface SearchRepo {
  fullName: string;
  owner: string;
  name: string;
  url: string;
  description: string;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  bestGain: number | null;
  bestWeek: string | null;
}

export interface SearchResponse {
  query: string;
  totalCount: number;
  incomplete: boolean;
  repos: SearchRepo[];
}
