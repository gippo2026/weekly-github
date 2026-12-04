---
version: 1
slug: "src-pages-searchpage-tsx"
primary_target: "src/pages/SearchPage.tsx"
related_targets: []
---

## Scope and mode

Primary surface: `/search` — Operate. The visitor searches all public GitHub repositories and scans curated results. Audience: developers looking for a repo by keyword, not only within the stored weekly archive. Action: type a keyword, submit, scan ranked results, open a repo on GitHub. Content: GitHub Search API results curated with the best weekly gain from stored editions when available. Constraints: GitHub search rate limits, no invented claims, keyboard and screen-reader access.

Chosen direction: inherits the Midnight Release Ledger world. The release mark reads `GH`, the result rows use the same hairline/rank/gain vocabulary, and the signature gain signal is the `+best gain` column.
