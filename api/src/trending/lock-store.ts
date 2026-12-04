import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import {
  LocksStorage,
  type LockAcquireResult,
  type LockStore,
} from '@nestjs/locks';
import { DatabaseService } from './database.service.js';

/** The smallest surface the lock SQL needs; also lets tests use an in-process Postgres. */
export interface SqlQuery {
  query(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: unknown[]; rowCount?: number | null }>;
}

/** One row per lock key, shared by every API instance. In-memory locks are only for local dev. */
@Injectable()
export class PgLockStore implements LockStore, OnModuleInit {
  private readonly logger = new Logger(PgLockStore.name);

  constructor(
    storage: LocksStorage,
    private readonly database: DatabaseService,
  ) {
    if (database.pool) {
      storage.registerSource(this);
    }
  }

  protected get executor(): SqlQuery | null {
    return this.database.pool;
  }

  async onModuleInit(): Promise<void> {
    if (!this.database.pool) {
      return;
    }

    await this.database.ddl(
      'CREATE SEQUENCE IF NOT EXISTS app_locks_fencing_token_seq',
    );
    await this.database.ddl(`
      CREATE TABLE IF NOT EXISTS app_locks (
        key TEXT PRIMARY KEY,
        owner TEXT,
        fencing_token BIGINT NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL
      )
    `);
    this.logger.log('Distributed lock table is ready');
  }

  async acquire(
    key: string,
    owner: string,
    ttl: number,
  ): Promise<LockAcquireResult> {
    const { rows } = await this.executor!.query(
      `INSERT INTO app_locks (key, owner, fencing_token, expires_at)
       VALUES ($1, $2, nextval('app_locks_fencing_token_seq'), clock_timestamp() + $3 * interval '1 millisecond')
       ON CONFLICT (key) DO UPDATE SET
         owner = EXCLUDED.owner,
         fencing_token = greatest(nextval('app_locks_fencing_token_seq'), app_locks.fencing_token + 1),
         expires_at = clock_timestamp() + $3 * interval '1 millisecond'
       WHERE app_locks.owner IS NULL OR app_locks.expires_at <= clock_timestamp()
       RETURNING fencing_token`,
      [key, owner, ttl],
    );
    const row = rows[0] as { fencing_token: string } | undefined;
    return row
      ? { acquired: true, fencingToken: Number(row.fencing_token) }
      : { acquired: false };
  }

  async renew(key: string, owner: string, ttl: number): Promise<boolean> {
    const { rowCount } = await this.executor!.query(
      `UPDATE app_locks
       SET expires_at = clock_timestamp() + $3 * interval '1 millisecond'
       WHERE key = $1 AND owner = $2 AND expires_at > clock_timestamp()`,
      [key, owner, ttl],
    );
    return rowCount === 1;
  }

  async release(key: string, owner: string): Promise<boolean> {
    // Keep the row so the next acquire draws its token after the row is locked.
    const { rowCount } = await this.executor!.query(
      `UPDATE app_locks SET owner = NULL
       WHERE key = $1 AND owner = $2 AND expires_at > clock_timestamp()`,
      [key, owner],
    );
    return rowCount === 1;
  }
}
