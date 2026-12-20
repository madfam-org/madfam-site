# Product

<!-- impeccable:product-schema 1 -->

> Boundary checkpoint (2026-12-20, madfam-site): public sink. Public product truth for the corporate site: audiences,
> jobs and constraints. Rulings are named by id only; their rationale lives in the private `internal-devops` repo.
> Policy: `internal-devops/docs/repo-boundary-contract.md`.
>
> **Status: DRAFT for the owner's review.** Written from the approved copy and the rulings in force. A passage marked
> _(proposed)_ or _(inferred)_ has not been confirmed by a person.

## Platform

web

## Users

People arrive at madfam.io for one of four reasons, and the home page offers a route for each (ruling R58). The question
the site puts to them is what brings them here, not who they are.

- **Use a platform.** A tool that is ready today, reached without booking a call.
- **Build with MADFAM.** A company that needs more than a tool: strategy, a pilot and scale.
- **Join the ecosystem.** Makers and community.
- **Partner, invest or write about us.** People who want to know who MADFAM is and how it works.

What each group weighs before acting is not recorded here, because nobody has confirmed it yet.

## Product Purpose

madfam.io is the company's site. It says what Innovaciones MADFAM is, what it believes and what it operates, and it sends
each visitor to the right next place: a product's own site, a conversation, the community or the company page.

_(proposed)_ It works when a visitor can say who MADFAM is after one screen and leaves by the route that fits.

## Positioning

A Mexican studio that builds and operates an ecosystem of connected platforms, on infrastructure it runs itself, for
creators, makers and businesses in Latin America.

The promise is the only tagline (ruling R55): «Tecnología que devuelve más de lo que toma.» _De bits a átomos_ belongs to
the Maker Node.

## Operating Context

- Read in Spanish, English and Portuguese. Spanish is the source; the other two follow its meaning.
- Products have their own sites. This one links out to them, and aims not to describe them a second time; nine still
  have a detail page here.
- Discovery calls are booked on Kalya, inside the page. The contact form stores the message for a person to answer.

## Capabilities and Constraints

**Facts come from the registry.** Product names, lifecycle, domains, licences and counts are generated from the vendored
projection (`apps/web/lib/data/projection.public.json`). Copy and code must not retype them. Some older copy still does.

**Standing rules for every page** (ruled; not all of them are built yet)

- The home has one route model, the four routes, and no second set of paths (R58).
- Catalogue groups are named for what they help a person do: Crear, Vender y operar, Cumplir, Infraestructura. Badges
  come from lifecycle: En producción, Beta, Próximamente, Disponible — servicio degradado (R59).
- The company page carries a story, the polyglot house and the values, and no mission or vision statement (R60).
- Prices appear only on the value ladder, and only when the registry ratifies them (R9, R25).
- No licence is named by hand; the share of platforms that publish their code is computed (R57).
- No sign-in (R42), and no public phone line (R47).

**Technical:** Next.js (App Router), next-intl, Tailwind CSS v4 with tokens in `apps/web/app/globals.css` and the garden
block's in `apps/web/components/home/garden.css`, a nonce-based content security policy, deployed on Enclii.

**Open, and not to be filled in by an agent**

- The typefaces and palette as the home uses them, until the owner approves that page; see `DESIGN.md`.
- Which catalogue group each product belongs to: the registry does not record it yet.

## Brand Commitments

- **Name:** Innovaciones MADFAM in prose, MADFAM in capitals as the short form. The legal line is Innovaciones MADFAM
  S.A.S. de C.V. · Cuernavaca, Morelos, México.
- **Voice, as the site already speaks:** «tú», plain words, facts over adjectives. If something is beta, it says beta.
- **Values** (ruled; on the company page once its change lands): Devolver más de lo que tomamos · La verdad como puerta
  de salida · Abierto por defecto · Hecho en México, sin asterisco.
- **The polyglot house:** product names come from Spanish, Nahuatl, Sanskrit, Latin and Persian, each chosen for its
  product.
- **Solarpunk** is public vocabulary (R100). The chosen look is Isometric Solarpunk Art Nouveau, a garden block on
  hexagonal tiles (the owner's choice, 2026-12-20). The home is the first page built in it; see `DESIGN.md`.
- **Mark:** `apps/web/public/assets/brand/madfam-logo.svg`, in green, purple and yellow with a neutral grey.

## Evidence on Hand

- The registry projection: which products exist, which are in production, which publish their code.
- Public repositories in the `madfam-org` GitHub organisation.
- The products themselves, on their own sites.

**What this site does not publish, and nobody may invent:** client names, logos, testimonials or case studies (R85);
client or user counts; measured impact figures; team profiles beyond the contact cards; a founding year.

## Product Principles

_(proposed, for the owner to keep, change or strike)_

1. The company first, the catalogue second.
2. Say only what can be defended. A claim without a source comes out.
3. Ask the visitor to choose once per page.
4. Send people onward: to the right product's own site, or to a person.

## Accessibility & Inclusion

- The target is WCAG 2.2 level AA, in all three languages and in light and dark.
- `apps/web/e2e/accessibility-matrix.spec.ts` blocks any new serious or critical finding on the main Spanish routes
  and the English home, in light and dark, at two widths. It covers no Portuguese route. Its baseline may only shrink.
- Required of new work, and not proven by a check today: every control works from the keyboard, motion respects the
  visitor's setting, and nothing is said by colour alone.
