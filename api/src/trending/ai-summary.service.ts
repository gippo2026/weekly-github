import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import OpenAI from 'openai';
import type { TrendingRepo } from './trending.types.js';

type ModelEntry = { id: string; enabled?: boolean };

@Injectable()
export class AiSummaryService {
  private readonly logger = new Logger(AiSummaryService.name);
  private readonly client: OpenAI | null;
  private readonly baseUrl: string;
  // One summary per edition; the board for a week doesn't change once stored.
  private readonly summaryCache = new Map<string, string>();

  constructor() {
    const token = process.env.NEON_AI_GATEWAY_TOKEN;
    this.baseUrl = process.env.NEON_AI_GATEWAY_BASE_URL ?? '';
    this.client =
      token && this.baseUrl
        ? new OpenAI({
            apiKey: token,
            baseURL: `${this.baseUrl}/v1`,
            timeout: 15_000,
          })
        : null;
  }

  async listModels(): Promise<string[]> {
    if (!this.baseUrl || !process.env.NEON_AI_GATEWAY_TOKEN) {
      return [];
    }

    const response = await fetch(`${this.baseUrl}/v1/models`, {
      headers: {
        Authorization: `Bearer ${process.env.NEON_AI_GATEWAY_TOKEN}`,
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      throw new ServiceUnavailableException('AI Gateway models unavailable');
    }
    const body = (await response.json()) as { data?: ModelEntry[] };
    return (body.data ?? []).filter((model) => model.enabled).map((m) => m.id);
  }

  async summarize(week: string, repos: TrendingRepo[]): Promise<string> {
    if (!this.client) {
      throw new ServiceUnavailableException('AI Gateway is not configured');
    }

    const cached = this.summaryCache.get(week);
    if (cached !== undefined) {
      return cached;
    }

    try {
      const models = await this.listModels();
      const model = models[0];
      if (!model) {
        throw new Error('No models enabled for this Neon branch');
      }

      const lines = repos
        .slice(0, 10)
        .map(
          (repo) =>
            `${repo.fullName}: +${repo.starsThisWeek} stars this week (${repo.language ?? 'unknown language'})`,
        )
        .join('\n');

      const completion = await this.client.chat.completions.create({
        model,
        messages: [
          {
            role: 'system',
            content:
              "Write a two-sentence briefing about this week's trending GitHub repositories. Use only the supplied data; do not invent facts.",
          },
          { role: 'user', content: lines },
        ],
      });

      const summary = completion.choices[0]?.message?.content ?? '';
      this.summaryCache.set(week, summary);
      return summary;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`AI summary failed: ${message}`);
      // Don't leak upstream error details to clients.
      throw new ServiceUnavailableException('AI summary failed');
    }
  }
}
