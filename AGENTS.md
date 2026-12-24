# Madfam Site Agent Operating Guide

> [!IMPORTANT]
> Routine production operations must use Enclii web, API, or CLI. Treat raw
> `kubectl`, `helm`, SSH, provider CLI/API, `docker exec`, and direct container
> access as platform bootstrap or documented break-glass only, and record any
> missing Enclii adapter gap.

<!-- MADFAM-AGENTS-CANONICAL v1 -->

> Last Updated: 2026-12-24

This is the canonical instruction file for Claude, Codex, and any other LLM
agent working in this repository. `CLAUDE.md` is kept only as a compatibility
redirect and should not become the source of truth again.

## Required operating doctrine

- Read this file before making repo changes.
- Prefer existing repo conventions, scripts, and docs over introducing new
  patterns.
- Preserve user work and never revert unrelated changes.
- Treat production operations as Enclii-first: use Enclii web, API, or CLI for
  provisioning, deployment, observability, domains, secrets, provider
  operations, scaling, rollback, and remediation.
- Use direct `kubectl`, `helm`, SSH, provider CLIs/APIs, `docker exec`, or
  direct container access only for platform bootstrap or documented break-glass
  emergencies when Enclii is unavailable or lacks an implemented adapter.
- Record any missing Enclii adapter gap instead of normalizing raw production
  access in docs or runbooks.
- Keep environment examples placeholder-only. Do not add live credentials,
  base64-encoded secrets, token-shaped examples, or production webhook URLs to
  docs, templates, workflow logs, issues, PRs, or LLM chat.

## Repo entrypoints

- `README.md`
- `PRODUCT.md` (who the site serves and what it must say; draft)
- `DESIGN.md` (the visual system as built, and the chosen direction; draft)
- `ECOSYSTEM.md`
- `docs/`
- `infra/`
- `.github/workflows/`

## LLM context files

- `llms.txt` is the compact context index.
- `llms-full.txt` is the durable full-context map and operating contract.
- `AGENTS.md` is canonical for agent instructions.
- `CLAUDE.md` redirects here for Claude compatibility.

## Repo-boundary contract

> Boundary checkpoint (2026-09-04, madfam-site): this section states lane
> membership and the banned classes by name. It contains no values, no
> identities and no operational detail. Policy:
> `internal-devops/docs/repo-boundary-contract.md`.

- `internal-devops` is the private canonical source for production topology,
  node identity, capacity, costs, secrets, incident evidence, client
  engagements, and operational runbooks. It is **Lane A**.
- `solarpunk-foundry` is the designated **public ecosystem contract repo**
  (Lane B), and is **permanently public** by owner statement (2026-09-04). The
  canonical cross-repo ecosystem map lives there, not here.
- **This repo is Lane C: the public corporate site.** Its job is marketing
  surface, public product copy, and the code that renders them. Keep sensitive
  operational, pricing, client and audit context out.
- Use redacted summaries and canonical links when cross-referencing private
  context. Never copy Vault paths, secret names with retrieval detail, or raw
  break-glass `kubectl`/SSH procedures into this repo, with the one exception
  below.
- **Value-free secret mappings (owner ruling, 2026-11-15).** A Kubernetes
  ExternalSecret manifest under `k8s/production/` may name the secret store,
  the store path and the property it maps, because this repo's deploy syncs
  only that directory and the platform's rules require a product's mappings to
  live in the product's own repo. Such a manifest must never hold a value, a
  token, a retrieval command or an operator procedure, and every one carries
  the boundary-checkpoint comment. Everything else in this section stands.
- If uncertain, place the detail in `internal-devops` and keep a short pointer
  here.
- Any public doc carrying ecosystem context must include one short boundary note
  with a canonical link target.

**Never publish from this repo:** node hostnames, any public IP, hardware model
numbers or capacity figures, the Cloudflare tunnel identifier, cost ledgers,
internal hourly rates, revenue or ROI projections, Vault paths or secret names
with retrieval detail (other than the value-free mappings allowed above),
incident diagnoses and evidence trails, client identities
or engagement detail, operator local paths.

**Already public and stays public:** the topology _shape_ — a 4-node bare-metal
k3s cluster (one control plane, one worker, two CI builders), ingress through a
single Cloudflare Tunnel with zero exposed node ports, Longhorn CSI block
storage, Cloudflare R2 object storage, ArgoCD GitOps with self-heal.

