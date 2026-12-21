---
name: madfam.io
description: The Garden Block, the corporate site's visual system, on every page of madfam.io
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
> **Status: DRAFT.** It records the Garden Block as built on every page: the home, the shell (the navigation bar, the
> footer, the cookie notice, the booking dialog, and the 404, error and loading screens) and each page family. The
> style the site had before is gone from the code; do not bring a part of it back.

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
