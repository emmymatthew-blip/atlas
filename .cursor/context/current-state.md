# Atlas — Current State (AI Memory)

> Update this file after every milestone.  
> Last updated: July 19, 2026 — **Create Flow Create Kit refactor**

---

## Completed milestones (recent)

| Milestone | Status |
| --- | --- |
| **Create Flow Create Kit (shared wizards UX)** | **Done** |
| Universal Category System | Done |
| Location & Place pickers (Atlas-managed) | Done |
| Google Maps Location Intelligence | Done |
| Atlas Geo Platform v2 (providers, GeoService, current location) | Done |
| Atlas Geo Platform v3 (recent/saved/nearby UX polish) | Done |
| Quote Engine (core) | Done |
| Create wizards (product/service/property/job/event/business) | Done |
| Premium discovery detail / collections UX | Done |
| AI Development Platform — Phase 1 (MCP & AI foundation) | Done |
| AI Development Platform — Phase 2 (Atlas Constitution & governance) | Done |
| AI Development Platform — Phase 3 (AI Personas & specialists) | Done |
| AI Development Platform — Phase 4 (Automated Architecture Intelligence) | Done |
| **AI Development Platform — Phase 5 (Continuous Knowledge & Engineering Automation)** | **Done** |

---

## Current architecture

- Feature-first Next.js App Router under `src/features/*`
- API under `src/app/api/v1/*`
- Prisma on Supabase Postgres
- Geo: `GeoService` → `GeoProvider` (Google live; others stubbed)
- Create Kit (`src/features/create`) — layout/progress/drafts/review/publish; `AtlasLocationPicker` / `CategoryPicker`
- **Standards:** Constitution is highest authority
- **AI:** personas + architecture registries + **phase registry / sync / commands / dashboard**
- **Session start:** `.cursor/bootstrap.md`

---

## Current database (high level)

See `docs/architecture/DATABASE.md`. Key: User, Profile, Location, Place, GeoCache, Category, Business, Discovery, Media, social graphs, Quote*, Campaign, embeddings/AI jobs, monetization.

---

## Known technical decisions

See `docs/architecture/DECISIONS.md` (ADR-001+). Highlights:

1. Discovery polymorphic root  
2. GeoService + providers  
3. Universal categories  
4. Feature-first modules  
5. Supabase Auth + Prisma  
6. Atlas Pulse dark-first  
7. AI Development Platform Phases 1–5  
8. Quote Engine first-class  

---

## Future roadmap

| Track | Focus |
| --- | --- |
| AI platform | Phases 1–5 **complete** — maintain via knowledge sync |
| Product (next) | Location picker consolidation; shared create/detail shells |
| Optional | CI registry-drift checks; a11y audit; map-mode UX |

Master list: `docs/PHASES.md` · Board: `docs/ENGINEERING-DASHBOARD.md`

---

## Pending work (examples)

- Consolidate overlapping location pickers  
- Shared create wizard + detail shells; remove `discovery-detail-legacy`  
- App Router loading/error boundaries  
- Expand tests; accessibility audit  
- Implement or quarantine stubs  

---

## AI environment status

- `.cursor/`: rules, prompts, **commands**, templates, **reviews**, checklists, personas, MCP, bootstrap  
- `docs/workflows/`: lifecycle, documentation rules, knowledge sync, release, quality gates  
- `docs/automation/`: commands catalog + Phase 5 verification  
- Application code unmodified by AI Phases 1–5  
- Health ~**6.5 / 10** (`docs/architecture/HEALTH.md`)
