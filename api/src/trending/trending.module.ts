import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { AiSummaryService } from './ai-summary.service.js';
import { ObjectStorageService } from './object-storage.service.js';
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
    SnapshotService,
    ObjectStorageService,
    AiSummaryService,
  ],
})
export class TrendingModule {}
