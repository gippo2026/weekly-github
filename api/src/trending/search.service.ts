import {
  BadRequestException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { SnapshotService } from './snapshot.service.js';
import {
  rankRepos,
  searchTerms,
  type GainEntry,
  type SearchItem,
} from './search.ranking.js';
import type { SearchResponse, TrendingResponse } from './trending.types.js';

interface GitHubSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: SearchItem[];
}

@Injectable()
export class SearchService {
  private readonly token = process.env.GITHUB_TOKEN;

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly snapshots: SnapshotService,
  ) {}

  async search(query: string): Promise<SearchResponse> {
    const q = query.trim();
    if (!q || q.length > 256) {
      throw new BadRequestException('Search query must be 1 to 256 characters');
    }

    const cacheKey = `github-search:v3:${q}`;
    const cached = await this.cacheManager.get<SearchResponse>(cacheKey);
    if (cached) {
      return cached;
    }

    const page = await this.fetchPage(q);
    const gains = await this.gainIndex();
    const result: SearchResponse = {
      query: q,
      totalCount: page.total_count ?? 0,
      incomplete: page.incomplete_results ?? false,
      repos: rankRepos(page.items ?? [], searchTerms(q), q, gains),
    };
    await this.cacheManager.set(cacheKey, result, 300_000);
    return result;
  }

  private async fetchPage(query: string): Promise<GitHubSearchResponse> {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=30`;
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'weekly-repos/1.0',
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    let response: Response;
    try {
      response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new ServiceUnavailableException(
        'GitHub search is temporarily unavailable',
      );
    }

    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new ServiceUnavailableException(
          'GitHub search rate limit reached. Try again in a minute.',
        );
      }
      throw new ServiceUnavailableException(
        'GitHub search is temporarily unavailable',
      );
    }

    return (await response.json()) as GitHubSearchResponse;
  }

  private async gainIndex(): Promise<Map<string, GainEntry>> {
    const key = 'github-search:gain-index';
    const cached = await this.cacheManager.get<Record<string, GainEntry>>(key);
    if (cached) {
      return new Map(Object.entries(cached));
    }

    const weeks = await this.snapshots.list();
    const entries = new Map<string, GainEntry>();
    const snapshots = await Promise.all(
      weeks.map((week) => this.snapshots.get(week)),
    );
    for (const snapshot of snapshots) {
      this.addSnapshot(snapshot, entries);
    }

    await this.cacheManager.set(key, Object.fromEntries(entries), 300_000);
    return entries;
  }

  private addSnapshot(
    snapshot: TrendingResponse | null,
    entries: Map<string, GainEntry>,
  ): void {
    if (!snapshot) {
      return;
    }
    for (const repo of snapshot.repos) {
      const key = repo.fullName.toLowerCase();
      const current = entries.get(key);
      if (!current || repo.starsThisWeek > current.gain) {
        entries.set(key, { gain: repo.starsThisWeek, week: snapshot.week });
      }
    }
  }
}
