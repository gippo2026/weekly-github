interface RepoNameProps {
  owner: string;
  name: string;
  url: string;
}

/** The repository link shared by the board and the global search results. */
export function RepoName({ owner, name, url }: RepoNameProps) {
  return (
    <a className="repo-name" href={url} target="_blank" rel="noreferrer">
      <span className="repo-owner">{owner} / </span>
      {name}
    </a>
  );
}
