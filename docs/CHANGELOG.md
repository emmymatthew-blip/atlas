# Atlas Changelog

> Living changelog · Append-only for milestones  
> Generated / updated: July 19, 2026 (Phase 4)

---

## [Unreleased]

—

---

## 2026-07-19 — Location feature architecture refactor

### Architecture
- Introduced `LocationRepository` (Prisma isolated from GeoService)
- Split GeoService into `services/internal/*` modules; public `GeoService` API unchanged
- Capability-based `getProviderFor(capability)` provider selection
- Timezone pipeline: provider → stored → country (never overwrite valid stored TZ)
- GeoCache: request dedupe, metrics, invalidation helpers
- Extracted AtlasLocationPicker hooks under `src/features/location/hooks/`

### Breaking changes
- None — APIs, routes, UX preserved

---

## 2026-07-19 — MCP Environment Audit & Standardization

### Documentation
- `docs/ai/MCP-ENVIRONMENT.md` — canonical MCP env/auth guide
- `docs/ai/MCP-AUDIT.md` — audit matrix
- Updated `docs/ai/MCP-SETUP.md`

### Automation / AI env
- Standardized `.cursor/mcp.json`: GitHub → official hosted HTTP MCP; filesystem allowlist `.` (no required env); Context7/Playwright retained
- Updated `.cursor/mcp.catalog.json` (v2)
- `.env.example` MCP placeholder section (no secrets)

### Breaking / attention
- Deprecated npm GitHub MCP removed from project config
- Puppeteer `browser` MCP remains but is deprecated — prefer Playwright
- Local secrets still must be set by the developer (`GITHUB_PERSONAL_ACCESS_TOKEN`, `CONTEXT7_API_KEY`)

### Application
- No app / DB / route / UI changes

---

## 2026-07-19 — AI Development Platform Phase 5: Continuous Knowledge & Engineering Automation

### Documentation
- `docs/PHASES.md` — master phase registry
- `docs/ENGINEERING-DASHBOARD.md` — engineering status board
- `docs/architecture/DECISIONS.md` — ADR log
- Workflows: `FEATURE-LIFECYCLE.md`, `DOCUMENTATION-RULES.md`, `KNOWLEDGE-SYNC.md`, `RELEASE.md`
- `docs/automation/ENGINEERING-COMMANDS.md`, `AUTOMATION-VERIFICATION.md`

### Automation
- Milestone template: `.cursor/templates/milestone-template.md`
- Review templates: `.cursor/templates/reviews/*` (8)
- Engineering commands: `.cursor/prompts/commands/*` (8)
- Feature completion checklist: `.cursor/checklists/feature-completion.md`
- Bootstrap / live context / current-state updated for Phase 5

### Architecture / Database / Features
- No application, route, database, or UI changes

### Breaking changes
- None

---

## 2026-07-19 — AI Development Platform Phase 4: Automated Architecture Intelligence

### Documentation
- Added architecture intelligence suite under `docs/architecture/`:
  - `SYSTEM-SNAPSHOT.md`, `FEATURES.md`, `ROUTES.md`, `DATABASE.md`, `API.md`
  - `COMPONENTS.md`, `SERVICES.md`, `DEPENDENCIES.md`, `TECH-DEBT.md`, `HEALTH.md`
  - `ARCHITECTURE-VERIFICATION.md`
- Added `docs/design/DESIGN-AUDIT.md`
- Added `.cursor/context/live-context.md`, `.cursor/bootstrap.md`
- Updated AI memory (`current-state`) for Phase 4

### Architecture
- No application architecture changes — analysis only
- Documented Geo Platform, Quote Engine, Discovery/Search/Business flows (Mermaid)

### Database
- No schema/migration changes in this milestone
- Documented models, relations, migrations inventory in `DATABASE.md`

### Features
- No new product features

### Breaking changes
- None

---

## 2026-07-19 — AI Development Platform Phase 3: Personas

- Added 14 personas + invoke prompts
- `docs/ai/PERSONAS.md`, collaboration workflow, verification

---

## 2026-07-19 — AI Development Platform Phase 2: Constitution

- `docs/architecture/ATLAS-CONSTITUTION.md`
- `.cursor/rules/engineering.md`
- Governance + quality gates

---

## 2026-07-19 — AI Development Platform Phase 1: MCP & AI foundation

- `.cursor/` structure, MCP catalog, checklists, prompts, templates
- Initial project audit + AI development workflow

---

## 2026-07 (product) — Geo Platform v2/v3 & categories

- Universal Category System
- Google Maps Location Intelligence → Geo Platform (providers, GeoService, AtlasLocationPicker)
- Related Prisma migrations: `universal_category_system`, `google_location_intelligence`, `geo_platform_v2`

---

## 2026-07 (product) — Quotes, create wizards, engagement

- Quote Engine (+ v2 migration)
- Create wizards for major Discovery types
- Business growth, creators, monetization foundations (see migration list in `DATABASE.md`)

---

## How to append

When completing a milestone, add a dated section with: **Documentation · Architecture · Database · Features · Breaking changes**.  
Regenerate `.cursor/context/live-context.md` when major features ship.