The public checklist is [`docs/PUBLIC_REPO_BOUNDARY.md`](docs/PUBLIC_REPO_BOUNDARY.md).
Two CI guards enforce part of it — `scripts/public-hygiene-check.sh` and
`scripts/boundary-checkpoint-check.sh`, both run by
`.github/workflows/public-hygiene.yml`. Read their `classes_skipped=` and
`source=` lines: a green run is not proof a change is boundary-clean, and the
node-identity class is deliberately not expressed in a public script.

## Canonical sources and standing rulings (2026-09-23)

> Boundary checkpoint (2026-09-23, madfam-site): rulings are named by id only;
> their rationale and evidence live in the private `internal-devops` repo.

- **Product facts come from the registry, never from prose.** The vendored
  public projection (`apps/web/lib/data/projection.public.json`) is the source
  of truth for which products exist, their front doors, licences, lifecycle and
  commerce tiers. `platforms.generated.ts` is generated from it; the catalog is
  every customer-facing product whose lifecycle is live, beta or degraded (R32).
- **Prices** appear only on the value-ladder surface and only when the
  registry ratifies them (R9/R25). Never hand-type a price, never `TBD`, no
  infrastructure cost lines (R13). The ecosystem membership has no price or
  entitlement until it exists in the registry and Dhanam (R29) — waitlist only.
- **Nauta's front door is nauta.quest** (R30/R31). `/[locale]/nauta` is a short
  corporate summary whose canonical URL is `https://nauta.quest/`.
- **Legal entity:** Innovaciones MADFAM S.A.S. de C.V., Cuernavaca, Morelos
  (R37/R47). No public phone line; mailboxes only once provisioned; legal text
  is reviewed by counsel before it changes substantively.
- **No sign-in on madfam.io.** The ecosystem login is Janua; nothing here may
  verify a Janua token with a shared HS256 secret (R42).
- **AI crawlers** are allowed on this public landing (R40); `app/robots.ts` is
  the only robots source. As of 2026-11-26 `app/robots.ts` allows the R40 AI
  crawlers, but the site's Cloudflare edge answers them 403, `/llms.txt`
  included, so they cannot read this site.
- **Analytics** must be self-hosted, first-party and cookieless, never a cloud
  fallback (R41, as amended 2026-11-12). The engine is self-hosted Umami: its
  staging check passed on 2026-12-24. The site reaches it only through its own
  origin: `apps/web/lib/visits.ts` and the two routes under
  `apps/web/app/api/visits` serve the script and pass page views and a closed
  list of named steps on, so the content security policy names no analytics
  host. It has counted visits since 2026-12-24, on the owner's word:
  `.github/workflows/deploy-web.yml` passes `NEXT_PUBLIC_UMAMI_WEBSITE_ID` from
  the repository variable `UMAMI_WEBSITE_ID`, and with it empty
  `app/layout.tsx` renders no script. The privacy notice (2.2, 2.3), the cookie
  policy and the banner describe the count exactly: a change to what the site
  sends or stores needs the notice changed with it, and that is the owner's
  ruling. Only the steps listed in `lib/visits.ts` are ever sent; add a name
  there and in `packages/analytics` together, never free text or a personal
  datum. Sent today: a contact button pressed (any link to the contact page,
  `lib/contact-step.ts`), a form started, a lead sent and a booking made.
- **Retired names never render:** PENNY (→ Selva), SPARK, Primavera3D (→
  Primavera Maker Node), penny.onl, forgesight.quest (Forgesight is
  `forgesight.app`), Showtech, the "business units" / "AI consultancy" framing.

## Re-vendoring the registry projection

1. Take `ecosystem/registry/projection.public.json` from `internal-devops` at a
   merged commit and copy it **byte-identical** to
   `apps/web/lib/data/projection.public.json` (it is in `.prettierignore`; the
   freshness hash depends on the exact bytes).
2. `pnpm generate:platforms` (rewrites `platforms.generated.ts` and the three
   `platforms.registry.json` bundles), then `pnpm check:platforms` and
   `pnpm test:scripts`.
