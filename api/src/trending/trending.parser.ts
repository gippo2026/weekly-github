import * as cheerio from 'cheerio';
import type { TrendingRepo } from './trending.types.js';

/** Read the ranked repository list from GitHub Trending's weekly HTML. */
export function parseTrending(html: string): TrendingRepo[] {
  const $ = cheerio.load(html);
  const repos: TrendingRepo[] = [];

  $('article.Box-row').each((index, element) => {
    const row = $(element);
    const href = row.find('h2 a').attr('href') ?? '';
    const [owner, name] = href.replace(/^\//, '').split('/');
    if (!owner || !name) {
      return;
    }

    const starsLinks = row.find('a.Link--muted');
    repos.push({
      rank: index + 1,
      owner,
      name,
      fullName: `${owner}/${name}`,
      url: `https://github.com/${owner}/${name}`,
      description: clean(row.find('p.col-9').text()),
      language:
        clean(row.find('[itemprop="programmingLanguage"]').text()) || null,
      stars: toNumber(starsLinks.eq(0).text()),
      forks: toNumber(starsLinks.eq(1).text()),
      starsThisWeek: toNumber(row.find('div.f6 span.float-sm-right').text()),
    });
  });

  return repos;
}

function clean(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function toNumber(text: string): number {
  return Number(text.replace(/[^\d]/g, '')) || 0;
}
