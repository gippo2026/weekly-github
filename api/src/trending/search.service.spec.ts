import { CacheModule } from '@nestjs/cache-manager';
import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SearchService } from './search.service.js';
import { SnapshotService } from './snapshot.service.js';
import type { TrendingResponse } from './trending.types.js';

const snapshot: TrendingResponse = {
  week: '2026-W48',
  weekStart: '2026-11-23T00:00:00.000Z',
  fetchedAt: '2026-11-29T12:00:00.000Z',
  source: 'https://github.com/trending?since=weekly',
  repos: [
    {
      rank: 1,
      owner: 'owner',
      name: 'trended',
      fullName: 'owner/trended',
      url: 'https://github.com/owner/trended',
      description: 'A matching repo.',
      language: 'TypeScript',
      stars: 1000,
      forks: 100,
      starsThisWeek: 500,
    },
  ],
};

function githubItem(
  fullName: string,
  stars: number,
  description = 'A matching repo.',
  topics: string[] = [],
) {
  const [owner, name] = fullName.split('/');
  return {
    full_name: fullName,
    name,
    html_url: `https://github.com/${fullName}`,
    description,
    language: 'TypeScript',
    stargazers_count: stars,
    forks_count: 10,
    topics,
    owner: { login: owner },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('SearchService', () => {
  async function createService() {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CacheModule.register()],
      providers: [
        SearchService,
        {
          provide: SnapshotService,
          useValue: {
            list: vi.fn().mockResolvedValue([snapshot.week]),
            get: vi.fn().mockResolvedValue(snapshot),
          },
        },
      ],
    }).compile();
    return module.get(SearchService);
  }

  function mockFetch(items: unknown[], status = 200) {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: status < 400,
      status,
      json: async () => ({
        total_count: items.length,
        incomplete_results: false,
        items,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  }

  it('ranks a trending match above a bigger repo with no trending data', async () => {
    mockFetch([
      githubItem('owner/huge', 500_000),
      githubItem('owner/trended', 1_000),
    ]);
    const service = await createService();

    const result = await service.search('agent');

    expect(result.repos.map((repo) => repo.fullName)).toEqual([
      'owner/trended',
      'owner/huge',
    ]);
    expect(result.repos[0].bestGain).toBe(500);
    expect(result.repos[0].bestWeek).toBe('2026-W48');
    expect(result.repos[1].bestGain).toBeNull();
  });

  it('ranks an exact name match above a much more popular repo', async () => {
    mockFetch([
      githubItem('owner/huge', 500_000, 'A generic tool.'),
      githubItem('owner/react', 100, 'A UI library.'),
    ]);
    const service = await createService();

    const result = await service.search('react');

    expect(result.repos.map((repo) => repo.fullName)).toEqual([
      'owner/react',
      'owner/huge',
    ]);
  });

  it('rewards a phrase match and every query term', async () => {
    mockFetch([
      githubItem('owner/auto', 900, 'automation library'),
      githubItem('owner/browser-kit', 100, 'browser automation for testing', [
        'browser-automation',
      ]),
    ]);
    const service = await createService();

    const result = await service.search('browser automation');

    expect(result.repos.map((repo) => repo.fullName)).toEqual([
      'owner/browser-kit',
      'owner/auto',
    ]);
  });

  it('searches only the typed query, with no topic expansion', async () => {
    const fetchMock = mockFetch([githubItem('webmagic-io/jobhunter', 220)]);
    const service = await createService();

    const result = await service.search('jobhunter');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).not.toContain('topic%3A');
    expect(result.repos.map((repo) => repo.fullName)).toEqual([
      'webmagic-io/jobhunter',
    ]);
  });

  it('rejects an empty query', async () => {
    const service = await createService();
    await expect(service.search('   ')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('reports a GitHub rate limit as unavailable', async () => {
    mockFetch([], 403);
    const service = await createService();

    await expect(service.search('agent')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
