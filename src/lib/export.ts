import type { TrendingRepo } from "../api/trending.ts";
import type { SortKey } from "./search.ts";

export interface ExportMeta {
  week: string;
  sort: SortKey;
  language: string;
  query: string;
  scope: "view" | "edition";
  count: number;
}

const sortLabels: Record<SortKey, string> = {
  gain: "stars gained this week",
  stars: "total stars",
  forks: "forks",
};

function description(meta?: ExportMeta): string {
  if (!meta) return "";
  const scope = meta.scope === "view" ? "filtered view" : "full edition";
  return `Scope: ${scope} (${meta.count} repos). Ordered by: ${sortLabels[meta.sort]}. Language: ${meta.language}. Search: ${meta.query || "none"}. Rank is GitHub Trending order and is not renumbered when sorted.`;
}

function csvCell(value: string | number): string {
  let text = String(value);
  // Neutralize CSV formula injection (= + - @, plus leading tab/CR).
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toMarkdown(week: string, repos: TrendingRepo[], meta?: ExportMeta): string {
  const lines = [`## Top GitHub repos — ${week}`];
  const note = description(meta);
  if (note) lines.push("", `> ${note}`);
  lines.push(
    "",
    "| Trending rank | Repository | Language | Stars | Forks | Gained this week |",
    "| ---: | --- | --- | ---: | ---: | ---: |",
  );

  for (const repo of repos) {
    lines.push(
      `| ${repo.rank} | [${repo.fullName}](${repo.url}) | ${repo.language ?? "—"} | ${repo.stars} | ${repo.forks} | +${repo.starsThisWeek} |`,
    );
  }

  return lines.join("\n");
}

export function toCsv(repos: TrendingRepo[], meta?: ExportMeta): string {
  const note = description(meta);
  const rows: (string | number)[][] = [];
  if (note) {
    rows.push([`# ${note}`]);
  }
  rows.push(["trending_rank", "repository", "language", "stars", "forks", "gained_this_week"]);
  for (const repo of repos) {
    rows.push([
      repo.rank,
      repo.fullName,
      repo.language ?? "",
      repo.stars,
      repo.forks,
      repo.starsThisWeek,
    ]);
  }

  return rows.map((row) => row.map(csvCell).join(",")).join("\n");
}
