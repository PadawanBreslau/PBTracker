---
name: "Waymark"
description: "A crisp, high-contrast personal outdoor logbook and telemetry system for single-user cycling, bikepacking, and trail adventures."
---

## Overview

Waymark is a quiet, single-user personal sport adventure logbook built for cycling, bikepacking, trail running, and hiking. It replaces social feeds, kudos, and leaderboards with cartographic clarity, GPX/TCX/FIT file ingestion, and personal progression records.

The visual direction pairs **Bright Alpine** white surfaces with vibrant cobalt blue (`#014AE5`) and bright sky-cyan (`#0EA5E9`) accents, structured like a crisp modern outdoor telemetry instrument. Typography pairs **Bitter** for editorial route titles with **Commissioner** for clean UI scanning and **Source Code Pro** for tabular telemetry.

## Colors

The palette anchors on a bright ice-white canvas (`#F7FAFF`) and pure white cards (`#FFFFFF`) with vibrant cobalt blue (`#014AE5`) for primary navigation, active routes, and controls, paired with bright sky-cyan (`#0EA5E9` / `#006093`) for personal records and elevation highlights.

- **Primary:** Vibrant cobalt blue for primary actions, active navigation states, and selected route polylines.
- **Secondary / Accent:** Bright sky-cyan for personal best badges, peak elevation markers, and secondary highlights.
- **Surface tiers:** Crisp white (`surface-container-lowest`) cards over a bright cool-white ground (`surface`), separated by 1px hairline borders (`outline-variant`).

```yaml
colors:
  accent: "#0EA5E9"
  success: "#15803D"
  on-success: "#FFFFFF"
  warning: "#B86B11"
  on-warning: "#141414"
  light:
    primary: "#014AE5"
    on-primary: "#FFFFFF"
    primary-container: "#0039B5"
    on-primary-container: "#FFFFFF"
    secondary: "#006093"
    on-secondary: "#FFFFFF"
    secondary-container: "#CCE5FF"
    on-secondary-container: "#003351"
    tertiary: "#0F766E"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#CCFBF1"
    on-tertiary-container: "#134E4A"
    error: "#B41340"
    on-error: "#FFFFFF"
    error-container: "#FFDADC"
    on-error-container: "#67001F"
    background: "#F7FAFF"
    on-background: "#0F172A"
    surface: "#F7FAFF"
    surface-dim: "#DCE6F7"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF4FF"
    surface-container: "#E6EEFF"
    surface-container-high: "#DCE6FA"
    surface-container-highest: "#D1DDF5"
    on-surface: "#0F172A"
    surface-variant: "#DCE8FF"
    on-surface-variant: "#334155"
    outline: "#64748B"
    outline-variant: "#CBD5E1"
    inverse-surface: "#0F172A"
    inverse-on-surface: "#F1F5F9"
    inverse-primary: "#91A7FF"
  dark:
    primary: "#95AAFF"
    on-primary: "#00247D"
    primary-container: "#0C4DE8"
    on-primary-container: "#FFFFFF"
    secondary: "#51B0F6"
    on-secondary: "#002D47"
    secondary-container: "#006398"
    on-secondary-container: "#F4F8FF"
    tertiary: "#5EEAD4"
    on-tertiary: "#042F2E"
    tertiary-container: "#115E59"
    on-tertiary-container: "#CCFBF1"
    error: "#FF6E84"
    on-error: "#490013"
    error-container: "#A70138"
    on-error-container: "#FFB2B9"
    background: "#0B1120"
    on-background: "#E2E8F0"
    surface: "#0B1120"
    surface-dim: "#0B1120"
    surface-bright: "#1E293B"
    surface-container-lowest: "#070B14"
    surface-container-low: "#111827"
    surface-container: "#1E293B"
    surface-container-high: "#273549"
    surface-container-highest: "#334155"
    on-surface: "#E2E8F0"
    surface-variant: "#1E293B"
    on-surface-variant: "#CBD5E1"
    outline: "#94A3B8"
    outline-variant: "#334155"
    inverse-surface: "#F8FAFC"
    inverse-on-surface: "#1E293B"
    inverse-primary: "#014AE5"
```

## Typography

**Bitter** brings an editorial, field-journal authority to route names and page headlines. **Commissioner** handles all body copy, navigation, and labels with clean humanist legibility. **Source Code Pro** renders distances, elevation gain, coordinates, and split times with crisp tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Bitter"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Bitter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Bitter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Bitter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "Source Code Pro"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Built for desktop web browsers (`1280px+`) using a persistent `220px` left navigation rail and a fluid main workspace. The Adventure Map view uses a full-bleed map canvas with a crisp floating top stat bar and a right-hand route drawer. All spacing follows a strict `8px` base grid (`4px` half-step for micro-padding).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Waymark uses **flat tonal layers** and **low-contrast 1px hairline borders** (`outline-variant`). Avoid drop shadows, glassmorphism, or `backdrop-blur`—floating map overlays rely on crisp solid `surface-container-lowest` backgrounds with `1px` borders so topographic lines and telemetry remain razor-sharp.

## Shapes

Crisp, technical corners keep the interface feeling like a precision cartographic tool: `8px` (`DEFAULT`) for cards and panels, `12px` (`md`) for primary map overlays and dropzones, `4px` (`sm`) for chart bars and data tags, and `9999px` (`full`) for sport filter pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and immediate, never decorative. Interactive button and filter states settle in `100ms`, while route drawers and modal overlays enter with a controlled deceleration curve.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Quiet, factual, and encouraging without hype. No social jargon ("kudos", "followers", "feed", "compete").
- **Capitalisation:** Sentence case for all headings, navigation items, table headers, and button labels.
- **Button & Action Labels:** Clear verb-noun phrases (`Upload GPX`, `Export CSV`, `Filter routes`, `Inspect split`).
- **Numbers & Units:** Always use `tabular-nums` with `mono-*` tokens for distances (`114.2 km`), elevation (`+2,140 m`), duration (`5h 18m`), and dates (`Oct 14, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
