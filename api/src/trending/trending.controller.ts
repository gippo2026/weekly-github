import { Controller, Get, Param, Query } from '@nestjs/common';
import { SearchService } from './search.service.js';
import type { SearchResponse, TrendingResponse } from './trending.types.js';
import { TrendingService } from './trending.service.js';

@Controller('trending')
export class TrendingController {
  constructor(
    private readonly trendingService: TrendingService,
    private readonly search: SearchService,
  ) {}

  @Get('search')
  searchRepositories(@Query('q') q: string): Promise<SearchResponse> {
    return this.search.search(q ?? '');
  }

  @Get('weeks')
  listWeeks(): Promise<{ weeks: string[] }> {
    return this.trendingService.listWeeks().then((weeks) => ({ weeks }));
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
