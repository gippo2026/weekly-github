import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trendingOptions, weeksOptions, type TrendingRepo } from "../api/trending.ts";
import { useCurrentWeek } from "../hooks/useCurrentWeek.ts";
import { toCsv, toMarkdown, type ExportMeta } from "../lib/export.ts";
import { formatCount } from "../lib/format.ts";
import type { BoardSearch, SortKey } from "../lib/search.ts";

type CopyScope = "view" | "edition";

const sortOptions: { key: SortKey; label: string; short: string }[] = [
  { key: "gain", label: "Weekly gain", short: "stars gained this week" },
  { key: "stars", label: "Total stars", short: "total stars" },
  { key: "forks", label: "Forks", short: "forks" },
];

const sortFields: Record<SortKey, "starsThisWeek" | "stars" | "forks"> = {
  gain: "starsThisWeek",
  stars: "stars",
  forks: "forks",
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const yearFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: "UTC",
});

function weekRange(weekStart: string): string {
  const start = new Date(weekStart);
  const end = new Date(start.getTime() + 6 * 86_400_000);
  const startYear = yearFormat.format(start);
  const endYear = yearFormat.format(end);
  const suffix = startYear === endYear ? endYear : `${startYear} – ${endYear}`;
  return `${dateFormat.format(start)} – ${dateFormat.format(end)}, ${suffix}`;
}

function SkeletonRows() {
  return Array.from({ length: 6 }, (_, index) => (
    <tr className="skeleton-row" key={index} aria-hidden="true">
      <td colSpan={6}>
        <span className="skeleton-line" />
      </td>
    </tr>
  ));
}

