import { Link } from "@tanstack/react-router";
import { defaultBoardSearch } from "../lib/search.ts";

export function AboutPage() {
  return (
    <section className="about">
      <h1>About the weekly board</h1>
      <p>
        This board ranks the repositories gaining the most stars on GitHub Trending over the past
        week. A new edition is published every Monday at 00:00 UTC.
      </p>

      <h2>How it works</h2>
      <ul>
        <li>A NestJS API fetches GitHub Trending with a weekly filter.</li>
        <li>Cheerio reads each repository&apos;s details and weekly star gain.</li>
        <li>Results are cached per edition and served to the React app.</li>
        <li>TanStack Query keeps the current edition ready in the browser.</li>
      </ul>

      <Link to="/" search={defaultBoardSearch} className="back-link">
        Read this week&apos;s board
      </Link>
    </section>
  );
}