3. For a new live/beta/degraded product, add an overlay entry in
   `platforms.presentation.ts` and its copy (tagline, value prop, features,
   CTAs) under the registry slug in `platforms.json` ×3 — no prices, no counts.
4. Open a PR that names the registry sha and the projection sha256.

The weekly **Registry Freshness** workflow compares this copy with the
foundry's public copy and opens an issue when this site falls behind.

## SEO / GEO checklist (P2)

- `<html lang>` follows the request locale; every page under `[locale]` gets a
  self canonical `https://madfam.io/{locale}{path}` plus es/en/pt/x-default
  alternates (the `[locale]` layout default; a page may override, as `/nauta`
  does). Links use real route segments (`getLocalizedUrl`).
- Every indexable page has a title and description (`routeMetadata()` + the
  `seo.*` block of the pages bundle, or its own `generateMetadata`).
- The sitemap is generated (`generateSitemapData` × locales): no `#fragment`
  URLs, no redirecting URLs, no page whose canonical lives elsewhere.
- `/llms.txt` and `/llms-full.txt` are generated from the registry projection.
- JSON-LD comes from `lib/structured-data.ts` and is validated in CI; it never
  carries offers or prices.
- Above the fold, say what it is, who it is for and how to start; put prices
  only where the ruling allows.
- State on 2026-12-24: AI crawlers are refused at the edge, and visits are
  counted by the site's own self-hosted engine (see "Canonical sources and standing rulings" above and "Commercial
  pipeline state" below).

## CRM lead intake (durable, 2026-11-20)

- `/api/leads` stores the `Lead` row, then starts `captureLeadForCrm`
  (`apps/web/lib/crm-lead-outbox.ts`) without awaiting it. The submission
  succeeds once the lead is stored. The analytics and confirmation-email writes
  after it are logged on failure; they never turn a stored lead into a 500.
- The capture writes the signed `site.lead.captured` body to `CrmLeadDelivery`
  (one row per lead) before sending it. `instrumentation.ts` →
  `lib/crm-lead-replay.ts` re-sends pending rows every minute on every pod,
  claiming each row first (`lockedUntil`). Backoff: 1 min, doubling, capped at
  6 h. A row turns `dead` after 20 attempts, or at once on 400/413/422. To
  re-queue it, set `status='pending', attempts=0`.
- A missing `PHYND_CRM_BASE_URL` / `PHYND_CRM_LEAD_INTAKE_SECRET` holds leads
  (stored, not sent) and logs one error at start-up in production.
  `GET /api/health` reports `crmLeadIntake` (missing names, outbox `pending` /
  `dead`) as information only.
- The payload carries the site's qualification: `context.budget`,
  `context.timeframe` and `context.site_score`, plus the same values as note
  lines at the end of `lead.message`. The CRM's lead intake has no columns for
  them yet; it keeps the raw event, and the message becomes the lead's note.
- `CrmLeadDelivery`, like every table, reaches a database only through a
  migration ("Database schema" below). If the table is missing, the capture
  falls back to the direct 3-attempt send and `/api/health` answers
  `crmLeadIntake.outbox.available: false`.

## Contact-form confirmation email (2026-12-24)

- Owner ruling 2026-12-24: a contact-form lead gets one automatic confirmation,
  template `welcome` (`packages/email`), from `MADFAM <hola@madfam.io>`. Its text
  names no channel for the reply: the form also offers WhatsApp and a call.
- `/api/leads` queues it in `EmailQueue`; `apps/web/lib/welcome-email.ts` is the
  only sender, started by `instrumentation.ts` every minute on every pod. It
  claims each row and sends it with an `Idempotency-Key`, so it goes out once.
- One email per address and day, and 100 in 24 h in all: anyone can type a
  stranger's address into the form, and the Resend account is shared. The
  greeting drops a "name" that holds a link, a number or a long text.
- Row states: `pending`, `sent`, `failed` (8 tries in about 2 h, or refused with
  400/422), `skipped` (older than 12 h, or queued before the sender existed).
  Never set old rows back to `pending`.
- `GET /api/health` reports `welcomeEmail`: `configured` (`RESEND_API_KEY` is
  present) and the queue's `pending` / `failed` / `skipped`. Information only.
- To try it on the live site use Resend's own test inbox, `delivered@resend.dev`,
  never a real person's address or `example.com`, which bounces.

