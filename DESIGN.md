---
name: Weekly Repos
description: A midnight release ledger for the week's fastest-growing GitHub repositories.
colors:
  ground: "#0e1319"
  panel: "#161d26"
  porcelain: "#f2efe7"
  porcelain-dim: "#a9b0ba"
  hairline: "#2b3541"
  signal: "#e2482a"
  gain: "#4fd1a5"
  gain-bright: "#8ff0cf"
typography:
  display:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  release:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "4rem"
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: "-0.05em"
  release-mobile:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: "-0.05em"
  title:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: '"Archivo", system-ui, sans-serif'
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0.12em"
rounded:
  none: "0px"
spacing:
  gutter: "24px"
  gutter-compact: "16px"
  block-gap: "24px"
  row-pad-y: "13px"
  cell-pad-x: "8px"
  control-pad-y: "8px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ground}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.porcelain}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  input:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.porcelain}"
    rounded: "{rounded.none}"
    padding: "6px 10px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.porcelain-dim}"
    rounded: "{rounded.none}"
    padding: "3px 8px"
---

# Design System: Weekly Repos

<!-- impeccable:design-map -->

Name: Weekly Repos
Colors: primary: signal #e2482a; secondary: gain #4fd1a5; neutral: ground #0e1319; secondary: gain-bright #8ff0cf; neutral: panel #161d26; neutral: porcelain #f2efe7; neutral: porcelain-dim #a9b0ba (+1 more in the sidecar)
Fonts: Archivo (display, release, release-mobile, title, body, label)
Spacing: gutter 24px, gutter-compact 16px, block-gap 24px, row-pad-y 13px, cell-pad-x 8px, control-pad-y 8px
Radius: none 0px
North Star: "The Midnight Release Ledger"
Rules:

- The Two-Signal Rule. Vermillion chooses; mint measures.
- The Tabular Rule. Every numeric column, date range and release number uses `font-variant-numeric: tabular-nums`.
- The Release Number Rule. The first viewport leads with the week number, not a hero, card or metric cluster.
- The Hairline Rule. Every boundary is 1px, except the 2px detail-row state rule.
  Don't:
- Don't add cards, shadows, gradients, grain, glass or a third hue.
- Don't encode language in colour; the chip label is always present.
- Don't spend vermillion on data.
- Don't invent rank-movement glyphs or renumber the trending rank after sorting.
- Don't introduce a second typeface; Archivo carries every role.
  Do:
- Do lead each edition with the release number and a dated range.
- Do keep the gain rail as the brightest element after the release number.
- Do use native controls and keep every label, error and empty state plain and specific.
- Do gate hover-only styling behind `@media (hover: hover)`.
  Full: .impeccable/design-full.md (read a section when you need its detail)
