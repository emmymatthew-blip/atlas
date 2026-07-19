# Atlas — Project Overview (AI Context)

> Shared context for Cursor agents. Keep factual and up to date.  
> **Engineering authority:** `docs/architecture/ATLAS-CONSTITUTION.md`  
> Source of truth for product intent: `/docs`. Source of truth for code: `/src`.

---

## Purpose

Atlas is a **discovery platform** that helps people find businesses, products, services, deals, events, jobs, properties, and community discoveries in one place — especially with strong **location intelligence**.

## Vision

Become the world’s most intelligent discovery platform: connect people with opportunities wherever they are or want to explore.

Atlas is **not** merely a social network, marketplace, or maps app. It combines discovery cards, local context, business tools, and ranking/search.

---

## Architecture (high level)

```
Next.js App Router (UI + API routes)
        ↓
Feature modules (src/features/*)
        ↓
Prisma + PostgreSQL (Supabase)
        ↓
Auth (Supabase) · Media · Analytics · Geo providers
```

- **UI:** React 19, Tailwind 4, dark-first Atlas Pulse design
- **API:** `src/app/api/v1/*` JSON routes
- **Domain:** Feature folders with components, services, schemas
- **DB:** Prisma schema → Supabase Postgres
- **Geo:** Provider abstraction (`GeoService` + Google/Mapbox/OSM/HERE placeholders)

---

## Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI | Tailwind CSS 4, Base UI / shadcn-style components |
| Auth | Supabase Auth (`@supabase/ssr`) |
| Database | PostgreSQL via Prisma 7 + `pg` adapter |
| Hosting DB | Supabase |
| Analytics | PostHog (client + server) |
| Media | Cloudinary (+ upload API) |
| Validation | Zod |
| Tests | Vitest |

---

## Core entities

- **User / Profile** — identity, preferences, location preference
- **Location / Place / GeoCache** — geography (Atlas UUIDs primary; provider ids secondary)
- **Category** — universal taxonomy for discoveries/businesses
- **Business** — merchant presence, monetization hooks
- **Discovery** — polymorphic content (PRODUCT, SERVICE, EVENT, JOB, PROPERTY, DEAL, community types…)
- **Media** — images/video attached to discoveries
- **Collection / Follow / SavedItem** — social graph & saves
- **QuoteRequest / Quote** — service quote engine
- **Campaign / Lead / Subscription** — business growth / monetization
- **Notification / DeviceToken** — engagement
- **SearchHistory / Embeddings / AiJob** — search & AI enrichment

---

## Major systems

| System | Role |
| --- | --- |
| **Discovery** | Card feed, detail pages, typed create flows |
| **Business** | Profiles, dashboard, leads, campaigns |
| **Geo Platform** | `GeoProvider` + `GeoService`, `AtlasLocationPicker`, caching, current location |
| **Quote Engine** | Request → questions → quotes → accept/decline |
| **Search** | FTS + ranking (text, location, freshness, trust, nearby…) |
| **Create** | Shared create kit + wizards (product, service, property, job, event, business, community) |
| **Feed** | Discovery feed ranking / nearby |
| **Categories** | Hierarchical searchable taxonomy |
| **Analytics** | PostHog product events |
| **AI** | Assistant / business tools APIs (optional OpenAI) |

---

## Routing (App Router groups)

- `(app)/` — authenticated product surfaces (discover, search, create, business, quotes…)
- `(auth)/` — login / register
- `(marketing)/` — privacy, terms, guidelines
- `(onboarding)/`, `(customer)/`, `(business)/` — additional flows as present
- `api/v1/` — versioned HTTP API

---

## Database

- Schema: `prisma/schema.prisma`
- Migrations: `prisma/migrations/`
- Seeds: `prisma/seed.ts`, `prisma/seeds/`
- Runtime client: `src/lib/prisma.ts` (version-bumped singleton for HMR)

---

## Current milestone focus (product)

Recent product milestones include:

- Universal Category System
- Google / Geo Platform (v1–v3): providers, current location, recent/saved, nearby polish
- Quote Engine, Create flows, Premium detail pages, Collections

This document is **AI platform Phase 1** context — it does not change product behavior.

---

## Documentation map

- Product & architecture: `/docs/*.md`
- Location: `docs/LOCATION-SYSTEM.md`
- Categories: `docs/CATEGORY-SYSTEM.md`
- Quotes: `docs/QUOTE-ENGINE-ARCHITECTURE.md`
- AI platform: `docs/ai/`, `.cursor/`
