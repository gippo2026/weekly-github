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

## Overview

**Creative North Star: "The Weekly Scoreboard"**

Weekly Repos is a scoreboard, not a publication cover. Each visit opens a dated board where rank, repository, language, total stars, forks and weekly star gain sit in one ruled table; the gain bar is the loudest mark on the page. The voice is calm, precise and category-fluent — a results sheet developers can trust, not a campaign.

Warm Paper holds the field and Ink carries the type. Depth is flat: one hairline rule and one tonal Panel step do all the structural work, and nothing casts or lifts. Components are familiar, dense and quiet until hover — a sort segment fills with vermillion when selected, a row washes to Panel, a language chip wears its label in its own ink. Archivo is the only family, on a fixed rem scale with tabular numerals, so the board reads as comparable data rather than composed type.

Motion is limited to 150ms state transitions; there is no entrance choreography, no second display face, and no ornament that delays the scan. The page refuses the editorial cover, the uniform card grid, the metric-hero template and decorative page-load animation.

**Key Characteristics:**

- Dated board with a sticky masthead, a sort/filter toolbar and a ruled data table
- Weekly gain as the primary signal, set as a green value plus a proportional bar
- One self-hosted Archivo family on a fixed rem scale, with tabular numerals throughout
- Flat tonal depth: 1px rules and a single Panel step, no shadows
- Vermillion and gain, each with one deep chip tone, reserved for time, gain and interactive signal
- Language chips always carry their label, with a 1px border in currentColor

## Colors

The palette is paper-and-ink with two restrained chromatic signal families, each with one deeper chip tone: vermillion for the current edition and interactive marks, green for gain.

### Primary

