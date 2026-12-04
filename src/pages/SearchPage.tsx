import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { searchOptions } from "../api/trending.ts";
import { ErrorPanel } from "../components/ErrorPanel.tsx";
import { RepoName } from "../components/RepoName.tsx";
import { formatCount } from "../lib/format.ts";

export function SearchPage() {
  const { q } = useSearch({ from: "/search" });
  const navigate = useNavigate({ from: "/search" });
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(q);
  const [syncedQuery, setSyncedQuery] = useState(q);
  if (syncedQuery !== q) {
    setSyncedQuery(q);
    setValue(q);
  }

  const { data, isPending, isFetching, error, refetch } = useQuery({
    ...searchOptions(q),
    enabled: q.trim().length > 0,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    setValue(query);
    void navigate({ search: { q: query }, replace: true });
  }

  return (
    <section className="board-section" aria-labelledby="search-title" aria-busy={isFetching}>
      <div className="board-head">
        <div className="release-mark" aria-hidden="true">
          <span className="release-year">GitHub</span>
          <span className="release-week">GH</span>
        </div>
        <div className="board-title-block">
          <h1 id="search-title">Global search</h1>
          <p className="board-subtitle">Curated from every public repository</p>
        </div>
      </div>

      <form className="search-form" onSubmit={onSubmit} role="search">
        <label className="filter search-field" htmlFor="global-search">
          Search GitHub
          <input
            ref={inputRef}
            id="global-search"
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="e.g. browser automation"
            maxLength={256}
            autoComplete="off"
          />
        </label>
        <button type="submit" className="search-submit">
          Search repositories
        </button>
      </form>

      <p className="keyboard-help">
        Press <kbd>/</kbd> to focus search. Results are ranked by how well they match your query;
        weekly gain and stars break ties.
      </p>

      <div role="status" aria-live="polite" className="search-status">
        {isFetching && "Searching GitHub…"}
        {!isFetching && data && q && (
          <>
            {data.repos.length} shown of {data.totalCount.toLocaleString("en-US")} matches for “{q}”
            {data.incomplete ? " · results may be incomplete" : ""}.
          </>
        )}
      </div>

      <ErrorPanel
        error={error}
        message="Unable to search GitHub. Check your connection and try again."
        onRetry={() => void refetch()}
      />

      {q && !isPending && data && data.repos.length === 0 && (
        <div className="state-panel">No repositories matched “{q}”. Try another search.</div>
      )}

      {data && data.repos.length > 0 && (
        <div className="board-wrap">
          <table className="board">
            <caption>
              Public GitHub repositories matching {q}, with weekly gain shown when the repository
              appeared in a stored edition.
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Repository</th>
                <th scope="col" className="col-language">
                  Language
                </th>
                <th scope="col" className="num col-stars">
                  Stars
                </th>
                <th scope="col" className="num col-forks">
                  Forks
                </th>
                <th scope="col" className="num">
                  Best week gain
                </th>
              </tr>
            </thead>
            <tbody>
              {data.repos.map((repo, index) => (
                <tr key={repo.fullName}>
                  <td className="col-rank">{index + 1}</td>
                  <td>
                    <RepoName owner={repo.owner} name={repo.name} url={repo.url} />
                    {repo.description && (
                      <span className="search-description">{repo.description}</span>
                    )}
                    <a className="search-link" href={repo.url} target="_blank" rel="noreferrer">
                      Open {repo.fullName} on GitHub
                    </a>
                  </td>
                  <td className="col-language">
                    {repo.language && <span className="language-chip">{repo.language}</span>}
                  </td>
                  <td className="num col-stars">{formatCount(repo.stars)}</td>
                  <td className="num col-forks">{formatCount(repo.forks)}</td>
                  <td className="num">
                    {repo.bestGain !== null ? (
                      <div className="gain-cell">
                        <span className="gain-value">
                          <span className="gain-sign">+</span>
                          {formatCount(repo.bestGain)}
                        </span>
                        <span className="search-week">{repo.bestWeek}</span>
                      </div>
                    ) : (
                      <span className="search-no-gain">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!q && (
        <div className="state-panel">
          Search for a keyword to find repositories across all of GitHub.
        </div>
      )}
    </section>
  );
}