## Visitor address, rate limits and logs (2026-12-24)

- Read a visitor's address only with `visitorAddress(headers)`, and count
  visitors only with `visitorKey(request)` (`apps/web/lib/visitor-key.ts`).
  `withRateLimit` uses the second by default. Don't parse `x-forwarded-for` in a
  new route.
- A public `POST` route that stores or logs something needs its own limit with
  `withRateLimit`; the current ones are in `docs/API.md`. Counts are shared
  between pods only when `REDIS_URL` is set; without it each pod counts on its own.
- `apps/web/lib/logger.ts` sends entries to `/api/logs` from browsers only. On the
  server the console is the log: read it with `enclii ops pods logs`.
- In production `/api/logs` checks what it receives and does not print it.

## Database schema (migrations, 2026-12-24)

- Production's schema comes from `apps/web/prisma/migrations`, never from
  `prisma db push`. Until 2026-12-24 there were no migrations: the schema
  depended on a manual `db push` that no deploy ran, and tables the code uses
  did not exist in production.
- To change the schema: edit `schema.prisma`, run
  `pnpm --filter @madfam-site/web db:migrate --name <what-changes>` against a
  local database, and commit both. CI ("Database migrations") fails a schema
  change that has no migration.
- Each deploy applies pending migrations before its pods roll: the
  `madfam-web-migrate` Job (Argo CD PreSync) runs `prisma/migrate.mjs` from the
  image being deployed. A failed migration stops that deploy; the old pods keep
  serving. Write migrations the previous image can also run on.
- Never run `prisma db push` or `migrate reset` against production: both can
  drop tables that `schema.prisma` does not list.

## Commercial pipeline state (2026-11-26)

> Boundary checkpoint (2026-11-26, madfam-site): states and dates only; no
> lead or customer counts, no identities, no private record ids. Canonical
> link target: the private `internal-devops` audit below.

