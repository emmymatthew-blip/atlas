# Atlas Project Audit

> Generated for AI Development Platform Phase 1  
> Method: filesystem inspection of the repository (no runtime probing)  
> Date: July 19, 2026  
> Scope: structure & architecture observation — **no code changes**

---

## Folder structure (top level)

```
atlas/
  .cursor/          # Cursor rules + AI platform (Phase 1)
  docs/             # Product & architecture documentation
  prisma/           # Schema, migrations, seeds
  public/           # Static assets
  scripts/          # Ops/seed helpers
  src/              # Application source
  tests/            # Vitest tests
  package.json
  ...
```

### `src/` layout

| Path | Role |
| --- | --- |
| `src/app/` | Next.js App Router (pages, layouts, `api/v1`) |
| `src/features/` | Domain modules (preferred home for product logic) |
| `src/components/` | Shared UI (layout, forms, ui primitives, PWA…) |
| `src/lib/` | Prisma, Supabase, env, offline, formatters |
| `src/hooks/` | Shared hooks |
| `src/generated/prisma/` | Prisma client output |
| `src/config/`, `src/types/`, `src/utils/`, `src/services/`, `src/styles/` | Cross-cutting support |

### `src/features/` modules (observed)

`admin`, `ai`, `analytics`, `auth`, `business`, `categories`, `create`, `creator`, `discovery`, `events`, `feed`, `interactions`, `jobs`, `locale`, `location`, `marketplace`, `media`, `mobile`, `monetization`, `notifications`, `onboarding`, `profile`, `properties`, `quotes`, `search`, `users`

---

## Tech stack

| Area | Technology |
| --- | --- |
| App | Next.js **16.2.10** (App Router) |
| UI | React **19.2.4**, Tailwind **4**, Base UI, lucide, framer-motion, sonner |
| Language | TypeScript 5 |
| DB | Prisma **7.8** + `@prisma/adapter-pg` + `pg` |
| Auth | Supabase JS + SSR helpers |
| Analytics | PostHog (js + node) |
| Media | Cloudinary, sharp |
| Validation | Zod 4 |
| Tests | Vitest 4 |
| Tooling | ESLint (next), Prettier |

---

## Dependencies (notable)

**Runtime:** `next`, `react`, `prisma`, `@supabase/*`, `zod`, `posthog-*`, `cloudinary`, `framer-motion`, `embla-carousel-react`, `next-themes`, `class-variance-authority`, `clsx`, `tailwind-merge`

**Dev:** `typescript`, `tailwindcss`, `eslint`, `prettier`, `vitest`, `tsx`, `dotenv`

Full lockfile: `package-lock.json`.

---

## Database

- Schema: `prisma/schema.prisma`
- Migrations under `prisma/migrations/`
- Seeds: `prisma/seed.ts`, `prisma/seeds/`
- Config: `prisma.config.ts`

**Models observed (partial list):** User, Profile, Location, Place, GeoCache, Category, Business, BusinessSecondaryCategory, Discovery, Media, Interaction, Collection, CollectionItem, Follow, SavedItem, Notification, NotificationPreference, DeviceToken, SearchHistory, Report, AuditLog, ContentEmbedding, UserEmbedding, DiscoveryEnrichment, AiJob, Campaign, BusinessLead, BusinessSubscription, QuoteRequest, QuoteQuestion, QuoteAnswer, QuoteAttachment, Quote, BusinessEvent, CreatorCollaboration, …

Geo Platform fields include multi-provider place ids, viewport, polygon, and GeoCache.

---

## API routes (`src/app/api/v1`)

Observed route groups include:

`activity`, `admin`, `ai`, `auth`, `businesses`, `categories`, `collections`, `creators`, `devices`, `discoveries`, `events`, `feed`, `follows`, `health`, `jobs`, `locations` (autocomplete, resolve, reverse, nearby, prefetch, static-map), `me`, `media`, `meta`, `notifications`, `products`, `properties`, `quotes`, `reports`, `saves`, `search`, …

Approximately **69** `route.ts` handlers under `api/v1` at audit time.

---

## App routes (pages)

Route groups: `(app)`, `(auth)`, `(marketing)`, plus others (`onboarding`, `customer`, `business` as present).

Examples:

- Discover / search / create / collections / activity / profile / assistant
- Typed create: product, service, property, job, event, deal
- Business dashboard / create / quotes
- Detail: product, property, job, event, discoveries, business slug, creator
- Auth: login / register
- Marketing: privacy, terms, guidelines
- Admin surfaces

~**41** `page.tsx` files observed under `src/app`.

---

## Shared components

Under `src/components/`: `common`, `cta`, `forms`, `layout`, `legal`, `media`, `motion`, `providers`, `pwa`, `share`, `ui`

Create kit lives in `src/features/create` (pickers, section cards, uploaders).

---

## Services / hooks / state

- **Services:** primarily inside `src/features/*/services` (plus some `src/services` / `src/lib`)
- **Hooks:** `src/hooks` and feature-local hooks (e.g. location)
- **State management:** React local state + URL/search params; no Redux/Zustand observed as a global store. Server state via fetch to API routes. Theme via `next-themes`.

---

## Current architecture (summary)

Atlas is a **modular monolith**:

1. UI and BFF-style API in one Next.js app
2. Domain logic grouped by feature
3. Postgres as system of record
4. External systems: Supabase Auth, Cloudinary, PostHog, Google Maps (geo provider)

Geo is abstracted (`GeoProvider` / `GeoService`) so maps vendors stay replaceable.

---

## Potential improvements

1. Consolidate overlapping `/docs` documents over time (many numbered + named files)
2. Expand automated E2E (Playwright MCP / CI) beyond Vitest unit/integration
3. Complete stub geo providers (Mapbox/OSM/HERE) when needed
4. Custom `atlas-internal` MCP for seed/audit helpers (Phase 2+)
5. Tighten public vs internal doc index (single “start here” for agents — Phase 1 adds `.cursor/context`)

---

## Unknown / not fully inspected

- Production deployment topology beyond `.vercel/` presence
- Full RLS policy surface (`scripts/apply-rls.ts` exists; details not audited line-by-line)
- Exact production feature flags / env matrix per environment
- Mobile native apps (docs mention strategy; web-first codebase)

---

## Missing documentation (relative gaps)

- Prior to Phase 1: no dedicated `docs/ai/` MCP/verification set (now added)
- Interactive map mode still “architecture only” per Location System docs
- Some product docs may lag code (agents should prefer code when conflict)

---

## AI platform artifacts (Phase 1)

Added under `.cursor/` and `docs/ai|architecture|workflows/` — see `docs/ai/VERIFICATION.md`.
