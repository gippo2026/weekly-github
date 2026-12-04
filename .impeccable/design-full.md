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

## Overview

**Creative North Star: "The Midnight Release Ledger"**

Weekly Repos is a night-shift instrument for developers who want the week's open-source momentum in one glance. It is not a newspaper, a terminal, or a card dashboard. It is a release ledger printed in enamel: a dark ground, a large dated release number, porcelain type, one vermillion signal, and a mint gain rail that carries the only real excitement on the page.

The world is dense but never noisy. Rows are ruled, not carded. Every control uses the browser's native semantics, styled in the system's square, bordered vocabulary. Colour does precise jobs: vermillion marks the current edition and selected control; mint marks gain and nothing else. Language is always written out, never encoded by hue.

**Key Characteristics:**

- Midnight enamel ground with porcelain ink and one vermillion signal.
- A 64px release number as the first-viewport anchor.
- Comparative gain rails as the signature move.
- Square corners, hairlines, tabular numerals, no shadows and no texture.

## Colors

The palette is a dark enamel sign lit by two signals: vermillion for selection and mint for gain.

### Primary

- **Signal Vermillion** (`{colors.signal}`): the current week, the selected sort, the release number, and the only filled control. Never a data region.
- **Gain Mint** (`{colors.gain}`): weekly star gain, its numeral and its rail. **Gain Bright** (`{colors.gain-bright}`) marks the leader and the `+` sign.

### Neutral

- **Enamel Ground** (`{colors.ground}`): page and masthead ground.
- **Raised Panel** (`{colors.panel}`): inputs, detail rows, skeleton lines and the gain rail bed.
- **Porcelain** (`{colors.porcelain}`): primary text.
- **Dim Porcelain** (`{colors.porcelain-dim}`): secondary text, labels, chips and borders.
- **Hairline** (`{colors.hairline}`): every boundary at 1px.

**The Two-Signal Rule.** Vermillion chooses; mint measures. No third hue enters the system.

## Typography

One family, Archivo, carries every role. Its variable weights give hierarchy without a display serif or a decorative mono.

### Hierarchy

- **Release** (700, `4rem` / `3rem` on mobile, line-height `0.82`, tracking `-0.05em`): the ISO week number, set as a release tag.
- **Display** (700, `2rem`, line-height `1.1`, tracking `-0.04em`): the page title.
- **Title** (700, `1rem`, tracking `-0.01em`): repository names.
- **Body** (400, `0.875rem`, line-height `1.5`): table cells and detail copy.
- **Label** (700, `0.75rem`, uppercase, tracking `0.12em`): column heads and control labels.

**The Tabular Rule.** Every numeric column, date range and release number uses `font-variant-numeric: tabular-nums`.

## Layout

A 1200px shell with 24px gutters, 16px on small screens. The masthead is sticky at 72px; the table header sticks below it. The board head is a three-column grid of release number, title and meta; at 720px it becomes two columns with meta spanning the row. The toolbar wraps, and at 720px the language, stars and forks columns are replaced by compact text inside the repository cell.

**The Release Number Rule.** The first viewport leads with the week number, not a hero, card or metric cluster.

## Elevation & Depth

Flat enamel. Depth comes from `panel` against `ground` and from 1px rules, never from shadows, gradients, glass or grain. A detail row adds a 2px vermillion leading rule; it is a state mark, not elevation.

## Shapes

Square corners only (`0px`). Controls are 1px-bordered rectangles. Chips are bordered labels. The gain rail is a hairline-grained rectangle with a square mint fill.

**The Hairline Rule.** Every boundary is 1px, except the 2px detail-row state rule.

## Components

### Buttons

- **Shape:** square, 1px hairline border, `8px 12px` padding.
- **Primary:** signal fill with enamel-ground text; used only for the selected sort.
- **Secondary / ghost:** transparent with porcelain text, hairline border; hover raises border and text to signal on hover-capable pointers.

### Inputs and selects

- **Style:** panel ground, hairline border, porcelain text, square corners, `36px` minimum height.
- **Labels:** uppercase 12px labels bound with `htmlFor`; the visible label is in the accessible name.
- **Focus:** 2px signal outline with 2px offset.

### Chips

- **Style:** text label always present; hairline border; dim porcelain text; no language colour coding.

### Gain rail

- **Style:** an 88px (56px on mobile) by 8px panel track with 10px hairline ticks; a square mint fill scaled to the leader. The leader uses gain bright.
- **Rule:** the rail is `aria-hidden`; the `+` number is the accessible value.

### Detail row

- **Style:** panel ground with a 2px vermillion leading rule; a bordered text toggle with `aria-expanded` and `aria-controls`.

## Do's and Don'ts

### Do:

- **Do** lead each edition with the release number and a dated range.
- **Do** keep the gain rail as the brightest element after the release number.
- **Do** use native controls and keep every label, error and empty state plain and specific.
- **Do** gate hover-only styling behind `@media (hover: hover)`.

### Don't:

- **Don't** add cards, shadows, gradients, grain, glass or a third hue.
- **Don't** encode language in colour; the chip label is always present.
- **Don't** spend vermillion on data. It selects and marks the week; mint measures gain.
- **Don't** invent rank-movement glyphs or renumber the trending rank after sorting.
- **Don't** introduce a second typeface; Archivo carries every role.
