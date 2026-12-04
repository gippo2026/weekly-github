import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { DatabaseService } from './database.service.js';
import { PgLockStore } from './lock-store.js';
import { ObjectStorageService } from './object-storage.service.js';
import { SearchService } from './search.service.js';
import { SnapshotService } from './snapshot.service.js';
import { TrendingController } from './trending.controller.js';
import { TrendingService } from './trending.service.js';

@Module({
  imports: [
    CacheModule.register({
      ttl: 7 * 24 * 60 * 60 * 1000,
    }),
  ],
  controllers: [TrendingController],
  providers: [
    TrendingService,
    SearchService,
    SnapshotService,
    DatabaseService,
    PgLockStore,
    ObjectStorageService,
  ],
})
export class TrendingModule {}
