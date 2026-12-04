import type { SearchRepo } from './trending.types.js';

export interface SearchItem {
  full_name: string;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  owner?: { login?: string };
}

export type GainEntry = { gain: number; week: string };

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'for',
  'in',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
]);

/** Drop qualifier keys such as `language:` but keep their values as search terms. */
export function searchTerms(query: string): string[] {
  return (
    query
      .toLowerCase()
      .replace(/\b[a-z_]+:/g, '')
      .match(/[a-z0-9+#.]+/g) ?? []
  ).filter((term) => term.length > 1 && !STOP_WORDS.has(term));
}

/** Relevance decides the order; weekly gain and stars only break ties. */
export function rankRepos(
  items: SearchItem[],
  terms: string[],
  query: string,
  gains: Map<string, GainEntry>,
): SearchRepo[] {
  const repos = items
    .filter((item) => item.full_name)
    .map((item) => toRepo(item, gains));
  const maxGain = Math.max(1, ...repos.map((repo) => repo.bestGain ?? 0));
  const maxStars = Math.max(1, ...repos.map((repo) => repo.stars));

  return repos
    .map((repo) => ({
      repo,
      score:
        relevance(repo, terms, query) + popularity(repo, maxGain, maxStars),
    }))
    .sort((a, b) => b.score - a.score || b.repo.stars - a.repo.stars)
    .map((entry) => entry.repo);
}

/** Weighted fields, a bonus for matching every term, and exact/phrase bonuses. */
function relevance(repo: SearchRepo, terms: string[], query: string): number {
  const name = repo.name.toLowerCase();
  const fullName = repo.fullName.toLowerCase();
  const description = repo.description.toLowerCase();
  const language = (repo.language ?? '').toLowerCase();
  const topics = repo.topics.map((topic) => topic.toLowerCase());
  const phrase = query
    .toLowerCase()
    .replace(/[^a-z0-9\s+#.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  let score = 0;
  let matched = 0;
  for (const term of terms) {
    const hit =
      fieldScore(name, term, 8) +
      fieldScore(fullName, term, 5) +
      fieldScore(description, term, 2) +
      (language === term ? 1 : 0) +
      (topics.some((topic) => topic === term || topic.startsWith(`${term}-`))
        ? 1.5
        : 0);
    if (hit > 0) {
      matched += 1;
    }
    score += hit;
  }
  if (terms.length > 0) {
    score += (4 * matched) / terms.length;
  }
  if (
    phrase.includes(' ') &&
    (name.includes(phrase) || description.includes(phrase))
  ) {
    score += 6;
  }
  if (name === phrase || fullName === phrase) {
    score += 20;
  }
  return score;
}

/** Term frequency with diminishing returns and a boost for short fields. */
function fieldScore(text: string, term: string, weight: number): number {
  const tokens = text.match(/[a-z0-9+#.]+/g) ?? [];
  let frequency = 0;
  for (const token of tokens) {
    if (token === term) {
      frequency += 1;
    } else if (term.length >= 3 && token.startsWith(term)) {
      frequency += 0.35;
    }
  }
  if (frequency === 0) {
    return 0;
  }
  return (
    (weight * Math.min(frequency, 4)) / (1 + Math.log2(tokens.length + 1) / 2)
  );
}

function popularity(
  repo: SearchRepo,
  maxGain: number,
  maxStars: number,
): number {
  const gain = repo.bestGain
    ? (2 * Math.log1p(repo.bestGain)) / Math.log1p(maxGain)
    : 0;
  const stars = (1.5 * Math.log10(repo.stars + 1)) / Math.log10(maxStars + 1);
  return gain + stars;
}

function toRepo(item: SearchItem, gains: Map<string, GainEntry>): SearchRepo {
  const [ownerFromName, name] = item.full_name.split('/');
  const gain = gains.get(item.full_name.toLowerCase());
  return {
    fullName: item.full_name,
    owner: item.owner?.login ?? ownerFromName ?? '',
    name: item.name ?? name ?? '',
    url: item.html_url,
    description: item.description ?? '',
    language: item.language,
    topics: item.topics ?? [],
    stars: item.stargazers_count ?? 0,
    forks: item.forks_count ?? 0,
    bestGain: gain?.gain ?? null,
    bestWeek: gain?.week ?? null,
  };
}
