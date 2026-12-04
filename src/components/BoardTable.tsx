import { Fragment } from "react";
import type { TrendingRepo } from "../api/trending.ts";
import { formatCount } from "../lib/format.ts";
import { RepoName } from "./RepoName.tsx";

interface BoardTableProps {
  week: string;
  repos: TrendingRepo[];
  total: number;
  hasData: boolean;
  isPending: boolean;
  maxGain: number;
  activeSortLabel: string;
  expanded: string | null;
  onToggle: (fullName: string | null) => void;
  onClearFilters: () => void;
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

export function BoardTable({
  week,
  repos,
  total,
  hasData,
  isPending,
  maxGain,
  activeSortLabel,
  expanded,
  onToggle,
  onClearFilters,
}: BoardTableProps) {
  return (
    <div className="board-wrap">
      <table className="board">
        <caption>
          Top GitHub repositories for {week}, ranked by {activeSortLabel}. The rank column is GitHub
          Trending order and is not renumbered when sorted.
        </caption>
        <thead>
          <tr>
            <th scope="col">Rank</th>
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
              Gained this week
            </th>
          </tr>
        </thead>
        <tbody>
          {isPending && !hasData && <SkeletonRows />}

          {hasData && total === 0 && (
            <tr className="board-empty">
              <td colSpan={6}>This edition has no repositories.</td>
            </tr>
          )}

          {hasData && total > 0 && repos.length === 0 && (
            <tr className="board-empty">
              <td colSpan={6}>
                No repositories match these filters.{" "}
                <button type="button" className="sort-button" onClick={onClearFilters}>
                  Clear filters
                </button>
              </td>
            </tr>
          )}

          {repos.map((repo, index) => {
            const isOpen = expanded === repo.fullName;
            const detailId = `detail-${index}-${repo.fullName.replace(/[^a-zA-Z0-9]/g, "-")}`;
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
                    <RepoName owner={repo.owner} name={repo.name} url={repo.url} />
                    {repo.language && <span className="repo-language-mobile">{repo.language}</span>}
                    <span className="repo-stats-mobile">
                      {formatCount(repo.stars)} stars · {formatCount(repo.forks)} forks
                    </span>
                    <button
                      type="button"
                      className="detail-toggle"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? detailId : undefined}
                      aria-label={`${isOpen ? "Hide" : "Show"} details for ${repo.fullName}`}
                      onClick={() => onToggle(isOpen ? null : repo.fullName)}
                    >
                      {isOpen ? "Hide details" : "Details"}
                    </button>
                  </td>
                  <td className="col-language">
                    {repo.language && <span className="language-chip">{repo.language}</span>}
                  </td>
                  <td className="num col-stars">{formatCount(repo.stars)}</td>
                  <td className="num col-forks">{formatCount(repo.forks)}</td>
                  <td className="num">
                    <div className="gain-cell">
                      <span className="gain-value">
                        <span className="gain-sign">+</span>
                        {formatCount(repo.starsThisWeek)}
                      </span>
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
                        <a className="detail-link" href={repo.url} target="_blank" rel="noreferrer">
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
  );
}
