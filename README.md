# Weekly Repos

A leaderboard of the top GitHub repositories trending in the current week. A new edition is published automatically at **00:00 UTC every Monday**, and past editions are archived.

## Stack

- **Frontend:** Vite+ (`vp`), React, TypeScript, TanStack Router, TanStack Query
- **Backend:** NestJS, Cheerio, `@nestjs/cache-manager`, `@nestjs/schedule`, `@nestjs/throttler`, Neon Postgres (`@neondatabase/serverless`)
- **Data:** <https://github.com/trending?since=weekly>

## Features

- Ranked board with weekly star-gain bars, total stars, forks, and language chips
- Sort by weekly gain, total stars, or forks; filter by language; instant search
- Shareable view state — sort, language, search, and edition live in the URL
- Week picker over archived editions
- Copy the visible board as Markdown or CSV
- Inline repository details without leaving the board

## Run locally

You need two terminals.

```bash
# Terminal 1 — NestJS API on http://localhost:3000
cd api && npm run start:dev

# Terminal 2 — Vite+ dev server on http://localhost:5173
npm run dev
```

The Vite dev server proxies `/api` to `http://localhost:3000` (see `vite.config.ts`).

## API

| Route                             | Description                                            |
| --------------------------------- | ------------------------------------------------------ |
| `GET /api/trending`               | Current week's board (scrapes and stores it if needed) |
| `GET /api/trending/weeks`         | Available edition keys, newest first                   |
| `GET /api/trending/:week`         | A stored edition, e.g. `2026-W48`                      |
| `GET /api/trending/:week/summary` | AI-generated briefing for that edition                 |

### Neon services

`neon.ts` declares the branch services. Run `neon deploy` to reconcile them and pull their credentials into `.env.local` at the project root. The API loads that file on startup; a production host can inject the same variables instead.

| Service        | Env vars                                                                          | How the app uses it                                                                                                                            |
| -------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Postgres       | `DATABASE_URL`, `DATABASE_URL_UNPOOLED`                                           | Editions live in a `weekly_snapshots` table. Pooled URL for app queries; direct URL for the one-time `CREATE TABLE IF NOT EXISTS`.             |
| Object Storage | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | Every edition is also uploaded as `uploads/snapshots/<week>.json` via the Files SDK's `neon` adapter.                                          |
| AI Gateway     | `NEON_AI_GATEWAY_TOKEN`, `NEON_AI_GATEWAY_BASE_URL`                               | `GET /api/trending/:week/summary` generates a two-sentence briefing from the real board data. Requires paid AI Gateway credits on the account. |

Without these variables the API falls back to local JSON snapshots for development. Optional `CORS_ORIGIN` (comma-separated) scopes CORS to your frontend origin(s); otherwise any origin is allowed. Rate limiting is on by default (`@nestjs/throttler`); the `:week/summary` route is throttled harder and caches one summary per edition. Secrets in `.env.local` / `api/.env` are git-ignored. A `@Cron('0 0 * * 1', { timeZone: 'UTC' })` job captures each new edition; the current edition is also captured on first request. If GitHub is unreachable, the API serves the stored snapshot or returns `503` when none exists.

## Validate

```bash
npm run check          # format, lint, types (frontend + api)
npm exec -- vp test    # frontend unit tests
npm run build          # production frontend build

cd api
npm run build
npm test               # week keys, parsing, caching, snapshots
npm run test:e2e       # e2e test
```

## Deploying

The dev proxy does not apply to production. Serve the built `dist/` and route `/api/*` to the NestJS app (e.g. behind a reverse proxy). Set `DATABASE_URL` (and optionally `DATABASE_URL_UNPOOLED`) so editions persist in Neon; no local disk state is required.