What is true for this site at each pipeline stage, read on `main` and with
read-only public requests on 2026-11-26. The cross-repo source is the business
pipeline audit of that date in the private operations repo:
[`internal-devops` `audits/2026-11-26-business-pipeline/README.md`](https://github.com/madfam-org/internal-devops/blob/main/audits/2026-11-26-business-pipeline/README.md)
(private).

- **Discovery.** madfam.io answers and serves its generated sitemap and
  robots file ("SEO / GEO checklist" above). AI crawlers get 403 at the edge
  although `app/robots.ts` allows them. Visits are counted since 2026-12-24
  ("Canonical sources and standing rulings" above).
- **Prospecting.** The contact form stores each lead, scores it with a fixed
  rule set and sends it to PhyndCRM as a signed `site.lead.captured` event
  through the durable outbox ("CRM lead intake" above;
  [`README.md`](README.md#-api-routes)). Whether production holds or delivers
  leads was not checked by the audit; `GET /api/health` reports it.
- **Conversion.** A product is self-serve only when the registry gives it a
  checkout slug (Dhanam, Karafiel, Tezca, Forgesight, Selva, Cotiza,
  Yantra4D; "Digital Platforms" below). Dhanam's hosted checkout is off in
  production, so a signed-out visitor's checkout link opens the booking page.
  Every other CTA goes to the Kalya discovery call.
- **Virality.** The site shows no case studies or testimonials; `/case-studies`
  redirects ([`README.md`](README.md), "Removed routes"), and the archive's
  descriptions of them are historical ([`docs/archive/README.md`](docs/archive/README.md)).

## Maintenance

Regenerate or repair these files with
`internal-devops/scripts/sync-agent-docs.py` from the labspace ecosystem.

---

## Legacy CLAUDE.md guidance imported on 2026-05-13

<!-- BEGIN LEGACY_CLAUDE_IMPORT -->

# CLAUDE.md - AI Assistant Context for MADFAM Codebase

This document provides essential context for AI assistants working on the MADFAM corporate website.

## Quick Start

```bash
# Development
pnpm install
pnpm dev

# Build
pnpm build

# Test
pnpm test
pnpm typecheck
```

## Project Overview

**Company**: Innovaciones MADFAM S.A.S. de C.V. (MADFAM) — builds and operates an ecosystem of open platforms, Cuernavaca, Morelos  
**Tech Stack**: Next.js 15, TypeScript, Tailwind CSS, Turborepo
**Architecture**: Monorepo with shared packages  
**Languages**: Spanish (es), English (en), Portuguese (pt)

## Repository Structure

```
madfam-site/
├── apps/
│   ├── web/           # Main Next.js website
│   └── cms/           # Retired Payload app (R52) — not deployed
├── packages/
│   ├── ui/            # Themes/tokens only. UI components are app-owned:
│   │                  # solarpunk-foundry/docs/architecture/SELF_CONTAINED_SERVICES.md
│   │                  # (2026-07-25) rules theming and UI per-app, contracts shared.
│   ├── core/          # Business logic, feature flags, logger
│   ├── i18n/          # Translations (es, en, pt)
│   ├── analytics/     # The closed list of steps sent to the site's own counting script
│   └── email/         # Email templates and Resend sender
├── docs/              # All documentation
├── README.md          # Project README
├── AGENTS.md          # This file — canonical for agents
└── CLAUDE.md          # Compatibility redirect to AGENTS.md
```

## Business Context

### Ecosystem Structure

MADFAM is a solarpunk ecosystem of open platforms for creators, makers, and entrepreneurs in LATAM. Three conversion paths:

1. **Use a MADFAM Platform** — the digital platforms (tiers per product, from the registry).
   The catalog is **generated**, not hand-kept: `apps/web/lib/data/platforms.generated.ts`
   is derived from the vendored ecosystem registry projection
   (`apps/web/lib/data/projection.public.json`), and
   `apps/web/lib/data/platforms.ts` merges it with the hand-kept presentation
   overlay. Count the catalog there rather than restating a number anywhere —
   including here. The lists below are illustrative, not exhaustive, and a
   product that is not in the registry does not render on the site at all.
2. **Use Primavera Maker Node** — Physical fabrication (3D printing, CNC, laser cutting)
3. **Ecosystem Membership** — waitlist only; no price or entitlement until it exists in the registry and Dhanam (R29)

### Digital Platforms (by MADFAM)

Self-serve products (public sign-up and published prices). The set is decided by
the registry's `commerce.checkout_slug` (`apps/web/lib/data/value-ladder.ts`), not by
this list: on 2026-11-26 it is Dhanam, Karafiel, Tezca, Forgesight, Selva, Cotiza and
Yantra4D. Dhanam's hosted checkout is off in production as of 2026-11-26, so a
signed-out visitor's checkout link opens the booking page.

- **Karafiel** (https://karafiel.mx): Mexican CFDI / RFC / SAT compliance
- **Dhanam** (https://dhan.am): Financial wellness + ecosystem billing backbone
- **Forgesight** (https://forgesight.app): Digital fabrication pricing intelligence
- **Tezca** (https://tezca.mx): Mexican regulatory intelligence

Fortuna (https://fortuna.tube, problem intelligence / NBI scoring API) and Rondelio
(https://rondel.io, game intelligence cloud) have no checkout slug in the registry,
so their CTAs go to the Kalya discovery call.

Platform / infrastructure (B2B, white-glove default):

- **Enclii** (https://enclii.dev): Sovereign cloud PaaS on bare-metal K8s
- **Janua** (https://janua.dev): Self-hosted identity platform
- **Selva** (https://selva.town): Autonomous agent platform (A2A protocol)

Ecosystem services (consumed by other platforms):

- **Cotiza**: Automated quoting and estimation
- **Yantra4D**: Parametric design platform
- **Pravara MES**: Manufacturing execution system
- **Avala** (https://avala.studio): Competency-based training

**Retired — never render on the site:** PENNY is absorbed by **Selva**
(https://selva.town). Where a successor mention reads naturally, say Selva;
otherwise delete. SPARK and Primavera3D are likewise retired brands.

### Solutions

- **Primavera Maker Node**: Physical fabrication hub (3D printing, CNC, laser cutting)
- **MADFAM Co-Labs**: educational collaboration program (a program, not a company)

### Programs

- **Design & Fabrication** — End-to-end design and digital fabrication
- **Launch Program** — Strategic consulting for startups entering the ecosystem
- **Scale Program** — Platform integration and workflow automation for growing projects
- **Partner Program** — Technology partnerships for organizations embedding MADFAM tech

## Critical Rules

### File Management

- **NEVER** create files unless absolutely necessary
- **ALWAYS** prefer editing existing files
- **NEVER** create documentation proactively (only on request)

### Routing

- All routes are internationalized with `[locale]` prefix
- Use `getLocalizedUrl()` helper for navigation
- Middleware handles locale detection and routing

### Branding

- Products/Platforms: "by MADFAM"
- No references to the retired SPARK, Primavera3D or Showtech brands
- "Innovaciones MADFAM S.A.S. de C.V." is the **legal entity** and is not a
  retired brand: it belongs on legal and footer surfaces
- Maker Node is "Primavera Maker Node" (formerly Primavera3D)

### Mobile Optimization

- Touch targets: 44px minimum, 48px recommended
- Font size 16px minimum for inputs (prevents iOS zoom)

## Key Data Files

- **Platform Registry (generated)**: `apps/web/lib/data/platforms.generated.ts` — every product FACT (name, icon, category, layer, track, status, product URL, GitHub URL, licence, order), generated from `apps/web/lib/data/projection.public.json` by `pnpm generate:platforms`. Never edit either by hand: `pnpm test:scripts` verifies the projection's SHA-256 against the stamp in the generated file, and re-derives every output.
- **Platform Presentation Overlay (hand-kept)**: `apps/web/lib/data/platforms.presentation.ts` — accent palette, feature count, detail-page existence, ecosystem relationships, CTA shape. Presentation only; a product fact typed here is a CI failure. Adding a slug here is how a registry product gets surfaced — it must exist in the registry and must not be retired.
- **Platform Catalog (merged)**: `apps/web/lib/data/platforms.ts` — merges the two at import time into `PLATFORMS`. Used by platform detail pages, homepage, products page, navbar, footer, search index, sitemap.
- **Registry i18n bundle (generated)**: `packages/i18n/src/translations/{en,es,pt}/platforms.registry.json` — registry names and licences as an i18n namespace (`platformsRegistry`). Identical in all three locales by construction; display names are brand marks and are not translated.
- **Platform Translations**: `packages/i18n/src/translations/{en,es,pt}/platforms.json` — ~290 keys per locale with taglines, value props, features, CTAs, comparison tables, tech specs.
- **Platform Detail Pages**: `apps/web/app/[locale]/platforms/[slug]/page.tsx` — dynamic route with `generateStaticParams` over every slug in `platforms.ts`.
- **Integration Flow**: Design (Yantra4D) → Quote (Cotiza) → Price (Forgesight) → Finance (Dhanam) → Manufacture (Pravara MES) → Comply (Tezca/Avala)

## Common Tasks

### Add New Page

```tsx
// apps/web/app/[locale]/new-page/page.tsx
import { getTranslations } from 'next-intl/server';

export default async function NewPage() {
  const t = await getTranslations('newPage');
  return <main>{t('title')}</main>;
}
```

### Create Component

```tsx
// apps/web/components/NewComponent.tsx
import { cn } from '@/components/ui/utils';

interface NewComponentProps {
  className?: string;
}

export function NewComponent({ className }: NewComponentProps) {
  return <div className={cn('base-styles', className)} />;
}
```

### Add Translation

```json
// packages/i18n/src/translations/[locale]/newPage.json
{
  "title": "Page Title",
  "description": "Page description"
}
```

## Code Standards

### TypeScript

- Strict mode enabled
- Explicit return types for functions
- Interfaces for component props

### Styling

- The look is the garden block, described in `DESIGN.md`. A page is built from
  the shared parts in `apps/web/components/garden/garden.module.css` (grounds,
  type, links, signs, lists with rules, the page head, forms) plus one small
  stylesheet of its own; colours are the custom properties in
  `apps/web/components/garden/garden.css`, by day and by night.
- No inline styles, no `dark:` utilities, no hex colour in a component.
  Tailwind utilities are for layout helpers only (`sr-only`, `hidden`).
- Mobile-first responsive design
- **Not `tailwind.config.ts`** — Tailwind v4 never reads it (no `@config`
  directive exists), so anything added there silently emits nothing.

### Git Commits

- Conventional commits format
- Pre-commit hooks run linting
- Auto-generated commit signature

## Environment Variables

Required:

```env
NEXT_PUBLIC_ENV=development|staging|production
DATABASE_URL=
```

Optional (services activate when configured):

```env
REDIS_URL=                        # Multi-pod rate limiting & CMS cache
UMAMI_INTERNAL_URL=               # The counting engine's address inside the cluster
NEXT_PUBLIC_UMAMI_WEBSITE_ID=     # Build-time; empty switches visit counting off
RESEND_API_KEY=                   # Email sending via Resend
RESEND_FROM_EMAIL=                # Sender address (default: hola@madfam.io)
CMS_WEBHOOK_SECRET=               # CMS cache invalidation webhook auth
N8N_WEBHOOK_URL=                  # n8n workflow automation
```

## Testing & Quality

```bash
# Type checking
pnpm typecheck

# Linting
pnpm lint

# Format code
pnpm format

# Run tests
pnpm test
```

## Deployment

- **Development**: `pnpm dev`
- **Staging**: Push to staging branch
- **Production**: push to `main` → CI builds → GHCR → digest commit into
  `k8s/production` → ArgoCD syncs. Only changes under the deploy paths
  (`apps/web/**`, `packages/**` and the root manifests) build an image; the
  workflow's verify job then waits up to 15 minutes for
  `https://madfam.io/api/version` to report the commit and opens an issue if it
  does not (S1a). **Enclii is the only deployment path.** MADFAM
  migrated completely off Vercel (owner confirmation, 2026-09-04); the Vercel
  configuration was deleted from this repo on that date.

## Performance Guidelines

1. Lazy load below-fold content
2. Optimize images with next/image
3. Use dynamic imports for heavy components
4. Keep bundle under 200KB per route
5. Implement proper loading states

## Security

- Nonce-based CSP with `strict-dynamic` for script-src
- Input validation with Zod
- Rate limits per visitor: "Visitor address, rate limits and logs" above
- No third-party error tracker: Sentry was removed (ruling PL-2, 2026-10-01)
- No secrets in code
- Sanitize user content
- Use environment variables

## Debugging Tips

### Common Issues

- **Build errors**: Run `pnpm clean && pnpm install`
- **Type errors**: Check `pnpm typecheck`
- **Import errors**: Verify package exports
- **Style issues**: Check `apps/web/components/garden/garden.css` for a colour
  and `garden.module.css` for a shared part; `apps/web/app/globals.css` holds
  only the base and the `@plugin` lines. `tailwind.config.ts` is inert under v4
  and is the wrong file to debug in.

### Useful Commands

```bash
pnpm clean           # Clean all caches
pnpm build           # Build all packages
pnpm dev             # Start dev server
```

## AI Assistant Notes

When working on this codebase:

1. Follow existing patterns
2. Maintain consistency
3. Consider all 3 languages
4. Test mobile responsiveness
5. Validate with TypeScript
6. Keep responses concise
7. Use TodoWrite for task tracking

## Documentation Index

All detailed documentation is in `/docs/`:

- Architecture details: `docs/development/ARCHITECTURE.md`
- API documentation: `docs/API.md`
- Testing guide: `docs/TESTING.md`
- Deployment guide: `docs/deployment/DEPLOYMENT.md`
- Brand guidelines: `docs/guides/brand/BRAND_IMPLEMENTATION_GUIDE.md`
- Mobile guide: `docs/guides/MOBILE_OPTIMIZATION_GUIDE.md`
- Public/private boundary: `docs/PUBLIC_REPO_BOUNDARY.md`

## Infrastructure

- **K8s**: HPA with 2-5 replicas, 70% CPU target
- **Rate limiting**: shared between pods through Redis when `REDIS_URL` is set; in memory per pod otherwise
- **CMS cache**: Write-through Redis cache with webhook invalidation
- **Search**: Server-side search API at `/api/search`
- **Analytics**: `packages/analytics` sends by `sendBeacon` only when `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` is set; production does not set it, so nothing is sent (2026-11-26)
- **Email**: the contact form's confirmation, sent through Resend by `apps/web/lib/welcome-email.ts`

---

**Maintained by**: MADFAM Development Team. The document stamp is the ISO
`Last Updated` line in the banner at the top of this file.

<!-- END LEGACY_CLAUDE_IMPORT -->
