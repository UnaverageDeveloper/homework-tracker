---
name: "StudyFlow"
description: "A bright, warm-paper homework tracker design system inspired by Things 3 and Todoist, pairing crisp geometric typography with calm tactile surfaces and pastel subject coding."
stitch_project_id: "5126011666560572177"
stitch_project_title: "Modern Homework Tracker"
---

## Overview

StudyFlow is designed for high school and AP students managing daily assignments, labs, and essays without visual noise. Inspired by the calm clarity of Things 3 and the snappy task-first utility of Todoist, the interface uses a warm off-white paper canvas, crisp 1px hairline borders, and flat tonal elevation so the student's eye goes straight to what is due next.

Color is used with restraint: warm burnt terracotta anchors primary actions, soft red-tinted cards immediately surface overdue work, and pastel subject badges distinguish Math, Science, and English at a glance.

## Colors

The palette pairs a warm editorial paper ground (`#FAF9F6`) with pure white task cards (`#FFFFFF`) and a saturated burnt terracotta primary (`#9B2F00` for AA-compliant white text, `#C2410C` for hover/containers). Overdue tasks use a soft rose tint (`#FEF2F2`) with a crisp coral border (`#FECACA`) and deep crimson ink (`#991B1B`). Subject badges use distinct, accessible pastel containers paired with deep matching text.

```yaml
colors:
  accent: "#F59E0B"
  on-accent: "#1C1917"
  subject-math: "#DBEAFE"
  on-subject-math: "#1E40AF"
  subject-science: "#DCFCE7"
  on-subject-science: "#166534"
  subject-english: "#F3E8FF"
  on-subject-english: "#6B21A8"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  light:
    primary: "#9B2F00"
    on-primary: "#FFFFFF"
    primary-container: "#C2410C"
    on-primary-container: "#FFECE7"
    secondary: "#924A31"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDBD0"
    on-secondary-container: "#581E08"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#991B1B"
    overdue-border: "#FECACA"
    surface: "#FAF9F6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F2ED"
    surface-container: "#ECE9E2"
    surface-container-high: "#E4E0D8"
    on-surface: "#1C1917"
    on-surface-variant: "#57534E"
    outline: "#78716C"
    outline-variant: "#E7E5E4"
  dark:
    primary: "#FFB59D"
    on-primary: "#5D1800"
    primary-container: "#C2410C"
    on-primary-container: "#FFECE7"
    secondary: "#FFB59D"
    on-secondary: "#581E08"
    secondary-container: "#75331C"
    on-secondary-container: "#FFDBD0"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#450A0A"
    on-error-container: "#FECACA"
    overdue-border: "#7F1D1D"
    surface: "#1C1917"
    surface-container-lowest: "#141210"
    surface-container-low: "#24201D"
    surface-container: "#2D2824"
    surface-container-high: "#38322D"
    on-surface: "#F5F5F4"
    on-surface-variant: "#D6D3D1"
    outline: "#A8A29E"
    outline-variant: "#44403C"
```

## Typography

StudyFlow pairs **Space Grotesk** for sharp, geometric date headers and section titles with **Instrument Sans** for clean, highly legible assignment titles and metadata, and **Space Mono** for tabular due times and counts (`font-variant-numeric: tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.3px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a fluid single-column mobile grid (`max-w-md mx-auto`) with a 16px page margin and a strict 4px/8px spacing rhythm. A sticky top header anchors today's date and the horizontal scrollable filter pill strip, while a floating bottom dock holds the prominent `+ Add Homework` pill button with matching bottom padding on the task list so no card is ever obscured.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

StudyFlow follows a **Tactile Paper** elevation strategy: surfaces step cleanly from warm paper (`surface`) to crisp white cards (`surface-container-lowest`) separated by 1px hairline borders (`outline-variant`) rather than heavy drop shadows. Only the floating `+ Add Homework` pill button and modal sheet use subtle ambient elevation to separate from scrolling tasks.

## Shapes

Task cards use a crisp `12px` (`rounded-md`) corner radius with `1px` borders. Filter pills, subject badges, circular task checkboxes, and the `+ Add Homework` CTA use `9999px` (`rounded-full`) pill geometry for a friendly, tappable feel.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and immediate, matching the tactile satisfaction of checking off a task in Things 3. Checkbox completions and filter pill transitions resolve in `120ms` (`ease-out`), while modal sheets enter with a smooth deceleration curve in `220ms` (`cubic-bezier(0.2, 0, 0, 1)`). Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 120ms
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

Copy is concise, encouraging, and student-focused. Headings and buttons use sentence case (`Add homework`, `Due today`, `All caught up`). Assignment titles lead with the concrete deliverable (`AP Calc Ch. 4 Problem Set`, `Bio Lab: Enzyme Kinetics`, `Hamlet Act III Essay Outline`) rather than vague verbs. Dates use clear relative labels (`Yesterday`, `Today`, `Fri, Dec 4`).

## Stitch Screens & React Implementation Mapping

- **Stitch Screens** (Project `Modern Homework Tracker`):
  - `Homework Tracker` (`screens/node_13757237932819391158`) — Sticky warm-paper header with weekday, date headline, mono summary pill, horizontal filter pills (`All`, `Overdue`, `Today`, `Upcoming`, `Done`), card list, empty state, and floating bottom `+ Add Homework` pill dock.
  - `Add Homework Modal` (`screens/node_1024307573750249764`) — Bottom/centered `rounded-xl` modal sheet with title input, pastel subject radiogroup, quick due-date chips + date input, optional notes input, and full-width `Save assignment` terracotta pill CTA.
- **React Components**:
  - Tokens & utilities: `src/index.css` & `index.html`
  - Shell, sticky header, filter strip, empty state, floating dock: `src/App.jsx`
  - Standard, overdue, and completed cards + subject pills: `src/components/TaskCard.jsx` & `src/subjects.js`
  - Quick-add modal sheet: `src/components/AddTaskSheet.jsx`
  - Date helpers & `localStorage` persistence: `src/dates.js` & `src/useTasks.js`
