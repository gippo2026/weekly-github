import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { LocksModule } from '@nestjs/locks';
import { ScheduleModule } from '@nestjs/schedule';
import { seconds, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TrendingModule } from './trending/trending.module.js';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    // In memory is fine for one local process; production uses the shared Postgres store.
    LocksModule.forRoot({ allowInMemoryStorage: !process.env.DATABASE_URL }),
    TrendingModule,
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: seconds(60),
        limit: 120,
      },
    ]),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
