# Atlas Constitution

> **Status:** Active  
> **Version:** 1.0.0  
> **Authority:** Highest-level engineering & product standards for Atlas  
> **Audience:** Humans, Cursor agents, reviewers, future contributors  
> **Last updated:** July 19, 2026 (AI Development Platform — Phase 2)

This document is the **single source of truth** for how Atlas is built.  
If a prompt, PR, or agent output conflicts with this Constitution, **the Constitution wins** unless an explicit architecture decision amends it.

Related:

- Design system detail → `docs/ATLAS-DESIGN-SYSTEM.md`
- AI environment → `docs/ai/`, `.cursor/`
- Governance → `docs/ai/AI-GOVERNANCE.md`
- Quality gates → `docs/workflows/QUALITY-GATES.md`
- Mandatory agent rules → `.cursor/rules/engineering.md`

---

# 1. Product philosophy

## 1.1 What Atlas is

Atlas is a **global discovery platform**. People use it to find businesses, products, services, deals, events, jobs, properties, and community discoveries — with strong **location intelligence** and ranking that balances relevance, quality, freshness, social proof, and distance.

Atlas connects **people** with **opportunities** wherever they are or want to explore.

## 1.2 What Atlas is NOT

- Not “just another social network”
- Not “just another marketplace”
- Not “just another maps app”
- Not a generic SaaS admin dashboard aesthetic
- Not a thin wrapper around a single maps vendor
- Not a place to invent parallel content models for every vertical

## 1.3 Mission

Help people discover everything worth knowing, buying, attending, hiring, selling, visiting, or experiencing.

## 1.4 Vision

Become the world’s most intelligent discovery platform.

## 1.5 Core values

| Value | Meaning |
| --- | --- |
| Discovery-first | Content and UX optimize for finding, not posting for its own sake |
| Location-aware | Geography is a first-class signal, never an afterthought |
| Trust | Verified businesses, clear contact, honest listings |
| Reuse | One model, many surfaces — extend before inventing |
| Craft | Premium mobile-first UX (Atlas Pulse) |
| Independence | Atlas owns domain data; vendors supply geography/docs/tools |

## 1.6 Discovery-first philosophy

The **Discovery** entity is the primary content model. Feeds, search, saves, collections, and detail pages orbit Discoveries. Verticals (product, service, event, job, property, deal, community types) are **types of Discovery**, not separate product silos with duplicated tables and UIs unless explicitly approved.

## 1.7 Location-first philosophy

- **Google (or another provider) answers:** *Where is this?*
- **Atlas answers:** *What exists there?*
- Geography flows through **GeoService** / Geo Platform
- Atlas UUIDs are primary identity for Location and Place

## 1.8 Business-first philosophy

Businesses are first-class citizens. A Business can own Discoveries, run campaigns, receive leads and quotes, and appear in search/ranking with trust signals. Personal listings remain valid; business linkage is preferred where it increases trust.

## 1.9 AI-first engineering philosophy

Atlas is built **with** AI assistance under strict governance:

- Agents follow this Constitution and `.cursor/rules/*`
- Agents search existing code before creating new code
- Agents update documentation after meaningful change
- AI never replaces architecture review for large changes

## 1.10 Long-term scalability principles

- Modular monolith first; extract services only with clear boundaries
- Provider abstractions at integration edges (geo, media, analytics)
- Postgres as system of record; cache as acceleration
- Backward-compatible migrations; soft delete where user content needs recovery
- Measure (PostHog) before optimizing blindly

---

# 2. Architecture principles

1. **Discovery is the primary content model.**
2. **Never create duplicate entities** for the same real-world concept.
3. **Extend existing models before creating new ones.**
4. **Business owns discoveries** when a listing is published on behalf of a business.
5. **Services are Discovery entities** (`type = SERVICE`), not a separate content table.
6. **Products are Discovery entities** (`type = PRODUCT` / deal variants as designed).
7. **Events are Discovery entities** (`type = EVENT`).
8. **Jobs and Properties are Discovery entities** with typed fields/schemas.
9. **Quote Engine extends Services** (quote requests/quotes attach to service discoveries / businesses).
10. **Geo Platform owns geography** — `GeoService`, providers, Location/Place/GeoCache.
11. **Category system is centralized** — `src/features/categories` / category-service APIs; no hardcoded taxonomy trees in UI.
12. **Everything should be reusable** — create kit, pickers, cards, formatters, analytics helpers.
13. **Feature-first folders** — domain logic lives in `src/features/<domain>/`.
14. **Thin route handlers** — validation + auth + call service; no fat controllers.
15. **One location experience** — `AtlasLocationPicker` everywhere location is chosen.

