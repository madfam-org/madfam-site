---
name: madfam.io
description: The Garden Block, the corporate site's visual system, built on the home and the shell; the earlier style of the pages not yet moved is kept at the end
colors:
  ink: '#111111'
  sky: '#58326F'
  gold: '#EEBC15'
  gold-edge: '#C99A08'
  deep-forest: '#1B5322'
  grass: '#57A860'
  meadow: '#DCEFD9'
  lilac: '#E9DEF1'
  page: '#FFFFFF'
  panel: '#1F63AD'
typography:
  display:
    fontFamily: 'Amarante, Georgia, serif'
    fontSize: 'clamp(2.875rem, 1.9rem + 3.1vw, 5rem)'
    fontWeight: 400
    lineHeight: 1.04
  headline:
    fontFamily: 'Amarante, Georgia, serif'
    fontSize: 'clamp(2.125rem, 1.6rem + 2.2vw, 3.375rem)'
    fontWeight: 400
    lineHeight: 1.1
  title:
    fontFamily: 'Amarante, Georgia, serif'
    fontSize: '1.625rem'
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: 'Figtree, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.0625rem'
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: 'Figtree, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 700
    lineHeight: 1.2
rounded:
  sign: '8px'
  button: '10px'
spacing:
  gutter: 'clamp(1.25rem, 4vw, 3rem)'
  section: 'clamp(4rem, 8vw, 7rem)'
components:
  button:
    backgroundColor: '{colors.gold}'
    textColor: '{colors.ink}'
    rounded: '{rounded.button}'
    padding: '12px 24px 18px'
  sign:
    backgroundColor: '#FFFFFF'
    textColor: '{colors.ink}'
    rounded: '{rounded.sign}'
    padding: '6px 12px'
---

# Design System: madfam.io

> Boundary checkpoint (2026-12-20, madfam-site): public sink. It records colours, type and components already public in
> this repository. Policy: `internal-devops/docs/repo-boundary-contract.md`.
>
> **Status: DRAFT.** The first part records the Garden Block as built on the home page and on the shell (the
> navigation bar, the footer, the cookie notice, the booking dialog, and the 404, error and loading screens). The last
> section records the earlier style, which the other pages have until each is moved. Build no new page in the earlier
> style.

## Overview

