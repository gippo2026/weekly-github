import { Controller, Get, Param } from '@nestjs/common';
import { Throttle, seconds } from '@nestjs/throttler';
import { AiSummaryService } from './ai-summary.service.js';
import type { TrendingResponse } from './trending.types.js';
import { TrendingService } from './trending.service.js';

@Controller('trending')
export class TrendingController {
  constructor(
    private readonly trendingService: TrendingService,
    private readonly aiSummary: AiSummaryService,
  ) {}

  @Get('weeks')
  listWeeks(): Promise<{ weeks: string[] }> {
    return this.trendingService.listWeeks().then((weeks) => ({ weeks }));
  }

  @Get(':week/summary')
  // Paid LLM call per request; throttle harder and rely on AiSummaryService caching.
  @Throttle({ default: { limit: 5, ttl: seconds(60) } })
  async summarize(
    @Param('week') week: string,
  ): Promise<{ week: string; summary: string }> {
    const snapshot = await this.trendingService.getWeeklyTrending(week);
    return {
      week,
      summary: await this.aiSummary.summarize(week, snapshot.repos),
    };
  }

  @Get(':week')
  getWeek(@Param('week') week: string): Promise<TrendingResponse> {
    return this.trendingService.getWeeklyTrending(week);
  }

  @Get()
  getWeekly(): Promise<TrendingResponse> {
    return this.trendingService.getWeeklyTrending();
  }
}
