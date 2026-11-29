---
version: 1
slug: "src-pages-trendingpage-tsx"
primary_target: "src/pages/TrendingPage.tsx"
related_targets: []
---

## Scope and mode

Primary surface: `/` — Operate. The visitor's job is to scan the current week's ranked repositories and open the ones that matter.

Audience and job: developers and open-source readers checking what gained attention this week, usually on a desktop or phone, in a few seconds.

Action: sort or filter the board, then open a repository on GitHub.

Content: live GitHub Trending weekly data — rank, owner/name, language, total stars, forks, and stars gained this week. Source and fetch time are shown in the colophon.

Constraints: no invented claims, no manual update step, weekly rotation at Monday 00:00 UTC, keyboard and screen-reader access to every control.

Chosen direction: Live leaderboard, user-picked.

## Direction contract

THESIS: The week as a live leaderboard, not a magazine cover. The board leads with ranked, comparable data and makes the weekly star gain the primary visual signal. It refuses the editorial cover, the uniform card grid, the metric-hero template, and any decorative page-load choreography.

OWN-WORLD: Warm paper `#F3F0E8` ground, ink `#16181B` text, muted ink `#5F646C`, vermillion `#B93C22` for the current week and primary controls, deep green `#2F6B5F` for gain bars, hairline `#D8D3C7` rules. One self-hosted family (Archivo) across every role, fixed rem scale, tabular numerals, 1px rules, flat tonal depth, no shadows, no custom scrollbars, no gradient text.

STORY: The visitor lands on a dated board, sees the top repo and its weekly gain immediately, sorts or filters by language, and opens a repo. The interface disappears into the task.

FIRST VIEWPORT: A sticky masthead with wordmark, week key and date range; a toolbar with sort segmented control and language filter; then the table header and at least the top five rows with visible gain bars. No hero, no oversized numeral, no feature article.

FORM: Live leaderboard (user-picked from three options). seed: none (pinned) — "The week as a scoreboard: a dense ranked board with star-gain bars, rank movement, language colour chips, sticky header, and instant filter/sort."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