**Creative North Star: "The Garden Block"** (Isometric Solarpunk Art Nouveau, the owner's choice, 2026-12-20). The owner
approved the look as built on the home, with its typefaces, palette and hexagonal tiles, the same day.

It grows from the mark: an isometric cube, whose outline is a hexagon, with the sun on its top face, thick rounded black
lines, and a purple and a green heart. The site is a piece of town seen from the same angle. The ground is hexagonal
tiles that join edge to edge, one thing stands on each tile, buildings are hexagonal, and roofs, domes, arches and
plants carry the Art Nouveau curve. Solar cells are part of the roofs and the flowers, not an ornament beside them.

Each section is one flat ground, edge to edge, in a colour of the mark or in a tint or shade of it. A black rule separates one
from the next. There are no cards, no shadows, no gradients and no emoji.

**Key Characteristics:**

- The drawing carries meaning: each house of the town is a route, and each joined group of tiles is one idea.
- Black, rounded outlines, heaviest on the ground and thinner on detail.
- Amarante for titles, Figtree for text.
- The same town by day and by night: after dark the windows light up and the glass glows.

## Colors

The mark's purple, green and yellow, used as whole grounds. They live in `apps/web/components/garden/garden.css`, once by
day and once by night, and are set on the page's body, so the shell and every page read the same ones. Signs stay white with black text in both, and so does the black text of the gold button, which is
`#EEBC15` by day and `#F2C242` by night.

| Ground      | Day       | Night     | Text on it, day / night | Contrast, day / night | Used for                               |
| ----------- | --------- | --------- | ----------------------- | --------------------- | -------------------------------------- |
| Sky         | `#58326F` | `#1D1330` | `#FFFFFF` / `#F6F0FB`   | 10.0 / 15.8           | The promise and the town               |
| Page        | `#FFFFFF` | `#130C20` | `#111111` / `#F6F0FB`   | 18.9 / 17.1           | Reading                                |
| Gold        | `#EEBC15` | `#3D2C05` | `#111111` / `#FFEEC2`   | 10.6 / 11.7           | What is in production, and the way out |
| Meadow      | `#DCEFD9` | `#10251A` | `#111111` / `#EAF6EC`   | 15.6 / 14.5           | The ecosystem                          |
| Lilac       | `#E9DEF1` | `#2A1C3D` | `#111111` / `#F6F0FB`   | 14.6 / 14.1           | Why MADFAM                             |
| Deep forest | `#1B5322` | `#0C1F12` | `#FFFFFF` / `#EAF6EC`   | 9.1 / 15.5            | The Maker Node                         |

**The Two Sets Rule.** `--garden-*` colours dress the page and `--g-*` colours dress the drawings. A drawing never uses a
typed colour, so one file serves both themes.

**The One Text Colour Rule.** Each ground has one text colour. There is no grey text.

**The Ground of the Route Rule.** A page opens on the ground of the route it belongs to. The catalogue, the platform
pages, Nauta, the value ladder and contact open on gold; programs, solutions, Co-Labs and the Maker Node on deep
forest; the ecosystem and impact on meadow; the company, careers and the legal pages on lilac; the 404 and error
screens on the page ground. Sky is the home's, and another page uses it at most once, for the band that carries its
heart. Two neighbouring sections never share a ground, and a page's last section, its way out, is gold unless its head
is.

**The No Button on Gold Rule.** By day the gold button is the gold ground's own colour, so on gold the way out is a
link.

**The Shell on the Page Ground Rule.** _(proposed; the owner chooses between this and the alternatives shown with the
change that built the shell.)_ The navigation bar and the footer stand on the page ground, with a black rule between
them and the page. The six grounds belong to the sections of a page, so the first colour a visitor sees is the page's
own.

## Typography

**Display Font:** Amarante, with Georgia behind it. **Body and Label Font:** Figtree, with the system sans behind it. Both
are self-hosted by `next/font` and load with every page.

### Hierarchy

- **Display** (Amarante 400, 2.875rem to 5rem, 1.04): the promise. Once per page.
- **Headline** (Amarante 400, 2.125rem to 3.375rem, 1.1): section titles.
- **Title** (Amarante 400, 1.625rem, 1.2): routes, platforms, groups, steps and pillars. The closing links are larger,
  1.5rem to 2.25rem.
- **Body** (Figtree 400, 1.0625rem, 1.6): paragraphs. Section introductions are 1.1875rem and held to 40rem wide; the
  promise's own paragraph grows to 1.375rem and is held to 34rem.
- **Label** (Figtree 700, 0.9375rem and up): signs, links, buttons and status. The navigation bar and its menus are set
  in it.

Amarante has one weight. Emphasis comes from size, never from a synthetic bold.

## Layout

One container, 80rem at most, with a gutter of 1.25rem to 3rem. A page is a column of sections, each one ground from
edge to edge, 4rem to 7rem of space above and below, and a 6px black rule between two sections. The navigation bar is
fixed and 5rem high, so the first section of a page starts 5rem lower.

Every page but the home opens with the same head: its title in Display, one paragraph and its links, beside one tile of
the garden. The tile stands to the right from 48rem and under the text on a phone. Long reading text is held to 44rem.

The shared parts are `apps/web/components/garden/garden.module.css`; a page's own stylesheet holds only what is its
own.

## Elevation

Flat. Depth comes from the drawing: a tile, a step or a button has a top and a front edge. Nothing casts a shadow.

## Components

- **Navigation bar** (`apps/web/components/Navbar.tsx`): the mark and the name in Amarante, four entries, the language, the day
  and night toggle, one text link and one button. Under 80rem the entries fold into a menu that opens below the bar and
  scrolls inside the window. The bar leaves when the page scrolls down and returns when it scrolls up or takes focus.
- **Menu:** a sign that hangs from the bar: white, black outline, 8px corners, black text by day and by night. The
  platforms' menu has one column for each layer, under a 3px rule. It opens by pointer, click or keyboard, and Escape
  closes it and returns focus to its entry. The language in use carries the status hexagon.
- **Footer** (`apps/web/components/Footer.tsx`): three bands separated by 3px rules: four columns of links, the name with the
  tagline and the social links, and the legal line with the legal links.
- **Cookie notice:** one sign at the foot of the window, with the button and a close control. It asks for nothing.
- **Dialog** (the booking calendar): the page ground with a black outline and 10px corners, a full sheet on a phone. Its
  title is Amarante. The calendar inside is Kalya's and receives the garden's colours by day or by night.
- **Page head** (`PageHead` in `apps/web/components/garden/PageHead.tsx`): the head described under Layout. A tile may carry a
  sign, as the houses of the town do, and the sign is read out after the head's text unless it only repeats the
  title. No label stands above a title.
- **Loading:** still bars in the text colour at 14%, where the title and the first list will be.
- **Field:** the page ground inside a 3px outline of its own text colour, 8px corners, 3rem high, with its label above
  it in Label. A mistake is said in words under the field, in bold, and the field's outline doubles; no colour says it.
  A placeholder is the one place where the text colour is thinned, to 72%.
- **Message:** what a form says back, inside a 3px outline with the status hexagon.
- **Choice:** one answer among a few, as an outlined label that turns gold with black text when it is the one taken.
- **Reading text and tables:** long text is set in Body with Title-size headings under a 3px rule; a table's rows are
  separated by 3px rules, and a wide table scrolls inside its own box.
- **The town** (`apps/web/components/home/GardenHomePage.tsx`): seven joined tiles and four houses. Each house is a link with its name on a sign.
  Under 64rem the town becomes four single tiles, two by two on a phone and four across on a tablet.
- **Joined tiles** (`GardenTiles` in `apps/web/components/garden/GardenArt.tsx`): any number of tiles on the hexagonal grid, as one drawing. Two
  tiles that share an edge sit 1.5 radii apart across and half a radius apart down.
- **Button:** gold, black outline, a darker front edge 6px deep, 10px corners. One per section at most. The bar's and
  the notice's are the same button, 2.75rem high.
- **Text link:** bold and underlined. The four routes' links and the closing links add an arrow. A platform's name links to
  its own site and is underlined.
- **Sign:** white, black outline, 8px corners. It names what it hangs on.
- **Service label:** a 2px line in the text colour with 8px corners. It is not a control.
- **Status:** a small hexagon and the site's word for the registry's lifecycle. Never colour alone.
- **Lists with rules:** items separated by 3px lines in the text colour, in place of cards.
- **Titled items:** values, pillars and ways of working as a title in Title with one paragraph, two to a row from
  40rem.
- **Closing links:** the way out of a page: its links in Amarante at 1.5rem to 2.25rem, between 3px rules, each with
  an arrow.
- **Product item** (the catalogue, the index of platforms): a product's name as the item's heading, its status, its
  labels, one paragraph, a plain list of features and its links, under a 3px rule. The name is the link, 2.75rem
  high; an item is never one whole link. A product's status always comes from
  `apps/web/components/ecosystem/LifecycleBadge.tsx`.
- **Table:** real table markup with 3px rules and no fills. The column that is the page's own subject is bold.
  Under 40rem the rows become a stacked list.
- **Disclosure:** the browser's own `details` between 3px rules, with a summary at least 2.75rem high. It opens
  without motion.
- **Preview:** a product's mock screen is one large sign: white, black outline, black text, by day and by night. Its
  rows are separated by rules, one thing in it is gold, a chart is black bars or a 3px black line, and code and
  commands are monospace, the only place monospace is used. Nothing in it moves unless the visitor moves it.
- **Progress:** an outlined track with a solid fill in the text colour. It stands still.
- **Price:** bold, in the text colour, and only on the value ladder, from the registry.
- **Sequence:** steps that happen in order are an ordered list with rules, numbered by a counter. Where the order
  carries no meaning the list has no numbers.
- **Questions:** each question is a disclosure; opening one closes the others where the browser supports it.
- **Goal:** a development goal is a label with its number and its name. It has no colour of its own.
- **Form beside its aside:** from 64rem the form takes seven parts and the other ways to reach us five; on a phone
  the form comes first.
- **Code to scan:** a QR code stands on a white sign with a black outline, by day and by night, because a code needs
  its light ground.
- **Email** (`packages/email/src/garden.ts`): a mail client loads no web font and no drawing, so titles fall back
  to Georgia and text to the system sans. The page is white, rules are black, links are black and bold, and the
  button is gold with a black outline.

**Drawings.** `apps/web/scripts/garden/draw.mjs` draws them and `pnpm garden` writes `apps/web/public/images/garden.svg`. A test
fails when the two disagree, or when a drawing uses a colour that one of the themes lacks.

**Focus.** A 3px ring in the ground's text colour, 5px away from the link. On the town, where the ground is a drawing, the
ring goes on the sign: white between two dark lines, with the sign in gold.

**Motion.** A house rises 6px under the pointer, and the navigation bar slides out and back with the scroll, both only
for visitors who accept motion; otherwise the bar switches at once. Nothing moves by itself and nothing waits for
motion to appear: menus, the notice and the dialog appear in place, and a loading mark stands still.

## Do's and Don'ts

### Do:

- **Do** draw a new thing on a hexagonal tile, from the same angle, with the helpers in `apps/web/scripts/garden/draw.mjs`.
- **Do** let a drawing say what its text says, hide it from assistive technology, and write the text anyway.
- **Do** check every change by day and by night, at 1440 px and 390 px, in Spanish, English and Portuguese.
- **Do** take names, counts and status from the registry.
- **Do** keep the gates as they are: the accessibility matrix, the Lighthouse accessibility score and the bundle-size
  budget block a change; the Lighthouse performance score warns.

### Don't:

- **Don't** use square tiles, cards, drop shadows, gradients, glows, blur or emoji in the garden block.
- **Don't** put a label above a title. A name that belongs to a drawing goes on a sign on that drawing.
- **Don't** put a product's house in the town. The houses are the four routes.
- **Don't** set long text in Amarante.
- **Don't** raise the accessibility baseline to make a check pass.

## The earlier style

Every page except the home still has it, between a navigation bar and a footer that no longer do. A small change to one
of those pages follows what is described here. A page changes style whole, never in parts.

### Colors

Two palettes are in use: the mark's, and a brighter set the interface calls its legacy creative colours.

#### Primary

- **Obsidian** (`#0A0E27`): dark heroes, body text on light, and the page ground in dark. Some dark bands use Tailwind's
  neutral-900 or gray-950 in its place.
- **Leaf** (`#6BCB77`): the interface's main accent. Dots, borders, glows, buttons and small text.

#### Secondary

- **Lavender** (`#9B59B6`): the focus ring, the second stop of the gradient, some links and buttons.

#### Tertiary

- **Sun** (`#FFD93D`): the third stop of the gradient, small accents on dark.

#### Neutral

- **Pearl** (`#FAFAFA`) and white grounds, with Tailwind's grey scales for secondary text and borders.
- **The mark's colours** (`#2C8136`, `#58326F`, `#EEBC15`): declared as `--logo-*` and used by few elements besides the
  logo.

#### Measured contrast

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

### Typography

**Display, Body and Label Font:** the system sans stack. The garden's typefaces load with every page, and a page in the
earlier style does not use them.

#### Hierarchy

- **Display** (700, 2.25rem to 4.5rem, -0.025em where the shared heading component sets it): page titles.
- **Headline** (700, 1.875rem to 2.25rem): section titles.
- **Title** (600 to 700, 1.125rem to 1.25rem): card and item titles.
- **Body** (400, 1rem to 1.25rem): paragraphs, held to 42rem to 56rem wide.
- **Label** (500 to 600, 0.625rem to 0.875rem): badges and metadata.

### Layout

One centred container, 80rem at most, with gutters of 1rem, 1.5rem and 2rem as the screen grows. Reading blocks are held
to 42rem to 56rem and grids to 64rem or 72rem. Most sections have 4rem to 6rem of space above and below. Breakpoints are
Tailwind's defaults; the accessibility matrix measures 1440 px and 390 px.

### Elevation & Depth

Most cards have a thin border or a light shadow, with a stronger shadow on hover. A larger one appears on the contact
card. Dark bands get depth from blurred circles of leaf, lavender and sun at
low opacity.

### Shapes

Buttons and inputs 8px, cards 12px to 16px, some panels 24px, badges fully round.

### Components

- **Buttons:** `apps/web/components/ui/Button.tsx` offers blue, grey, outline, ghost, a blue-to-purple gradient, red and green.
  Pages add their own in black, leaf, lavender and a leaf-to-lavender gradient.
- **Badges** (`apps/web/components/corporate/Badge.tsx`): fully round, 0.75rem, grey, amber or blue.
- **Cards** (`apps/web/components/ui/Card.tsx`, `components/corporate/*`): white or grey-900 with 12px corners. The shared card has
  a shadow by default and a border only in one variant; the corporate cards have a border.
- **Forms** (`apps/web/components/LeadForm.tsx`): labelled fields, inline errors, and a status message announced to screen readers.
- **Hero decoration** (`apps/web/components/ui/BrandParticles.tsx`): dots placed at random, which do not move.
- **Product accents** (`apps/web/lib/data/platforms.presentation.ts`): one colour per product, kept by hand in this repository,
  used on cards, icons, glows and comparison tables.
