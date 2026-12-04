import { CacheModule } from '@nestjs/cache-manager';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { type Mock, afterEach, describe, expect, it, vi } from 'vitest';
import { ServiceUnavailableException } from '@nestjs/common';
import { SnapshotService } from './snapshot.service.js';
import {
  getWeekKey,
  isValidWeekKey,
  weekStartFromKey,
  weekStartUtc,
} from './week.js';
import { TrendingService } from './trending.service.js';

const html = `
<article class="Box-row">
  <h2><a href="/owner/repo">owner / repo</a></h2>
  <p class="col-9">A useful repository.</p>
  <div class="f6">
    <span itemprop="programmingLanguage">TypeScript</span>
    <a class="Link--muted">1,234</a>
    <a class="Link--muted">56</a>
    <span class="float-sm-right">789 stars this week</span>
  </div>
</article>`;

type SnapshotMock = {
  get: Mock;
  put: Mock;
  list: Mock;
};

function snapshotMock() {
  return {
    get: vi.fn().mockResolvedValue(null),
    put: vi.fn().mockResolvedValue(undefined),
    list: vi.fn().mockResolvedValue([]),
    isValidWeek: (week: string) => /^\d{4}-W\d{2}$/.test(week),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('week helpers', () => {
  it('starts the week on Monday UTC', () => {
    expect(weekStartUtc(new Date('2026-11-29T12:00:00Z')).toISOString()).toBe(
      '2026-11-23T00:00:00.000Z',
    );
  });

  it('produces an ISO week key', () => {
    expect(getWeekKey(new Date('2026-11-29T12:00:00Z'))).toBe('2026-W48');
  });

  // Year-boundary + 53-week-year cases (must match ISO-8601 / `date +%G-W%V`).
  it.each([
    ['2021-01-01T12:00:00Z', '2020-W53'],
    ['2020-12-28T12:00:00Z', '2020-W53'],
    ['2021-01-03T12:00:00Z', '2020-W53'],
    ['2021-01-04T12:00:00Z', '2021-W01'],
    ['2023-01-01T12:00:00Z', '2022-W52'],
    ['2026-01-01T12:00:00Z', '2026-W01'],
    ['2015-12-28T12:00:00Z', '2015-W53'],
    ['2026-12-28T12:00:00Z', '2026-W53'],
    ['2026-12-31T12:00:00Z', '2026-W53'],
    ['2027-01-03T12:00:00Z', '2026-W53'],
    ['2027-01-04T12:00:00Z', '2027-W01'],
  ])('maps %s to ISO week %s', (input, expected) => {
    expect(getWeekKey(new Date(input))).toBe(expected);
  });

  it('computes Monday 00:00 UTC from an ISO week key', () => {
    expect(weekStartFromKey('2026-W48').toISOString()).toBe(
      '2026-11-23T00:00:00.000Z',
    );
    expect(weekStartFromKey('2026-W53').toISOString()).toBe(
      '2026-12-28T00:00:00.000Z',
    );
    expect(weekStartFromKey('2020-W53').toISOString()).toBe(
      '2020-12-28T00:00:00.000Z',
    );
    expect(weekStartFromKey('2021-W01').toISOString()).toBe(
      '2021-01-04T00:00:00.000Z',
    );
  });

  it('validates ISO week key syntax', () => {
    expect(isValidWeekKey('2026-W48')).toBe(true);
    expect(isValidWeekKey('2026-W53')).toBe(true);
    expect(isValidWeekKey('2026-W00')).toBe(false);
    expect(isValidWeekKey('2026-W54')).toBe(false);
    expect(isValidWeekKey('2027-W00')).toBe(false);
    expect(isValidWeekKey('not-a-week')).toBe(false);
  });
});

describe('TrendingService', () => {
  async function createService() {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CacheModule.register()],
      providers: [
        TrendingService,
        { provide: SnapshotService, useFactory: snapshotMock },
      ],
    }).compile();

    return {
      service: module.get<TrendingService>(TrendingService),
      snapshots: module.get(SnapshotService) as unknown as SnapshotMock,
    };
  }

  function mockFetch() {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => html,
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  }

  it('parses GitHub trending HTML', async () => {
    const fetchMock = mockFetch();
    const { service } = await createService();

    const result = await service.getWeeklyTrending();

    expect(result.repos).toHaveLength(1);
    expect(result.repos[0]).toMatchObject({
      rank: 1,
      fullName: 'owner/repo',
      description: 'A useful repository.',
      language: 'TypeScript',
      stars: 1234,
      forks: 56,
      starsThisWeek: 789,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('serves the cached payload for the same week', async () => {
    const fetchMock = mockFetch();
    const { service } = await createService();

    await service.getWeeklyTrending();
    await service.getWeeklyTrending();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('stores a snapshot when it scrapes a week', async () => {
    mockFetch();
    const { service, snapshots } = await createService();

    await service.getWeeklyTrending();

    expect(snapshots.put).toHaveBeenCalledTimes(1);
    expect(snapshots.put.mock.calls[0][0].week).toBe(getWeekKey());
  });

  it('rejects an invalid week key', async () => {
    const { service } = await createService();

    await expect(
      service.getWeeklyTrending('not-a-week'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns a stored snapshot for a past week', async () => {
    const fetchMock = mockFetch();
    const { service, snapshots } = await createService();
    const stored = {
      week: '2026-W47',
      weekStart: '2026-11-16T00:00:00.000Z',
      fetchedAt: '2026-11-16T12:00:00.000Z',
      source: 'https://github.com/trending?since=weekly',
      repos: [],
    };
    snapshots.get.mockResolvedValue(stored);

    expect(await service.getWeeklyTrending('2026-W47')).toEqual(stored);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a missing past week', async () => {
    const { service } = await createService();

    await expect(service.getWeeklyTrending('2026-W01')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('lists stored weeks plus the current week', async () => {
    const { service, snapshots } = await createService();
    snapshots.list.mockResolvedValue(['2026-W47']);

    const weeks = await service.listWeeks();

    expect(weeks).toContain('2026-W47');
    expect(weeks).toContain(getWeekKey());
  });

  it('does not store or cache an empty scrape, and serves the fallback snapshot', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, text: async () => '' });
    vi.stubGlobal('fetch', fetchMock);
    const { service, snapshots } = await createService();
    const stored = {
      week: getWeekKey(),
      weekStart: weekStartUtc().toISOString(),
      fetchedAt: new Date().toISOString(),
      source: 'https://github.com/trending?since=weekly',
      repos: [],
    };
    snapshots.get.mockResolvedValue(stored);

    // Empty parse -> no put -> not cached -> stored snapshot served.
    expect(await service.getWeeklyTrending()).toEqual(stored);
    expect(snapshots.put).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('caches the fallback snapshot during an outage', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValue({ ok: true, text: async () => html });
    vi.stubGlobal('fetch', fetchMock);
    const { service, snapshots } = await createService();
    const stored = {
      week: getWeekKey(),
      weekStart: weekStartUtc().toISOString(),
      fetchedAt: new Date().toISOString(),
      source: 'https://github.com/trending?since=weekly',
      repos: [],
    };
    snapshots.get.mockResolvedValue(stored);

    expect(await service.getWeeklyTrending()).toEqual(stored);
    expect(await service.getWeeklyTrending()).toEqual(stored);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns 503 when an empty scrape has no stored fallback', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, text: async () => '' }),
    );
    const { service, snapshots } = await createService();

    await expect(service.getWeeklyTrending()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(snapshots.put).not.toHaveBeenCalled();
  });

  it('collapses concurrent callers into a single scrape', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, text: async () => html });
    vi.stubGlobal('fetch', fetchMock);
    const { service } = await createService();

    const [a, b] = await Promise.all([
      service.getWeeklyTrending(),
      service.getWeeklyTrending(),
    ]);

    expect(a).toEqual(b);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('keeps weekStart aligned with the scraped week', async () => {
    mockFetch();
    const { service } = await createService();

    const result = await service.getWeeklyTrending();

    expect(result.weekStart).toBe(weekStartFromKey(getWeekKey()).toISOString());
  });
});