- **Signal Vermillion** (#b93c22): the current week key, the slash in the wordmark, the selected sort segment, text selection, the global focus ring, link hover underlines, navigation active underline, and the outline/invert of the retry action. It marks state and time; it never fills a data region.
- **Accent Deep** (#8e2e1a): the restrained vermillion companion used for the Ruby chip only, where the standard accent would read too loud beside a label.

### Secondary

- **Gain Green** (#2f6b5f): the weekly gain value, the fill of its proportional bar, and the TypeScript chip. Because gain is the board's primary signal, green carries meaning rather than decoration.
- **Gain Deep** (#24544b): the restrained green companion used for the Shell chip only.

### Neutral

- **Warm Paper** (#f3f0e8): the page ground, masthead, toolbar-adjacent surfaces and sticky table header. Every reading surface returns to this value.
- **Panel** (#ede9df): the one tonal step — hovered sort segments, hovered rows, the gain-bar track, skeleton lines and skeleton bars. It never becomes a card.
- **Ink** (#16181b): primary text, repository names, the Go chip, and the emphasised rule under the table header.
- **Muted Ink** (#5f646c): secondary text, navigation at rest, board metadata, the Objective-C chip, table header labels and the small colophon/footer copy; the fallback for any unlisted language.
- **Hairline** (#d8d3c7): 1px dividers, cell rules, resting link underlines and the select border. Language chips draw their own 1px border in currentColor instead.

### Named Rules

**The Accent Signal Rule.** Signal Vermillion marks the current week, the selected sort segment and interactive state. Accent Deep is its chip-only companion. Neither fills a data region, and neither shares an element with a gain tone.

**The Gain Green Rule.** Gain Green carries the weekly gain value and bar plus the TypeScript chip; Gain Deep carries the Shell chip. Nothing else wears green, and no count that is not this week's gain is green.

**The Hairline Rule.** Every boundary is a single 1px rule; Hairline is the default and the only heavier line is the 1px Muted Ink rule under the table header. Language chips draw that 1px rule in currentColor so the border matches the label. No border boxes, no double rules.

**The Language Chip Rule.** A chip is never a swatch: the language name is always present as text, and its colour is confined to that label and its matching 1px border. TypeScript→Gain Green, Python→Signal Vermillion, Go→Ink, Ruby→Accent Deep, Shell→Gain Deep, Objective-C→Muted Ink; any other language falls back to Muted Ink.

## Typography

**Display Font:** Archivo (self-hosted variable 400–700, with `system-ui, sans-serif` fallback)
**Body Font:** Archivo (same file and stack)
**Label/Mono Font:** none — Archivo covers every role; no separate monospace face.

**Character:** A single neutral grotesque across the whole board, set on a fixed rem ladder with lining, tabular figures. Nothing is scaled fluidly or swapped for a display face; hierarchy comes from size, weight and spacing alone.

### Hierarchy

- **Display** (700, 1.75rem / 28px, line-height 1.5, -0.02em): the board heading and About heading. The largest type on the site.
- **Headline** (600, 1rem / 16px, line-height 1.5, -0.01em): repository names in the table and the wordmark at 700.
- **Title** (400, 1.125rem / 18px, line-height 1.5): About page section headings.
- **Body** (400, 0.875rem / 14px, line-height 1.5): table cells and state-panel copy; About prose is 1rem / 16px at line-height 1.65, capped at 68ch.
- **Meta** (500, 0.8125rem / 13px, line-height 1.5): navigation, week metadata, sort buttons, filter, retry and skip link.
- **Label** (600, 0.75rem / 12px, line-height 1.5, 0.08em uppercase): sticky table header. The same 0.75rem step at weight 400, no tracking, serves language chips, the source note and the footer.
- Base body is 16px with line-height 1.5; the scale steps are 0.75 / 0.8125 / 0.875 / 1 / 1.125 / 1.75rem.

### Named Rules

**The One Family Rule.** Archivo is the only face, self-hosted in latin and latin-ext variable files, with `font-synthesis: none`. No second display face, no synthesized weight, no fluid clamp scale.

**The Tabular Rule.** Every numeric column and date metadata uses `font-variant-numeric: tabular-nums`. Counts compress to one decimal with a `k` suffix at 1,000 and above; ranks and gains stay comparable down the column.

## Layout

A single 1200px-centred shell (`width: min(1200px, 100%)`) with 24px gutters, 16px below 720px. The shell is a flex column of at least viewport height: sticky masthead, `main` with 32px top and 72px bottom padding, then the footer.

The masthead sticks at inset-block-start 0 (z-index 10), is at least 68px tall with 14px vertical padding, 24px gaps and a 1px bottom Hairline rule. `html` reserves 68px of scroll padding. Inside `main`, the board header is a wrapping baseline-aligned row with a 24px gap and 20px bottom margin; its week key and date range sit 16px apart. The toolbar is a wrapping row with 16px gap and 12px vertical padding, closed by Hairline rules above and below. Sort segments sit 4px apart; the gain cell separates value and track by 12px.

The board is a full-width, border-collapsed table. Header cells stick at 68px (z-index 2, Warm Paper background, 1px Muted Ink bottom rule, 10px 8px padding, uppercase labels); body cells use 13px 8px padding and a 1px Hairline bottom rule, removed on the last row. The rank column is 48px wide. The table caption is visually hidden but present for assistive technology. The first viewport is intended to hold the sticky masthead, the dated board header, the toolbar, the table header and at least five rows with visible gain bars.

At 720px and below: gutters drop to 16px, nav gap to 14px, the Language/Stars/Forks columns are hidden and the language reappears as a small coloured line under the repository name, the gain track narrows from 88px to 56px and its gap closes to 8px, and the footer stacks. The table header keeps its 68px sticky offset and the wrapper keeps its width — there is no mobile overflow override — so the header sits directly below the 68px masthead while scanning.

## Elevation & Depth

Flat by default. There is no shadow vocabulary anywhere in the system. Depth is conveyed by one Hairline rule, one heavier Muted Ink rule under the table header, a single Panel tonal step on hover and in the gain track, and the z-index layering of the two paper-backed sticky elements (masthead 10, table header 2). No stacking, lift, glow, backdrop filter or offset shadow is used.

### Named Rules

**The Flat-By-Default Rule.** A row is a rule and some type; a control is a border and a label. Nothing lifts off the paper, at rest or on hover.

## Shapes

Almost square. Controls and the language chip use a 2px radius; the gain track and skeleton lines use 1px; the masthead, table, panels and skip link are square. Geometry comes from 1px rules rather than corners — no pills, circles, cards, clipped corners or decorative silhouettes. The global focus ring is a 2px Signal Vermillion outline with a 2px offset.

### Named Rules

**The Two-Radius Rule.** Only 1px and 2px radii exist. If a surface needs a larger corner, it is the wrong surface for this system.

## Components

### Masthead & Wordmark

- **Shape:** full-width, square, 1px bottom Hairline rule; `weekly` in Ink with `/repos` in Signal Vermillion, 700 at 1rem.
- **Behaviour:** sticky at 0, paper-backed; brand and two links are always reachable.

### Navigation

- **Style:** two text links, Muted Ink, 500 at 0.8125rem, 4px vertical padding, a transparent 2px bottom border and no underline.
- **States:** hover and active route move to Ink and change the bottom border to Signal Vermillion; transitions are 150ms ease-out. Focus uses the global vermillion ring.

### Sort Segmented Control

- **Shape:** 2px radius, 1px transparent border, 7px 12px padding, 500 at 0.8125rem.
- **Rest / Hover:** Muted Ink on transparent; hover washes to Panel and Ink.
- **Selected:** `aria-pressed="true"` inverts to Signal Vermillion fill and border with Warm Paper text (4.94:1). All three state changes transition over 150ms ease-out.

### Language Filter

- **Style:** native select, 34px minimum height, 6px 10px padding, 1px Hairline border, 2px radius, Warm Paper background, 400 at 0.8125rem, paired with a Muted Ink label.
- **Hover:** border darkens to Muted Ink; no custom dropdown, icon or scrollbar styling.

### Board Table & Row

- **Shape:** full-width collapsed table; header sticks at 68px over Warm Paper; body cells are ruled below in Hairline and the last row drops its rule.
- **Cells:** rank 48px in Muted Ink at 600; repository name 1rem/600 with the owner in Muted Ink/400; numbers right-aligned and tabular.
- **State:** on hover-capable devices the whole row washes to Panel; the empty state centres a Muted Ink message with a clear-filter button.

### Language Chip

- **Style:** inline block, max-width 130px, 3px 8px padding, 1px currentColor border, 2px radius, 0.75rem text, ellipsis on overflow. The mobile line under the repository name uses the same colour at the same size.
- **Colour:** TypeScript→Gain Green, Python→Signal Vermillion, Go→Ink, Ruby→Accent Deep, Shell→Gain Deep, Objective-C→Muted Ink; unlisted languages fall back to Muted Ink.
- **State:** static and never colour-only — the label is always present and the chip is not a filter button.

### Gain Bar

- **Style:** value in Gain Green at 700 with a 56px minimum width, beside an 88px × 6px Panel track with a 1px radius; the fill is Gain Green at a percentage of the week's maximum gain.
- **Responsive:** the track narrows to 56px at 720px and below. The track is `aria-hidden`; the value is the accessible signal.

### Error / Retry

- **Style:** Muted Ink guidance on the paper ground; the retry button is a 2px-radius outline in Signal Vermillion, 8px 16px padding, 600 at 0.8125rem.
- **States:** hover inverts to a vermillion fill with Warm Paper text; focus uses the global ring; the error panel itself has no border or card.

### Skeleton & Source Note

- **Style:** six placeholder rows drawn as 10px lines and 6px bars in Panel on 1px Hairline rules; the source note is 0.75rem Muted Ink above a Hairline rule at the board's foot.

### Skip Link

- **Style:** Signal Vermillion fill, Warm Paper text, 10px 16px padding, no radius, parked 80px above the shell.
- **State:** focus slides it to 10px over 150ms ease-out; the global focus ring applies.

## Do's and Don'ts

### Do:

- **Do** keep weekly gain in Gain Green and set every numeric column and date range in tabular numerals.
- **Do** build structure from 1px rules and the single Panel tonal step.
- **Do** keep the masthead and table header paper-backed and sticky at 68px at every width, so the header sits directly under the masthead on mobile.
- **Do** keep interaction quiet until hover: rows wash to Panel, sort segments wash to Panel and invert to Signal Vermillion when selected, nav underlines warm to vermillion.
- **Do** pair every language chip with its visible label and a 1px currentColor border.
- **Do** keep all state transitions at 150ms ease-out and reduce them to 0.01ms under `prefers-reduced-motion`.
- **Do** keep the table caption, announced rank numerals and keyboard access to every control.

### Don't:

- **Don't** add a shadow, lift, card, pill or second display face; depth is ruled and tonal.
- **Don't** build an editorial cover, a uniform card grid, a metric hero or page-load choreography.
- **Don't** encode language in colour alone; the chip's text label is always present.
- **Don't** invent rank-movement glyphs or arrows; the board shows rank as a number.
- **Don't** use custom scrollbars, gradient text, a third hue, or synthesized font weights; Accent Deep and Gain Deep are tonal variants of the two signals.
- **Don't** spend vermillion on data regions; it marks the current week, the selected control and interactive state only.
