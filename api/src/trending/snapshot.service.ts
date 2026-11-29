import { Injectable, Logger, OnModuleInit, Optional } from '@nestjs/common';
import { Pool } from '@neondatabase/serverless';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ObjectStorageService } from './object-storage.service.js';
import type { TrendingResponse } from './trending.types.js';
import { isValidWeekKey } from './week.js';

type SnapshotRow = {
  week: string;
  // node-postgres (and therefore @neondatabase/serverless) parses
  // `timestamptz` into `Date`; the JSON-file fallback stores ISO strings.
  week_start: string | Date;
  fetched_at: string | Date;
  source: string;
  repos: unknown;
};

/** Normalize a driver value (`Date` or text) to an ISO-8601 UTC string. */
function toIso(value: string | Date): string {
  return new Date(value).toISOString();
}

@Injectable()
export class SnapshotService implements OnModuleInit {
  private readonly logger = new Logger(SnapshotService.name);
  private readonly pool: Pool | null;

  constructor(@Optional() private readonly storage?: ObjectStorageService) {
    const url = process.env.DATABASE_URL;
    this.pool = url ? new Pool({ connectionString: url }) : null;
  }

  async onModuleInit(): Promise<void> {
    if (!this.pool) {
      this.logger.warn('DATABASE_URL is unset; using local JSON snapshots');
      return;
    }

    // Neon recommends a direct connection for schema changes; the pooled
    // connection remains in use for normal reads and writes.
    const ddlUrl =
      process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
    const migrationPool = new Pool({ connectionString: ddlUrl });
    try {
      await migrationPool.query(`
        CREATE TABLE IF NOT EXISTS weekly_snapshots (
          week TEXT PRIMARY KEY,
          week_start TIMESTAMPTZ NOT NULL,
          fetched_at TIMESTAMPTZ NOT NULL,
          source TEXT NOT NULL,
          repos JSONB NOT NULL
        )
      `);
    } finally {
      await migrationPool.end();
    }
    this.logger.log('Weekly snapshots table is ready');
  }

  isValidWeek(week: string): boolean {
    return isValidWeekKey(week);
  }

  async get(week: string): Promise<TrendingResponse | null> {
    if (!this.isValidWeek(week)) {
      return null;
    }

    if (this.pool) {
      const { rows } = await this.pool.query<SnapshotRow>(
        'SELECT week, week_start, fetched_at, source, repos FROM weekly_snapshots WHERE week = $1',
        [week],
      );
      const row = rows[0];
      if (!row) {
        return null;
      }
      return {
        week: row.week,
        weekStart: toIso(row.week_start),
        fetchedAt: toIso(row.fetched_at),
        source: row.source,
        repos:
          typeof row.repos === 'string'
            ? (JSON.parse(row.repos) as TrendingResponse['repos'])
            : (row.repos as TrendingResponse['repos']),
      };
    }

    try {
      const raw = await readFile(join(this.directory, `${week}.json`), 'utf8');
      return JSON.parse(raw) as TrendingResponse;
    } catch {
      return null;
    }
  }

  async put(payload: TrendingResponse): Promise<void> {
    if (this.pool) {
      await this.pool.query(
        `INSERT INTO weekly_snapshots (week, week_start, fetched_at, source, repos)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (week) DO UPDATE SET
           week_start = EXCLUDED.week_start,
           fetched_at = EXCLUDED.fetched_at,
           source = EXCLUDED.source,
           repos = EXCLUDED.repos`,
        [
          payload.week,
          payload.weekStart,
          payload.fetchedAt,
          payload.source,
          JSON.stringify(payload.repos),
        ],
      );
    } else {
      await mkdir(this.directory, { recursive: true });
      await writeFile(
        join(this.directory, `${payload.week}.json`),
        JSON.stringify(payload, null, 2),
      );
    }

    await this.storage?.putSnapshot(payload);
  }

  async list(): Promise<string[]> {
    if (this.pool) {
      const { rows } = await this.pool.query<{ week: string }>(
        'SELECT week FROM weekly_snapshots ORDER BY week DESC',
      );
      return rows
        .map((row) => row.week)
        .filter((week) => this.isValidWeek(week));
    }

    try {
      const files = await readdir(this.directory);
      return files
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -5))
        .filter((week) => this.isValidWeek(week))
        .sort()
        .reverse();
    } catch {
      return [];
    }
  }

  private get directory(): string {
    return join(process.cwd(), 'data', 'snapshots');
  }
}
