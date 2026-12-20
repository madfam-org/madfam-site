---
name: madfam.io
description: The visual system of the corporate site as built today; the chosen direction is the Garden Block
colors:
  obsidian: '#0A0E27'
  pearl: '#FAFAFA'
  white: '#FFFFFF'
  leaf: '#6BCB77'
  lavender: '#9B59B6'
  sun: '#FFD93D'
  logo-green: '#2C8136'
  logo-purple: '#58326F'
  logo-yellow: '#EEBC15'
typography:
  display:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '3.75rem'
    fontWeight: 700
    letterSpacing: '-0.025em'
  headline:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '2.25rem'
    fontWeight: 700
    letterSpacing: '-0.025em'
  title:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 700
  body:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
rounded:
  lg: '8px'
  xl: '12px'
  2xl: '16px'
  3xl: '24px'
  full: '9999px'
spacing:
  gutter: '16px'
  card: '24px'
  section: '64px'
  section-lg: '96px'
---

# Design System: madfam.io

> Boundary checkpoint (2026-12-20, madfam-site): public sink. It records colours, type and components already public in
> this repository. Policy: `internal-devops/docs/repo-boundary-contract.md`.
>
> **Status: DRAFT. It records what is built today.** The owner chose the direction for what comes next on 2026-12-20:
> **Isometric Solarpunk Art Nouveau**, as a garden block on hexagonal tiles. Nothing is built in it yet. Until the first
> page is, use this file to keep small changes consistent with the site, and build no new page from it. It is rewritten
> when that page is finished.

## Overview

**Creative North Star: "The Garden Block"** (Isometric Solarpunk Art Nouveau, chosen 2026-12-20, not built yet).

What is decided is the style, the garden block and the **hexagonal** tiles, seen in isometric view. It grows from the
mark: an isometric cube, whose outline is a hexagon, with the sun on its top face, MADFAM written across its two sides,
thick rounded black lines, and a purple and a green heart.

The rest comes from the sketch he chose and is confirmed or changed when the first page is designed: one building to a
tile, hexagonal buildings, arches and domes, solar cells as part of the roofs and plants, titles in Amarante, text in
Figtree, and the mark's own colours.

Today the home opens on a full-height near-black hero with scattered dots, blurred glows and a three-colour gradient across the
headline. Below it, white and pale-grey bands hold grids of rounded cards, most with an emoji as the icon. The other
pages use the same bands and cards, with a light hero or a dark one.

**Key Characteristics:**

- Near-black heroes on some pages, light bodies, alternating white and pale-grey bands.
- Three bright accents (leaf, lavender, sun) that differ from the mark's own green, purple and yellow.
- The system typeface everywhere; no web font is loaded.
- Light and dark themes that follow the system and can be set by hand.

## Colors

Two palettes are in use: the mark's, and a brighter set the interface calls its legacy creative colours.

### Primary

- **Obsidian** (`#0A0E27`): dark heroes, body text on light, and the page ground in dark. Some dark bands use Tailwind's
  neutral-900 or gray-950 in its place.
- **Leaf** (`#6BCB77`): the interface's main accent. Dots, borders, glows, buttons and small text.

### Secondary

- **Lavender** (`#9B59B6`): the focus ring, the second stop of the gradient, some links and buttons.

### Tertiary

- **Sun** (`#FFD93D`): the third stop of the gradient, small accents on dark.

### Neutral

- **Pearl** (`#FAFAFA`) and white grounds, with Tailwind's grey scales for secondary text and borders.
- **The mark's colours** (`#2C8136`, `#58326F`, `#EEBC15`): declared as `--logo-*` and used by few elements besides the
  logo.

### Measured contrast

| Colour           | On white | On pearl | On obsidian |
| ---------------- | -------- | -------- | ----------- |
| Leaf             | 2.0:1    | 1.9:1    | 9.4:1       |
| Lavender         | 4.67:1   | 4.47:1   | 4.07:1      |
| Sun              | 1.4:1    | 1.3:1    | 13.8:1      |
| The mark's green | 4.9:1    | 4.7:1    | 3.9:1       |

**The Leaf on Light Rule.** Leaf must not carry text on a light surface or sit under white text: it measures 2.0:1
against white and body text needs 4.5:1. On white or pearl, the mark's green or obsidian text does
that job; on a tinted surface the green has to be a step darker. Lavender falls just short of
4.5:1 on pearl and on obsidian, so there it is for large text only.

## Typography

**Display, Body and Label Font:** the system sans stack. No web font is loaded; the comment in
`apps/web/app/layout.tsx` says why.

### Hierarchy

- **Display** (700, 2.25rem to 4.5rem, -0.025em where the shared heading component sets it): page titles.
- **Headline** (700, 1.875rem to 2.25rem): section titles.
- **Title** (600 to 700, 1.125rem to 1.25rem): card and item titles.
- **Body** (400, 1rem to 1.25rem): paragraphs, held to 42rem to 56rem wide.
- **Label** (500 to 600, 0.625rem to 0.875rem): badges and metadata.

## Layout

One centred container, 80rem at most, with gutters of 1rem, 1.5rem and 2rem as the screen grows. Reading blocks are held
to 42rem to 56rem and grids to 64rem or 72rem. Most sections have 4rem to 6rem of space above and below. Breakpoints are
Tailwind's defaults; the accessibility matrix measures 1440 px and 390 px.

## Elevation & Depth

Most cards have a thin border or a light shadow, with a stronger shadow on hover. Larger shadows appear on the contact
card, the home's route cards and the hero button. Dark bands get depth from blurred circles of leaf, lavender and sun at
low opacity.

## Shapes

Buttons and inputs 8px, cards 12px to 16px, some panels 24px, badges fully round.

## Components

- **Buttons:** `components/ui/Button.tsx` offers blue, grey, outline, ghost, a blue-to-purple gradient, red and green.
  Pages add their own in black, leaf, lavender and a leaf-to-lavender gradient.
- **Badges** (`components/corporate/Badge.tsx`): fully round, 0.75rem, grey, amber or blue.
- **Cards** (`components/ui/Card.tsx`, `components/corporate/*`): white or grey-900 with 12px corners. The shared card has
  a shadow by default and a border only in one variant; the corporate cards have a border.
- **Navigation** (`components/Navbar.tsx`): fixed and solid, hides when scrolling down, with two dropdowns that open by
  pointer or keyboard.
- **Forms** (`components/LeadForm.tsx`): labelled fields, inline errors, and a status message announced to screen readers.
- **Hero decoration** (`components/ui/BrandParticles.tsx`, `AnimatedLogo.tsx`): dots placed at random, which do not move,
  and three concentric circles with an M, which pulse. A pulsing glow and a bouncing scroll cue do move, and both stop under reduced motion.
- **Product accents** (`lib/data/platforms.presentation.ts`): one colour per product, kept by hand in this repository,
  used on cards, icons, glows and comparison tables.

## Do's and Don'ts

### Do:

- **Do** put tokens in the `@theme` block of `apps/web/app/globals.css`. `tailwind.config.ts` is not read.
- **Do** check every change in light and dark, at 1440 px and 390 px, in Spanish, English and Portuguese.
- **Do** keep text at 4.5:1 or better, and large text at 3:1 or better, on the surface it sits on.
- **Do** keep the gates as they are: the accessibility matrix, the Lighthouse accessibility score and the bundle-size budget
  block a change; the Lighthouse performance score warns.

### Don't:

- **Don't** mix the two: a small change follows what is built, and the garden block arrives with its first whole page.
- **Don't** raise the accessibility baseline to make a check pass.