---

# 3. Engineering standards

## 3.1 Folder structure

```
src/app/           # App Router pages + api/v1
src/features/      # Domain modules (preferred)
src/components/    # Shared UI primitives & chrome
src/lib/           # Prisma, auth helpers, env, utilities
prisma/            # Schema, migrations, seeds
docs/              # Product & architecture docs
.cursor/           # AI rules, prompts, templates, MCP
```

Preferred feature layout:

```
src/features/<name>/
  components/
  services/
  schemas/
  types/
  hooks/
  index.ts
```

## 3.2 Naming conventions

| Kind | Convention |
| --- | --- |
| Files | `kebab-case.ts(x)` |
| React components | `PascalCase` |
| Functions / vars | `camelCase` |
| Types / interfaces | `PascalCase` |
| Prisma models | `PascalCase` (schema); DB tables `snake` via `@@map` |
| Env vars | `SCREAMING_SNAKE` |
| API routes | `/api/v1/<resource>` |

## 3.3 Component conventions

- Prefer composition over copy-paste
- Shared primitives in `src/components/ui`
- Domain UI in `src/features/*/components`
- Export public pieces from feature `index.ts` when stable
- Mobile-first class order; reuse design tokens from globals / design system

## 3.4 Hook conventions

- `useX` naming; client-only hooks marked `"use client"`
- Do not hide network waterfalls inside hooks without cancellation/debounce when typing
- Location preference / geo client state: reuse `src/features/location` hooks

## 3.5 Service conventions

- Server-side business logic in `services/`
- Accept plain input objects; return typed results
- Throw or return structured errors consistently at API boundary
- Call Geo via `GeoService`; categories via category-service module; never vendor SDKs from random features

## 3.6 API conventions

- JSON `{ success, data }` / `{ success: false, error: { message, code } }`
- Zod parse request bodies/queries
- Auth via shared `ensurePublicUser` / auth helpers where required
- Version under `/api/v1`

## 3.7 Prisma conventions

- UUID primary keys (`@db.Uuid`)
- `createdAt` / `updatedAt` on mutable entities
- Soft delete via `deletedAt` where content may be restored
- Indexes for foreign keys and common filters
- Map columns with `@map` / `@@map` for snake_case SQL

## 3.8 TypeScript rules

- `strict` TypeScript; avoid `any` unless justified and localized
- Prefer `type` / Zod-inferred types at boundaries
- Do not silence errors with empty catches without logging or user fallback

## 3.9 Error handling

- User-facing: clear, non-leaky messages
- Server: log with context; never log secrets
- Client: toasts / inline errors; recoverable actions

## 3.10 Logging

- Prefer structured console / future logger with feature tags (e.g. `[atlas:geo]`)
- No PII in logs (emails, phones, tokens)

## 3.11 Configuration & environment

- Document new vars in `.env.example` with empty placeholders
- Never commit secrets
- Server-only keys must not use `NEXT_PUBLIC_` unless intentionally browser-exposed

---

# 4. UI / UX standards

Canonical visual system: **Atlas Pulse** (`docs/ATLAS-DESIGN-SYSTEM.md`). Dark-first by default.

| Standard | Rule |
| --- | --- |
| Mobile-first | Design for ~375px first; enhance upward |
| Responsive | No horizontal overflow; safe areas respected |
| Accessibility | See §8 |
| Skeleton loading | Prefer skeletons for content-shaped loads |
| Loading states | Disable primary submit while in-flight |
| Empty states | Explain + offer next action |
| Error states | Readable + retry/manual path when possible |
| Animations | Purposeful, short; respect `prefers-reduced-motion` |
| Spacing | Consistent rhythm via tokens / Tailwind scale |
| Touch targets | Primary controls ≥ ~40–44px |
| Typography | Follow Pulse type roles; avoid default Inter/Roboto stacks for brand heroes |
| Color | Neutral chrome; sparse Rose/Orange/Gold accents; content supplies color |
| Icons | Lucide; consistent sizes; meaningful aria |
| Premium principles | Media-led discovery; avoid dashboard clutter and card spam in heroes |

