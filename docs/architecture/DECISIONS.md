# Atlas Architecture Decision Log (ADR)

> Record **major** architectural decisions here.  
> Lightweight ADRs — date, reason, alternatives, impact, future implications.  
> Last updated: July 19, 2026

---

## How to add an entry

1. Increment ID (`ADR-NNN`).
2. Fill all fields.
3. Link from changelog / phase notes when milestone-sized.
4. Do not delete old ADRs — mark `Superseded by ADR-XYZ` if replaced.

---

## ADR-001 — Discovery as polymorphic content root

| Field | Value |
| --- | --- |
| **Date** | 2026-07 |
| **Status** | Accepted |
| **Reason** | Products, events, jobs, properties, services share discovery UX, feed, search, and social primitives. One root model with a `type` discriminant avoids fragmented platforms. |
| **Alternatives considered** | Separate tables/apps per vertical; CMS-style generic JSON blob only |
| **Impact** | All verticals extend Discovery; APIs and create wizards stay consistent |
| **Future implications** | New verticals = new type + fields/services, not a new root entity. Constitution enforces this. |

---

## ADR-002 — GeoService + provider abstraction

| Field | Value |
| --- | --- |
| **Date** | 2026-07 |
| **Status** | Accepted |
| **Reason** | “Google answers where; Atlas answers what.” Vendor lock-in and duplicate pickers are risks. Central GeoService with GeoProvider enables cache, normalize, and swap. |
| **Alternatives considered** | Direct Google Places calls from UI; Mapbox-only; client-only geocoding |
| **Impact** | Location/Place/GeoCache models; `/api/v1/locations/*`; AtlasLocationPicker |
| **Future implications** | Mapbox/OSM/HERE remain stubs until needed; never bypass GeoService |

---

## ADR-003 — Universal category system via category-service

| Field | Value |
| --- | --- |
| **Date** | 2026-07 |
| **Status** | Accepted |
| **Reason** | Hardcoded category lists drift and break suggest/search. Single taxonomy service + CategoryPicker. |
| **Alternatives considered** | Enums only in code; per-feature category tables |
| **Impact** | Category model + suggest API; create flows use picker |
| **Future implications** | No hardcoded category arrays in features |

---

## ADR-004 — Feature-first Next.js modules

| Field | Value |
| --- | --- |
| **Date** | 2026-07 |
| **Status** | Accepted |
| **Reason** | Domain cohesion (services, schemas, components) beats layer-only folders for a large product. |
| **Alternatives considered** | Classic `controllers/services/components` global layers only |
| **Impact** | `src/features/*` owns domain; `src/components` for shared UI; thin `app/api/v1` |
| **Future implications** | New work lands in an existing feature or a justified new feature module |

---

## ADR-005 — Supabase Auth + Prisma/Postgres

| Field | Value |
| --- | --- |
| **Date** | 2026-07 |
| **Status** | Accepted |
| **Reason** | Managed auth + SQL relational model fits Discovery graph, soft deletes, and FTS/embeddings. |
| **Alternatives considered** | NextAuth-only; NoSQL primary store |
| **Impact** | `src/lib/auth`, proxy session refresh, Prisma migrations |
| **Future implications** | Schema changes via Prisma migrations only |

---

## ADR-006 — Atlas Pulse dark-first design system

| Field | Value |
| --- | --- |
| **Date** | 2026-07 |
| **Status** | Accepted |
| **Reason** | Media-hero discovery network aesthetic; restrained chrome; rose/orange/gold/magenta accents. |
| **Alternatives considered** | Light-default SaaS; purple gradient dashboard look |
| **Impact** | `design-tokens.ts`, globals.css, ThemeProvider default dark |
| **Future implications** | Ops dashboards may be denser but should not redefine consumer brand |

---

## ADR-007 — AI Development Platform (Phases 1–5)

| Field | Value |
| --- | --- |
| **Date** | 2026-07-19 |
| **Status** | Accepted |
| **Reason** | Scale requires Constitution, personas, architecture registries, and continuous knowledge sync so agents do not guess. |
| **Alternatives considered** | Ad-hoc chat-only process; external-only wiki |
| **Impact** | `.cursor/*`, `docs/architecture/*`, `docs/PHASES.md`, workflows, automation templates |
| **Future implications** | Product work resumes under bootstrap + registries; optional CI drift checks later |

---

## ADR-008 — Quote Engine as first-class domain

| Field | Value |
| --- | --- |
| **Date** | 2026-07 |
| **Status** | Accepted |
| **Reason** | High-intent service demand needs structured requests/proposals beyond generic messaging. |
| **Alternatives considered** | WhatsApp-only CTAs; generic lead forms without workflow |
| **Impact** | QuoteRequest/Quote models + `/api/v1/quotes/*` + wizards |
| **Future implications** | Extend workflow/SLA without replacing Discovery linkage |

---

## ADR-009 — Location repository + GeoService internal modules

| Field | Value |
| --- | --- |
| **Date** | 2026-07-19 |
| **Status** | Accepted |
| **Reason** | GeoService had grown into orchestration + Prisma + helpers in one file (~880 LOC). Separation improves testability and keeps the public GeoService surface stable. |
| **Alternatives considered** | Leave monolith; extract only repository without splitting use-cases |
| **Impact** | `LocationRepository` owns Prisma; `services/internal/*` own autocomplete/resolve/reverse/nearby; `getProviderFor` selects by capability; picker logic lives in hooks |
| **Future implications** | Map mode, routing, geofencing, and new providers plug into GeoService/Provider without UI or Prisma coupling |

---

## Template for new ADRs

```markdown
## ADR-NNN — Title

| Field | Value |
| --- | --- |
| **Date** | YYYY-MM-DD |
| **Status** | Proposed \| Accepted \| Superseded \| Deprecated |
| **Reason** | |
| **Alternatives considered** | |
| **Impact** | |
| **Future implications** | |
```
