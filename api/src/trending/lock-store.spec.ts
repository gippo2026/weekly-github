import { PGlite } from '@electric-sql/pglite';
import { LocksStorage } from '@nestjs/locks';
import { lockStoreContract } from '@nestjs/locks/testing';
import { afterAll, beforeAll, describe, it, vi } from 'vitest';
import { DatabaseService } from './database.service.js';
import { PgLockStore, type SqlQuery } from './lock-store.js';

const postgres = new PGlite();
const executor: SqlQuery = {
  async query(text, params) {
    const result = await postgres.query(text, params);
    return { rows: result.rows, rowCount: result.affectedRows };
  },
};

class TestLockStore extends PgLockStore {
  protected override get executor(): SqlQuery {
    return executor;
  }
}

beforeAll(async () => {
  vi.stubEnv('DATABASE_URL', '');
  await postgres.exec(`
    CREATE SEQUENCE app_locks_fencing_token_seq;
    CREATE TABLE app_locks (
      key TEXT PRIMARY KEY,
      owner TEXT,
      fencing_token BIGINT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL
    )
  `);
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await postgres.close();
});

describe('PgLockStore on Postgres', () => {
  const storage = new LocksStorage();
  const cases = lockStoreContract(
    () => new TestLockStore(storage, new DatabaseService()),
    {
      concurrent: true,
    },
  );

  for (const testCase of cases) {
    it(testCase.name, testCase.run);
  }
});