Create and search flows must reuse shared pickers (location, category) for one coherent experience.

---

# 5. Database standards

| Topic | Standard |
| --- | --- |
| Primary keys | UUID (`gen_random_uuid()`), never vendor place ids |
| UUID usage | All public entity ids exposed to clients are UUIDs |
| Soft delete | Use `deletedAt` for user/business content that may need restore; hard delete for pure cache rows when appropriate |
| Auditing | Prefer `createdAt`/`updatedAt`; use AuditLog for sensitive admin actions |
| Indexes | Index FKs, frequent filters (`type`, `locationId`, geo coords, slugs) |
| Relations | Explicit Prisma relations; `onDelete` intentional |
| Enums | Prisma enums for closed sets (discovery type, status, etc.) |
| Migrations | Forward-only in prod; document data loss risk; bump Prisma client HMR version when models change |
| Seeds | Idempotent where possible; scripts under `prisma/seeds` / `scripts` |

**Geo identity:** Atlas Location/Place UUID primary; `googlePlaceId` / `mapboxPlaceId` / `osmPlaceId` / `herePlaceId` optional unique externals.

---

# 6. Documentation standards

## When docs must be updated

- New public API or env var
- New architecture boundary or provider
- Milestone completion
- Breaking UX contract for shared components

## How milestones are recorded

1. Implement
2. Update relevant `/docs` topic file if behavior changed
3. Update `.cursor/context/current-state.md`
4. Verification doc when the milestone is infra/governance

## Required artifacts (as appropriate)

- Architecture notes / mermaid when flows are non-obvious
- API shape in feature docs or OpenAPI-style notes for major surfaces
- Snapshots: prefer linking code paths over stale diagrams

## AI docs

- Platform docs live under `docs/ai/` and `.cursor/`
- Do not duplicate the Constitution; link to it

---

# 7. Performance standards

- Code-split heavy routes/components where Next.js defaults are insufficient
- Lazy-load non-critical UI
- Optimize images (Next/Image or agreed pipeline; Cloudinary transforms when used)
- Cache geo autocomplete/details/nearby via GeoCache; debounce search inputs; abort in-flight requests
- Paginate API lists; virtualize or window long client lists
- Avoid N+1 Prisma queries; select only needed fields
- Location is **one** ranking signal — not the sole sort key

---

# 8. Accessibility standards

- Semantic HTML first; ARIA when semantics are insufficient
- Full keyboard access for pickers, dialogs, menus
- Screen reader: labels, live regions for async status/errors
- Focus management on dialog open/close
- Color contrast meeting WCAG AA for text on dark surfaces
- Honor `prefers-reduced-motion`
- Do not rely on color alone for state

---

# 9. Security standards

| Area | Standard |
| --- | --- |
| Authentication | Supabase Auth; protect routes via agreed helpers |
| Authorization | Check ownership (business, discovery, quote) server-side |
| Secrets | Env only; never in git, prompts, or client bundles |
| Env vars | Document in `.env.example`; least privilege |
| Rate limiting | Apply at edge/API for expensive/public endpoints as they mature |
| Input validation | Zod at every mutating API |
| API security | No trust of client role claims; sanitize analytics properties |

---

# 10. AI coding rules (summary)

Full mandatory list: `.cursor/rules/engineering.md`.

Highlights:

- Never duplicate components — search first
- Prefer composition
- Document after implementation
- Never bypass GeoService / call map providers directly from features
- Never hardcode categories / bypass category-service
- Follow quality gates before “done”

---

# 11. Amendments

Amendments require:

1. Written proposal (architecture prompt output or ADR-style note)
2. Update to this file + `current-state.md`
3. Notice in AI governance if agent behavior changes

---

# 12. Precedence

1. **Atlas Constitution** (this file)
2. `.cursor/rules/engineering.md` + existing `.cursor/rules/*`
3. Topic docs (`LOCATION-SYSTEM`, `CATEGORY-SYSTEM`, design system, …)
4. Ad-hoc chat instructions

Chat instructions may narrow scope for a task but may not silently violate architecture, security, or geo/category boundaries.
