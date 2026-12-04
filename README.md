<div align="center">

# weekly<span style="color:#b93c22">/repos</span>

**A weekly leaderboard of the GitHub repositories gaining the most stars — rotated automatically, archived forever, built to scan in seconds.**

[![Vite+](https://img.shields.io/badge/Vite%2B-1.8-646CFF?logo=vite)](https://viteplus.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs)](https://nestjs.com/)
[![Neon](https://img.shields.io/badge/Neon-Postgres%20%2B%20Storage%20%2B%20AI-00E599?logo=neon)](https://neon.com/)
[![Weekly rotation](https://img.shields.io/badge/rotation-Monday%2000%3A00%20UTC-b93c22)](https://github.com/trending?since=weekly)

</div>

<p align="center">
  <img src="docs/screenshots/desktop.jpeg" alt="Weekly Repos leaderboard on desktop" width="900">
</p>

The board reads GitHub Trending's weekly list, stores each edition in Neon Postgres, and keeps a JSON copy in Neon Object Storage. You get a ranked table with star-gain bars, instant sort and search, shareable URL state, archived editions, and copy-out to Markdown or CSV. A new edition appears at **Monday 00:00 UTC** without a deploy.

## Contents

- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [Using the board](#using-the-board)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [API](#api)
- [Validation](#validation)
- [Deployment on Render](#deployment-on-render)
- [Design system](#design-system)
- [Troubleshooting](#troubleshooting)
- [Project layout](#project-layout)

## What it does

| Capability      | What you get                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------- |
| Weekly rotation | A new ISO-week edition every Monday at 00:00 UTC; an open tab picks it up without a reload.     |
| Ranked board    | Rank, repository, language, total stars, forks, and stars gained this week.                     |
| Fast scanning   | Gain bars scaled to the leader, tabular numerals, and a dense flat table.                       |
| Instant control | Sort by weekly gain, total stars, or forks; filter by language; search by name or description.  |
| Shareable state | Sort, language, search text, and edition live in the URL.                                       |
| Archive         | Pick any stored edition from the Edition selector.                                              |
| Copy-out        | Copy the filtered view or the full edition as Markdown or CSV, with scope and counts announced. |
| Inline detail   | Expand a row for the full description and stats — no modal, no lost context.                    |

> The archive contains editions captured from the moment the app is deployed. GitHub Trending does not expose historical rankings, so earlier weeks cannot be backfilled.

## Screenshots

### Desktop leaderboard

<p align="center">
  <img src="docs/screenshots/desktop.jpeg" alt="Desktop leaderboard with sort, filters, and gain bars" width="900">
</p>

### Inline repository detail

<p align="center">
  <img src="docs/screenshots/details.jpeg" alt="An expanded repository row showing details inline" width="900">
</p>

### Mobile

<p align="center">
  <img src="docs/screenshots/mobile-v2.jpeg" alt="Mobile leaderboard with rank, repository, language, and weekly gain" width="390">
</p>

Keyboard hints are hidden on mobile; only touch-relevant controls remain.

## Quick start

You need Node.js 22.18+ (26.x recommended), npm, and a Neon account.

```bash
git clone https://github.com/gippo2026/weekly-github.git
cd weekly-github

npm install
(cd api && npm install)
```

Link the Neon project and pull the branch credentials:

```bash
npm i -g neon@latest
neon login
neon init -y --org-id org-orange-math-56732141 --project-id floral-wind-98464834 --branch production --services postgres,ai-gateway,object-storage
neon deploy
```

`neon deploy` applies `neon.ts` and writes the branch variables to `.env.local`. The API loads that file on startup. You can skip Neon locally — without `DATABASE_URL`, the API falls back to JSON snapshots under `api/data/snapshots/`.

Start both processes in separate terminals:

```bash
# Terminal 1 — NestJS API, http://localhost:3000
cd api && npm run start:dev
```

```bash
# Terminal 2 — Vite+ dev server, http://localhost:5173
npm run dev
```

Open **http://localhost:5173**. The Vite dev server proxies `/api` to `http://localhost:3000`.

## Using the board

### Controls

| Control                           | What it does                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------------- |
| Weekly gain / Total stars / Forks | Reorders the rows. The rank column stays GitHub's original order and is not renumbered. |
| Edition                           | Switches to a stored week. The URL updates and focus returns to this selector.          |
| Language                          | Filters by language. Unknown values fall back to _All languages_.                       |
| Search                            | Matches owner, repo name, description, or language as you type.                         |
| Details                           | Expands a row inline with the description, stats, and GitHub link.                      |
| Copy scope                        | Chooses the filtered view or the full edition before copying.                           |
| Copy Markdown / Copy CSV          | Copies the chosen scope; the announcement names the count and scope.                    |

### Desktop keyboard shortcuts

These hints are hidden on mobile widths because touch users cannot use them.

| Key           | Action                                     |
| ------------- | ------------------------------------------ |
| `/`           | Focus the search field                     |
| `1`, `2`, `3` | Sort by weekly gain, total stars, or forks |
| `Esc`         | Clear the search field and leave it        |

## Architecture

```mermaid
flowchart LR
  GH[GitHub Trending<br/>weekly] --> API[NestJS API<br/>scrape + cache]
  API --> DB[(Neon Postgres<br/>weekly_snapshots)]
  API --> OBJ[(Neon Object Storage<br/>snapshots/*.json)]
  DB --> UI[React leaderboard]
  OBJ --> UI
```

1. The API scrapes `https://github.com/trending?since=weekly` with Cheerio.
2. Each edition is upserted into Postgres by ISO week and uploaded as a JSON object.
3. TanStack Query caches one entry per week on the client; `keepPreviousData` keeps the board usable while another edition loads.
4. A Monday 00:00 UTC cron captures the new edition on one instance (Postgres-backed lock). The first request also captures it if needed.
5. If GitHub is unavailable, the stored snapshot is served; with no snapshot, the API returns `503`.

## Configuration

`neon.ts` declares the branch services. Run `neon deploy` after editing it.

| Service        | Environment variables                                                             | Used for                                                                        |
| -------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Postgres       | `DATABASE_URL`, `DATABASE_URL_UNPOOLED`                                           | Pooled queries for the app; direct connection for `CREATE TABLE IF NOT EXISTS`. |
| Object Storage | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | JSON backup of every edition.                                                   |
| GitHub Search  | `GITHUB_TOKEN`                                                                    | Set in production: 30 search requests/minute instead of 10 per IP.              |
| CORS           | `CORS_ORIGIN`                                                                     | Comma-separated frontend origins. Unset allows any origin.                      |

Secrets in `.env.local` and `api/.env` are git-ignored. The root `.env.example` documents the local fallback values.

## API

| Route                            | Description                                                                                         |
| -------------------------------- | --------------------------------------------------------------------------------------------------- |
| `GET /api/trending`              | Current edition; scrapes and stores it if needed                                                    |
| `GET /api/trending/weeks`        | Available edition keys, newest first                                                                |
| `GET /api/trending/:week`        | A stored edition, e.g. `2026-W48`                                                                   |
| `GET /api/trending/search?q=...` | GitHub-wide repository search, ranked by query relevance with weekly gain and stars as tie-breakers |

## Validation

```bash
npm run check          # formatting, lint, and types
npm exec -- vp test    # frontend unit tests
npm run build          # production frontend build

cd api
npm run build
npm test               # parsing, week keys, snapshots, caching
npm run test:e2e       # end-to-end smoke test
```

## Deployment on Render

`render.yaml` is a Render Blueprint. Create a new Blueprint from this repository; it provisions two services:

- `weekly-repos-api` — the NestJS API, built from `api/`, with a health check at `/trending/weeks`.
- `weekly-repos-web` — a static site publishing the Vite `dist/` build, with an SPA rewrite to `index.html`.

Render prompts for the secret values when the Blueprint is first created. Supply the Neon pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED` so editions persist. `GITHUB_TOKEN` is strongly recommended in production; the Neon object-storage variables are optional and can be left blank to skip JSON backups.

The static build bakes `VITE_API_URL` into the bundle, so it points at `https://weekly-repos-api.onrender.com`. The site's custom domain is `weekly.dpdns.org`; the API's `CORS_ORIGIN` allows that origin and the Render subdomain. If you change the domain again, update `CORS_ORIGIN` in both `render.yaml` and the API service settings. `VITE_API_URL` only needs changing if the API moves.

On any other host, serve the built `dist/` and route `/api/*` to the NestJS app behind a reverse proxy; set `VITE_API_URL` before the frontend build and `CORS_ORIGIN` on the API.

## Design system

The visual system is recorded in `DESIGN.md` and the compact `.impeccable/design.json`. In short: enamel ground `#0e1319`, porcelain ink `#f2efe7`, signal vermillion `#e2482a`, gain mint `#4fd1a5`, one self-hosted Archivo family, a 64px release number, square hairline controls, tabular numerals, a signature gain rail, and no shadows, cards, gradients or grain.

## Troubleshooting

| Symptom                             | Check                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| Board shows `503`                   | GitHub fetch failed and no snapshot exists. Check network access, then retry.           |
| Empty board after switching edition | The language filter may not exist in that edition; it falls back to _All languages_.    |
| Local data not persisting           | Without `DATABASE_URL`, snapshots live under `api/data/snapshots/` and are git-ignored. |
| CORS errors in the browser          | Set `CORS_ORIGIN` to your frontend origin.                                              |

## Project layout

```text
.
├── api/                 NestJS scraper, scheduler, Neon integrations
│   └── src/trending/    service, controller, snapshots, storage
├── src/                 React leaderboard (Vite+)
│   ├── api/             TanStack Query options
│   ├── components/      layout and UI pieces
│   ├── hooks/           current ISO week
│   ├── lib/             search validation, export, formatting
│   └── pages/           board and About
├── docs/screenshots/    images used in this README
├── neon.ts              branch service declaration
├── DESIGN.md            visual system
└── PRODUCT.md           product truth
```

---

[Back to top](#weeklyrepos)
