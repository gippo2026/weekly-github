import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trendingOptions, weeksOptions } from "../api/trending.ts";
import { BoardTable } from "../components/BoardTable.tsx";
import { ErrorPanel } from "../components/ErrorPanel.tsx";
import { useBoardShortcuts } from "../hooks/useBoardShortcuts.ts";
import { useCurrentWeek } from "../hooks/useCurrentWeek.ts";
import { toCsv, toMarkdown, type ExportMeta } from "../lib/export.ts";
import { selectRepos, sortOptions, type BoardSearch, type SortKey } from "../lib/search.ts";

type CopyScope = "view" | "edition";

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

export function TrendingPage() {
  const currentWeek = useCurrentWeek();
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const weekSelectRef = useRef<HTMLSelectElement>(null);
  const previousWeek = useRef(search.week || currentWeek);
  const weekChangedByUser = useRef(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copyScope, setCopyScope] = useState<CopyScope>("view");
  const [copyMessage, setCopyMessage] = useState("");

  const week = search.week || currentWeek;
  const [releaseYear, releaseWeek] = week.split("-W");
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

  const repos = useMemo(
    () => selectRepos(allRepos, search.sort, activeLanguage, search.q),
    [allRepos, activeLanguage, search.q, search.sort],
  );

  const maxGain = Math.max(1, ...allRepos.map((repo) => repo.starsThisWeek));
  const currentData = week === currentWeek;
  const loadedWeek = data?.week === week;
  const activeSortLabel =
    sortOptions.find((option) => option.key === search.sort)?.short ?? "stars gained this week";
  useEffect(() => {
    if (previousWeek.current !== week) {
      setExpanded(null);
      setCopyMessage("");
      if (weekChangedByUser.current) weekSelectRef.current?.focus();
      previousWeek.current = week;
      weekChangedByUser.current = false;
    }
  }, [week]);

  useEffect(() => {
    if (!copyMessage) return;
    const timer = window.setTimeout(() => setCopyMessage(""), 4000);
    return () => window.clearTimeout(timer);
  }, [copyMessage]);

  const clearSearch = useCallback(() => {
    void updateSearch({ q: "" });
  }, [updateSearch]);
  const setSort = useCallback(
    (key: SortKey) => {
      void updateSearch({ sort: key });
    },
    [updateSearch],
  );
  const clearFilters = useCallback(() => {
    void updateSearch({ q: "", language: "all" });
  }, [updateSearch]);
  useBoardShortcuts(clearSearch, setSort);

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

  return (
    <section className="board-section" aria-labelledby="board-title" aria-busy={isFetching}>
      <div className="board-head">
        <div className="release-mark" aria-hidden="true">
          <span className="release-year">{releaseYear}</span>
          <span className="release-week">{releaseWeek}</span>
        </div>
        <div className="board-title-block">
          <h1 id="board-title">Top repos</h1>
          <p className="board-subtitle">{currentData ? "This week's release" : "Weekly release"}</p>
        </div>
        <div className="board-meta">
          <span className="week-key">{week}</span>
          <span>
            {loadedWeek && data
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
      <ErrorPanel
        error={error}
        message="Unable to load this edition. Check your connection and try again."
        onRetry={() => void refetch()}
      />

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
              onChange={(event) => {
                weekChangedByUser.current = true;
                void updateSearch({ week: event.target.value });
              }}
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
        Keyboard: <kbd>/</kbd> global search · <kbd>1</kbd>–<kbd>3</kbd> sort · <kbd>Esc</kbd> clear
        search
      </p>

      <BoardTable
        week={week}
        repos={repos}
        total={allRepos.length}
        hasData={!!data}
        isPending={isPending}
        maxGain={maxGain}
        activeSortLabel={activeSortLabel}
        expanded={expanded}
        onToggle={setExpanded}
        onClearFilters={clearFilters}
      />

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
