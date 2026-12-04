# Weekly Repos API

NestJS backend for the Weekly Repos board. See the [root README](../README.md) for product context, full API table, Neon env vars, and validation commands.

## What it does

- `GET /trending` — current ISO-week board; scrapes `https://github.com/trending?since=weekly` (Cheerio) and stores it if needed.
- `GET /trending/weeks` — available edition keys, newest first.
- `GET /trending/:week` — a stored edition, e.g. `2026-W48`.
- `GET /trending/search?q=...` — GitHub-wide repository search ranked by query relevance, with weekly gain and stars as tie-breakers.

Frontend calls are `/api/*`; the Vite dev proxy rewrites `/api` → `/`, and in production a reverse proxy routes `/api/*` to this app.

## Persistence

Editions live in a `weekly_snapshots` Postgres table on Neon when `DATABASE_URL` is set (pooled; `DATABASE_URL_UNPOOLED` for the one-time `CREATE TABLE IF NOT EXISTS`). Otherwise it falls back to JSON files in `api/data/snapshots/`. Every stored edition is also uploaded to object storage (`uploads/snapshots/<week>.json`) when `AWS_*` / `AWS_ENDPOINT_URL_S3` are set.

A `@Cron('0 0 * * 1', { timeZone: 'UTC' })` job captures each new edition; the current edition is also captured on first request. If GitHub is unreachable or returns nothing parseable, the stored snapshot is served, or `503` when none exists. An empty scrape never overwrites a good snapshot.

## Environment

`main.ts` loads `.env.local` from the repo root (`process.loadEnvFile`); a production host can inject variables instead. `node --env-file=.env dist/main` also works with `api/.env`. See the root [`.env.example`](../.env.example) and `neon.ts`.

- `DATABASE_URL`, `DATABASE_URL_UNPOOLED`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`
- `GITHUB_TOKEN` (optional; raises the GitHub search rate limit)
- `PORT` (default `3000`), `CORS_ORIGIN` (optional, comma-separated)

## Develop & test

```bash
npm run start:dev      # watch mode
npm run build          # nest build
npm run lint           # oxlint --type-aware
npm test               # unit (vitest)
npm run test:e2e       # e2e
npm run format         # prettier --write
npm run format:check   # prettier --check
```

`@nestjs/throttler` rate limiting is applied app-wide.
