import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DatabaseService } from './database.service.js';
import { SnapshotService } from './snapshot.service.js';
import type { TrendingResponse } from './trending.types.js';

const payload: TrendingResponse = {
  week: '2026-W48',
  weekStart: '2026-11-23T00:00:00.000Z',
  fetchedAt: '2026-11-29T12:00:00.000Z',
  source: 'https://github.com/trending?since=weekly',
  repos: [],
};

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'weekly-snapshots-'));
  vi.stubEnv('DATABASE_URL', '');
  vi.spyOn(process, 'cwd').mockReturnValue(root);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  await rm(root, { recursive: true, force: true });
});

describe('SnapshotService (file fallback)', () => {
  it('stores, reads and lists a snapshot', async () => {
    const service = new SnapshotService(new DatabaseService());

    await service.put(payload);

    expect(await service.get('2026-W48')).toEqual(payload);
    expect(await service.list()).toEqual(['2026-W48']);
  });

  it('rejects invalid week keys', async () => {
    const service = new SnapshotService(new DatabaseService());

    expect(service.isValidWeek('../etc/passwd')).toBe(false);
    expect(await service.get('../etc/passwd')).toBeNull();
  });

  it('returns null for a missing week', async () => {
    const service = new SnapshotService(new DatabaseService());

    expect(await service.get('2026-W01')).toBeNull();
  });
});
