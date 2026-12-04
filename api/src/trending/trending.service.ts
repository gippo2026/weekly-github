import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { OnOneInstance, WithoutOverlapping } from '@nestjs/locks';
import { Cron } from '@nestjs/schedule';
import { SnapshotService } from './snapshot.service.js';
import { parseTrending } from './trending.parser.js';
import type { TrendingResponse } from './trending.types.js';
import { getWeekKey, weekStartFromKey } from './week.js';

const TRENDING_URL = 'https://github.com/trending?since=weekly';

@Injectable()
export class TrendingService {
  private readonly logger = new Logger(TrendingService.name);

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly snapshots: SnapshotService,
  ) {}

  async getWeeklyTrending(week?: string): Promise<TrendingResponse> {
    const currentWeek = getWeekKey();
    const requested = week ?? currentWeek;
    if (!this.snapshots.isValidWeek(requested)) {
      throw new BadRequestException('Invalid week key');
    }

    if (week && week !== currentWeek) {
      const stored = await this.snapshots.get(week);
      if (!stored) {
        throw new NotFoundException('No snapshot for that week');
      }
      return stored;
    }

    const key = `trending:${requested}`;
    const cached = await this.cacheManager.get<TrendingResponse>(key);
    if (cached) {
      return cached;
    }

    try {
      const payload = await this.fetchAndStore(requested);
      await this.cacheManager.set(key, payload);
      return payload;
    } catch (error) {
      this.logger.error(
        `Failed to fetch GitHub trending: ${error instanceof Error ? error.message : String(error)}`,
      );
      const fallback = await this.snapshots.get(requested);
      if (fallback) {
        // Serve the stored edition briefly so an outage does not trigger a scrape per request.
        await this.cacheManager.set(key, fallback, 60_000);
        return fallback;
      }
      throw new ServiceUnavailableException(
        'GitHub trending is temporarily unavailable',
      );
    }
  }

  async listWeeks(): Promise<string[]> {
    const weeks = new Set(await this.snapshots.list());
    weeks.add(getWeekKey());
    return [...weeks].sort().reverse();
  }

  @Cron('0 0 * * 1', {
    name: 'weekly-snapshot',
    timeZone: 'UTC',
    waitForCompletion: true,
  })
  @OnOneInstance({ key: 'trending:weekly-snapshot' })
  @WithoutOverlapping()
  async captureWeeklySnapshot(): Promise<void> {
    const week = getWeekKey();
    try {
      await this.fetchAndStore(week);
      this.logger.log(`Captured snapshot for ${week}`);
    } catch (error) {
      // Keep the existing stored snapshot; the next scheduled run can retry.
      this.logger.error(
        `Scheduled snapshot failed for ${week}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  // Collapse concurrent callers for the same week into one scrape + store.
  private readonly inflight = new Map<string, Promise<TrendingResponse>>();

  private fetchAndStore(week: string): Promise<TrendingResponse> {
    const existing = this.inflight.get(week);
    if (existing) {
      return existing;
    }

    const task = this.scrapeAndStore(week).finally(() => {
      this.inflight.delete(week);
    });
    this.inflight.set(week, task);
    return task;
  }

  private async scrapeAndStore(week: string): Promise<TrendingResponse> {
    const response = await fetch(TRENDING_URL, {
      headers: {
        Accept: 'text/html',
        'User-Agent': 'weekly-repos/1.0 (+https://github.com/trending)',
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new Error(`GitHub responded with ${response.status}`);
    }

    const repos = parseTrending(await response.text());
    // Never overwrite a good snapshot with an empty parse (e.g. markup change).
    if (repos.length === 0) {
      throw new Error('Parsed zero repositories from GitHub trending page');
    }

    const payload: TrendingResponse = {
      week,
      weekStart: weekStartFromKey(week).toISOString(),
      fetchedAt: new Date().toISOString(),
      source: TRENDING_URL,
      repos,
    };

    await this.snapshots.put(payload);
    this.logger.log(`Scraped ${repos.length} repos for ${week}`);
    return payload;
  }
}
