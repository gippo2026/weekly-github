---
version: 1
slug: "src-pages-trendingpage-tsx"
primary_target: "src/pages/TrendingPage.tsx"
related_targets: []
---

## Scope and mode

Primary surface: `/` — Operate. The visitor scans the current week's ranked repositories and opens the ones that matter. Audience: developers and open-source readers checking weekly momentum in a few seconds. Action: sort, filter, search, switch edition, expand a detail row, open GitHub. Content: live GitHub Trending weekly data — rank, owner/name, language, stars, forks, weekly gain, fetched time and source. Constraints: no invented claims, ISO-week rotation at Monday 00:00 UTC, keyboard and screen-reader access to every control.

Chosen direction: Midnight release ledger.

## Direction contract

THESIS: The week as a release ledger, not a newspaper. The board leads with a dated release number and a comparative gain rail; it refuses the cream broadsheet, the terracotta accent, and the quiet hairline table that any generator ships for this brief.

OWN-WORLD: Midnight enamel ground `#0e1319`, raised panel `#161d26`, porcelain ink `#f2efe7`, muted porcelain `#a9b0ba`, hairline `#2b3541`, signal vermillion `#e2482a`, gain mint `#4fd1a5`. One Archivo family, 700 display at `-0.04em`, 400 body, 12px uppercase labels at `0.12em`, tabular numerals. Rows are hairline-separated, no cards, no shadows, no grain.

STORY: The visitor lands on a luminous release number, sees the leader's gain rail immediately, sorts or filters, and opens a repo on GitHub.

FIRST VIEWPORT: Sticky dark masthead with wordmark, a 64px week number `49` and its year above; below it a toolbar of bordered sort buttons, three selects, and search; then the table header and at least five rows. The gain rail is the brightest thing on the page; the selected sort is the only vermillion fill.

FORM: Release ledger with enamel signage. `seed: a4ef24a7100335eb` — chosen for contrast, tabular discipline, and one signature move: the gain rail.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
