import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Pool } from '@neondatabase/serverless';

/** The one connection pool the app and the lock store share. */
@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  readonly pool: Pool | null;

  constructor() {
    const url = process.env.DATABASE_URL;
    this.pool = url ? new Pool({ connectionString: url }) : null;
  }

  /** Schema changes use the direct connection so they work through poolers. */
  async ddl(sql: string): Promise<void> {
    if (!this.pool) {
      return;
    }
    const ddlUrl =
      process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!;
    const migration = new Pool({ connectionString: ddlUrl });
    try {
      await migration.query(sql);
    } finally {
      await migration.end();
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool?.end();
  }
}
