---
name: Weekly Repos
description: A dated weekly scoreboard of the GitHub repositories gaining the most stars.
colors:
  warm-paper: "#f3f0e8"
  panel: "#ede9df"
  ink: "#16181b"
  ink-muted: "#5f646c"
  signal-vermillion: "#b93c22"
  accent-deep: "#8e2e1a"
  gain-green: "#2f6b5f"
  gain-deep: "#24544b"
  hairline: "#d8d3c7"
typography:
  display:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  headline:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  title:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.08em"
rounded:
  xs: "1px"
  sm: "2px"
spacing:
  shell-max: "1200px"
  gutter: "24px"
  gutter-compact: "16px"
  block-gap: "20px"
  row-pad-y: "13px"
  cell-pad-x: "8px"
  control-pad-y: "12px"
components:
  brand:
    textColor: "{colors.ink}"
    typography: "700 1rem/1.5 Archivo, system-ui, sans-serif"
  nav-link:
    textColor: "{colors.ink-muted}"
    typography: "500 0.8125rem/1.5 Archivo, system-ui, sans-serif"
    padding: "4px 0"
  nav-link-active:
    textColor: "{colors.ink}"
    typography: "500 0.8125rem/1.5 Archivo, system-ui, sans-serif"
    padding: "4px 0"
  sort-button:
    backgroundColor: transparent
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "7px 12px"
    typography: "500 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  sort-button-selected:
    backgroundColor: "{colors.signal-vermillion}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.sm}"
    padding: "7px 12px"
    typography: "500 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  filter-select:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
    height: "34px"
    typography: "400 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  week-select:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
    height: "34px"
    typography: "400 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  search-input:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
    width: "190px"
    height: "34px"
    typography: "400 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  language-chip:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "3px 8px"
    typography: "400 0.75rem/1.5 Archivo, system-ui, sans-serif"
  gain-track:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.xs}"
    width: "88px"
    height: "6px"
  gain-fill:
    backgroundColor: "{colors.gain-green}"
    height: "100%"
  detail-toggle:
    backgroundColor: transparent
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
    typography: "400 0.75rem/1.5 Archivo, system-ui, sans-serif"
  detail-row:
    backgroundColor: "{colors.panel}"
    padding: "16px 8px"
    typography: "400 0.875rem/1.5 Archivo, system-ui, sans-serif"
  board-action-button:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "7px 12px"
    typography: "500 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  retry-button:
    backgroundColor: transparent
    textColor: "{colors.signal-vermillion}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    typography: "600 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  retry-button-hover:
    backgroundColor: "{colors.signal-vermillion}"
    textColor: "{colors.warm-paper}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    typography: "600 0.8125rem/1.5 Archivo, system-ui, sans-serif"
  skip-link:
    backgroundColor: "{colors.signal-vermillion}"
    textColor: "{colors.warm-paper}"
    padding: "10px 16px"
    typography: "600 0.8125rem/1.5 Archivo, system-ui, sans-serif"
---

# Design System: Weekly Repos

<!-- impeccable:design-map -->

Name: Weekly Repos
Colors: primary: signal-vermillion #b93c22; secondary: gain-green #2f6b5f; neutral: warm-paper #f3f0e8; primary: accent-deep #8e2e1a; secondary: gain-deep #24544b; neutral: panel #ede9df (+3 more in the sidecar)
Fonts: Archivo (display, headline, title, body, meta, label)
Spacing: shell-max 1200px, gutter 24px, gutter-compact 16px, block-gap 20px, row-pad-y 13px, cell-pad-x 8px, control-pad-y 12px
Radius: xs 1px, sm 2px
North Star: "The Weekly Scoreboard"
Rules:

- The Accent Signal Rule. Signal Vermillion marks the current week, the selected sort segment and interactive state.
- The Gain Green Rule. Gain Green carries the weekly gain value and bar plus the TypeScript chip; Gain Deep carries the Shell chip.
- The Hairline Rule. Every boundary is a single 1px rule; Hairline is the default and the only heavier line is the 1px Muted Ink rule under the table header.
- The Language Chip Rule. A chip is never a swatch: the label is always present; its colour comes from a --chip-* alias of the existing palette and its 1px border uses currentColor.
- The One Family Rule. Archivo is the only face, self-hosted in latin and latin-ext variable files, with `font-synthesis: none`.
- The Tabular Rule. Every numeric column and date metadata uses `font-variant-numeric: tabular-nums`.
- The Flat-By-Default Rule. A row is a rule and some type; a control is a border and a label.
- The Two-Radius Rule. Only 1px and 2px radii exist.
- The Shareable Board Rule. Sort, language, search and edition are validated URL params written with replace: true; links to the board pass explicit defaults.
- The Inline Detail Rule. Details open in a panel row under the repo from a bordered text button with aria-expanded and aria-controls; no modal and no glyph icon.
  Don't:
- Don't add a shadow, lift, card, pill or second display face; depth is ruled and tonal.
- Don't build an editorial cover, a uniform card grid, a metric hero or page-load choreography.
- Don't encode language in colour alone; the chip's text label is always present.
- Don't invent rank-movement glyphs or arrows; the board shows rank as a number.
- Don't use custom scrollbars, gradient text, a third hue, or synthesized font weights; Accent Deep and Gain Deep are tonal variants of the two signals.
- Don't spend vermillion on data regions; it marks the current week, the selected control and interactive state only.
  Do:
- Do keep weekly gain in Gain Green and set every numeric column and date range in tabular numerals.
- Do build structure from 1px rules and the single Panel tonal step.
- (+5 more)
  Full: .impeccable/design-full.md (read a section when you need its detail)