export function TrendingPage() {
  const currentWeek = useCurrentWeek();
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const weekSelectRef = useRef<HTMLSelectElement>(null);
  const previousWeek = useRef(search.week || currentWeek);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copyScope, setCopyScope] = useState<CopyScope>("view");
  const [copyMessage, setCopyMessage] = useState("");

  const week = search.week || currentWeek;
  const updateSearch = useCallback(
    (patch: Partial<BoardSearch>) =>
      navigate({ search: (old) => ({ ...old, ...patch }), replace: true }),
    [navigate],
  );

  const { data: weekData } = useQuery(weeksOptions());
  const { data, isPending, error, isFetching, isPlaceholderData, refetch } = useQuery({
    ...trendingOptions(week),
    placeholderData: keepPreviousData,
  });

  const weeks = useMemo(() => {
    const values = new Set(weekData?.weeks ?? []);
    values.add(week);
    return [...values].sort().reverse();
  }, [weekData, week]);

  const allRepos = useMemo(() => data?.repos ?? [], [data]);
  const languages = useMemo(() => {
    const values = new Set<string>();
    for (const repo of allRepos) {
      if (repo.language) values.add(repo.language);
    }
    return [...values].sort((a, b) => a.localeCompare(b));
  }, [allRepos]);

  // A language that is valid in one edition may not exist in another.
  const activeLanguage = languages.includes(search.language) ? search.language : "all";

  const repos = useMemo(() => {
    const query = search.q.trim().toLowerCase();
    const filtered = allRepos.filter((repo: TrendingRepo) => {
      const matchesLanguage = activeLanguage === "all" || repo.language === activeLanguage;
      const matchesQuery =
        query === "" ||
        `${repo.fullName} ${repo.description} ${repo.language ?? ""}`.toLowerCase().includes(query);
      return matchesLanguage && matchesQuery;
    });

    const field = sortFields[search.sort];
    return [...filtered].sort((a: TrendingRepo, b: TrendingRepo) => {
      const delta = b[field] - a[field];
      return delta === 0 ? a.rank - b.rank : delta;
    });
  }, [allRepos, activeLanguage, search.q, search.sort]);

  const maxGain = Math.max(1, ...allRepos.map((repo) => repo.starsThisWeek));
  const currentData = data?.week === week;
  const activeSortLabel =
    sortOptions.find((option) => option.key === search.sort)?.short ?? "stars gained this week";
  useEffect(() => {
    if (previousWeek.current !== week) {
      setExpanded(null);
      setCopyMessage("");
      weekSelectRef.current?.focus();
      previousWeek.current = week;
    }
  }, [week]);

  useEffect(() => {
    if (!copyMessage) return;
    const timer = window.setTimeout(() => setCopyMessage(""), 4000);
    return () => window.clearTimeout(timer);
  }, [copyMessage]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName);

      if (event.key === "/" && !typing) {
        event.preventDefault();
        document.getElementById("board-search")?.focus();
        return;
      }
      if (event.key === "Escape" && target.id === "board-search") {
        void updateSearch({ q: "" });
        target.blur();
        return;
      }
      if (!typing && ["1", "2", "3"].includes(event.key)) {
        const option = sortOptions[Number(event.key) - 1];
        if (option) void updateSearch({ sort: option.key });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [updateSearch]);

  async function copyBoard(format: "markdown" | "csv") {
    const scoped = copyScope === "view" ? repos : allRepos;
    const meta: ExportMeta = {
      week,
      sort: search.sort,
      language: activeLanguage,
      query: search.q.trim(),
      scope: copyScope,
      count: scoped.length,
    };
    const text = format === "markdown" ? toMarkdown(week, scoped, meta) : toCsv(scoped, meta);

    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(
        `Copied ${scoped.length} repos (${copyScope === "view" ? "filtered view" : "full edition"}) as ${format === "markdown" ? "Markdown" : "CSV"}.`,
      );
    } catch {
      setCopyMessage("Clipboard unavailable. Select the table to copy manually.");
    }
  }

  const ariaSort = (key: SortKey): "descending" | "none" =>
    search.sort === key ? "descending" : "none";

  return (
    <section className="board-section" aria-labelledby="board-title" aria-busy={isFetching}>
      <div className="board-head">
        <h1 id="board-title">Top repos {currentData ? "for this edition" : ""}</h1>
        <div className="board-meta">
          <span className="week-key">{week}</span>
          <span>
            {currentData && data
              ? weekRange(data.weekStart)
              : isFetching
                ? "Loading edition…"
                : "Edition unavailable"}
          </span>
        </div>
      </div>

      <div role="status" aria-live="polite">
        <span>{isFetching ? `Loading edition ${week}…` : copyMessage}</span>
        {data && (
          <span>
            Showing {repos.length} of {allRepos.length} repos.
          </span>
        )}
      </div>
      <div role="alert">
        {error && (
          <div className="state-panel error">
            <p>Unable to load this edition. Check your connection and try again.</p>
            <button type="button" onClick={() => void refetch()}>
              Try again
            </button>
          </div>
        )}
      </div>

      {isPlaceholderData && (
        <p className="state-panel">Showing the previous edition while {week} loads.</p>
      )}

      <div className="toolbar">
        <div className="sort-group" role="group" aria-label="Sort repositories">
          {sortOptions.map((option, index) => (
            <button
              key={option.key}
              type="button"
              className="sort-button"
              aria-pressed={search.sort === option.key}
              disabled={isPending}
              title={`Press ${index + 1} to sort by ${option.short}`}
              onClick={() => updateSearch({ sort: option.key })}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="toolbar-filters">
          <label className="filter" htmlFor="week-filter">
            Edition
            <select
              ref={weekSelectRef}
              id="week-filter"
              value={week}
              disabled={isPending}
              onChange={(event) => updateSearch({ week: event.target.value })}
            >
              {weeks.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="filter" htmlFor="language-filter">
            Language
            <select
              id="language-filter"
              value={activeLanguage}
              disabled={isPending}
              onChange={(event) => updateSearch({ language: event.target.value })}
            >
              <option value="all">All languages</option>
              {languages.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="filter search-field" htmlFor="board-search">
            Search
            <input
              id="board-search"
              type="search"
              value={search.q}
              disabled={isPending}
              placeholder="e.g. chrome-devtools"
              onChange={(event) => updateSearch({ q: event.target.value })}
            />
          </label>
        </div>
      </div>

      <p className="keyboard-help">
        Keyboard: <kbd>/</kbd> search · <kbd>1</kbd>–<kbd>3</kbd> sort · <kbd>Esc</kbd> clear search
      </p>

      <div className="board-wrap">
        <table className="board">
          <caption>
            Top GitHub repositories for {week}, ranked by {activeSortLabel}. The rank column is
            GitHub Trending order and is not renumbered when sorted.
          </caption>
          <thead>
            <tr>
              <th scope="col">Rank</th>
              <th scope="col">Repository</th>
              <th scope="col" className="col-language" aria-sort="none">
                Language
              </th>
              <th scope="col" className="num col-stars" aria-sort={ariaSort("stars")}>
                Stars
              </th>
              <th scope="col" className="num col-forks" aria-sort={ariaSort("forks")}>
                Forks
              </th>
              <th scope="col" className="num" aria-sort={ariaSort("gain")}>
                Gained this week
              </th>
            </tr>
          </thead>
          <tbody>
            {isPending && !data && <SkeletonRows />}

            {data && allRepos.length === 0 && (
              <tr className="board-empty">
                <td colSpan={6}>This edition has no repositories.</td>
              </tr>
            )}

            {data && allRepos.length > 0 && repos.length === 0 && (
              <tr className="board-empty">
                <td colSpan={6}>
                  No repositories match these filters.{" "}
                  <button
                    type="button"
                    className="sort-button"
                    onClick={() => updateSearch({ q: "", language: "all" })}
                  >
                    Clear filters
                  </button>
                </td>
              </tr>
            )}

            {data &&
              repos.map((repo, index) => {
                const isOpen = expanded === repo.fullName;
                const detailId = `detail-${index}-${repo.fullName.replace(/[^a-zA-Z0-9]/g, "-")}`;
                const chipColor = `var(--chip-${repo.language?.toLowerCase().replace(/[^a-z]/g, "") ?? "none"}, var(--ink-muted))`;
                return (
                  <Fragment key={repo.fullName}>
                    <tr>
                      <td
                        className="col-rank"
                        scope="row"
                        aria-label={`GitHub Trending rank ${repo.rank}`}
                      >
                        {repo.rank}
                      </td>
                      <td>
                        <a className="repo-name" href={repo.url} target="_blank" rel="noreferrer">
                          <span className="repo-owner">{repo.owner} / </span>
                          {repo.name}
                        </a>
                        {repo.language && (
                          <span className="repo-language-mobile" style={{ color: chipColor }}>
                            {repo.language}
                          </span>
                        )}
                        <span className="repo-stats-mobile">
                          {formatCount(repo.stars)} stars · {formatCount(repo.forks)} forks
                        </span>
                        <button
                          type="button"
                          className="detail-toggle"
                          aria-expanded={isOpen}
                          aria-controls={isOpen ? detailId : undefined}
                          aria-label={`${isOpen ? "Hide" : "Show"} details for ${repo.fullName}`}
                          onClick={() => setExpanded(isOpen ? null : repo.fullName)}
                        >
                          {isOpen ? "Hide details" : "Details"}
                        </button>
                      </td>
                      <td className="col-language">
                        {repo.language && (
                          <span className="language-chip" style={{ color: chipColor }}>
                            {repo.language}
                          </span>
                        )}
                      </td>
                      <td className="num col-stars">{formatCount(repo.stars)}</td>
                      <td className="num col-forks">{formatCount(repo.forks)}</td>
                      <td className="num">
                        <div className="gain-cell">
                          <span className="gain-value">+{formatCount(repo.starsThisWeek)}</span>
                          <span className="gain-track" aria-hidden="true">
                            <span
                              className="gain-fill"
                              style={{
                                width: `${Math.round((repo.starsThisWeek / maxGain) * 100)}%`,
                              }}
                            />
                          </span>
                        </div>
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="detail-row">
                        <td colSpan={6} id={detailId}>
                          <div className="detail-grid">
                            <p className="detail-description">
                              {repo.description || "No description provided."}
                            </p>
                            <dl className="detail-stats">
                              <div>
                                <dt>Trending rank</dt>
                                <dd>{repo.rank}</dd>
                              </div>
                              <div>
                                <dt>Language</dt>
                                <dd>{repo.language ?? "Not listed"}</dd>
                              </div>
                              <div>
                                <dt>Stars</dt>
                                <dd>{formatCount(repo.stars)}</dd>
                              </div>
                              <div>
                                <dt>Forks</dt>
                                <dd>{formatCount(repo.forks)}</dd>
                              </div>
                              <div>
                                <dt>Gained this week</dt>
                                <dd>+{formatCount(repo.starsThisWeek)}</dd>
                              </div>
                            </dl>
                            <a
                              className="detail-link"
                              href={repo.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Open {repo.fullName} on GitHub
                            </a>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="board-actions">
        <div className="sort-group" role="group" aria-label="Copy scope">
          <button
            type="button"
            className="sort-button"
            aria-pressed={copyScope === "view"}
            onClick={() => setCopyScope("view")}
          >
            Filtered view ({repos.length})
          </button>
          <button
            type="button"
            className="sort-button"
            aria-pressed={copyScope === "edition"}
            onClick={() => setCopyScope("edition")}
          >
            Full edition ({allRepos.length})
          </button>
        </div>
        <button type="button" onClick={() => void copyBoard("markdown")}>
          Copy Markdown
        </button>
        <button type="button" onClick={() => void copyBoard("csv")}>
          Copy CSV
        </button>
      </div>

      <details className="board-help">
        <summary>Board help</summary>
        <p>
          {week} is an ISO week key. The week starts Monday 00:00 UTC. The rank column is the
          position GitHub Trending gave the repository this week; sorting changes the display order
          but does not renumber that rank. Copy scope controls how many repos are exported.
        </p>
      </details>

      <p className="source-note">
        Source:{" "}
        <a
          href={data?.source ?? "https://github.com/trending?since=weekly"}
          target="_blank"
          rel="noreferrer"
        >
          GitHub Trending, weekly
        </a>
        . {data ? `Fetched ${new Date(data.fetchedAt).toUTCString()}.` : ""}
      </p>
    </section>
  );
}
