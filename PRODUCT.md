# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers and open-source enthusiasts who want a fast weekly read on which GitHub repositories are gaining the most attention. They arrive to scan a ranked edition and open interesting projects on GitHub.

## Product Purpose

Show the top GitHub repositories trending in the current week and publish a new edition automatically. Success means a viewer can identify the week's standouts within seconds and open them without manual updates.

## Positioning

An edition-based view of GitHub Trending's weekly list, showing rank, repository, language, total stars, forks and stars gained this week. It does not invent rankings or claims.

## Operating Context

Desktop and mobile web browsers. Data comes from the public GitHub Trending weekly page. The NestJS API caches each ISO week separately; the browser keeps the current edition ready with TanStack Query.

## Capabilities and Constraints

- New edition at Monday 00:00 UTC, keyed by ISO week on both server and client.
- NestJS API scrapes `https://github.com/trending?since=weekly` with Cheerio.
- If GitHub is unreachable, the API serves the most recent cached payload; otherwise it returns 503.
- Vite+ React frontend, TanStack Router and TanStack Query.
- No accounts, no auth, no user-generated content.

## Brand Commitments

Name: Weekly Repos. Voice: concise editorial copy using "edition" vocabulary. The wordmark is `weekly /repos` with the slash in vermillion.

## Evidence on Hand

Live GitHub Trending weekly HTML; browser captures in `.impeccable/review/`; no testimonials, commercial claims or fabricated proof.

## Product Principles

- Show only real data from GitHub Trending.
- Make the current edition legible at a glance.
- Rotate automatically; never require a manual refresh.
- Keep the reading experience fast on mobile.
