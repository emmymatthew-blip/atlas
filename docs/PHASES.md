# Atlas Phase Registry

> **Master roadmap** for Atlas AI Development Platform and product milestones.  
> Every completed milestone **must** update this file.  
> Last updated: July 19, 2026

**Status values:** `planned` · `in_progress` · `done` · `blocked` · `deferred`

---

## How to update

When starting or finishing a milestone:

1. Copy `.cursor/templates/milestone-template.md` for the working brief.
2. Set **Status** / **Started** / **Completed** here.
3. Run knowledge sync (see `docs/workflows/KNOWLEDGE-SYNC.md`).
4. Append `docs/CHANGELOG.md` and refresh `docs/ENGINEERING-DASHBOARD.md`.

---

## AI Development Platform

### Phase 1 — MCP & AI Foundation

| Field | Value |
| --- | --- |
| **Phase Number** | 1 |
| **Title** | MCP & AI Foundation |
| **Purpose** | Establish Cursor AI environment, MCP catalog, prompts, checklists, templates, context |
| **Dependencies** | None |
| **Status** | `done` |
| **Started** | 2026-07-19 |
| **Completed** | 2026-07-19 |
| **Owner** | Atlas / AI Platform |
| **Notes** | `.cursor/` structure; `docs/ai/MCP-SETUP.md`; no app code changes |

### Phase 2 — Atlas Constitution & Governance

| Field | Value |
| --- | --- |
| **Phase Number** | 2 |
| **Title** | Atlas Constitution & Governance |
| **Purpose** | Highest-authority engineering standards; quality gates; AI governance |
| **Dependencies** | Phase 1 |
| **Status** | `done` |
| **Started** | 2026-07-19 |
| **Completed** | 2026-07-19 |
| **Owner** | Atlas / AI Platform |
| **Notes** | `ATLAS-CONSTITUTION.md`; `.cursor/rules/engineering.md` |

### Phase 3 — AI Personas & Specialists

| Field | Value |
| --- | --- |
| **Phase Number** | 3 |
| **Title** | AI Personas & Specialists |
| **Purpose** | Specialist personas + invoke prompts for collaborative AI engineering |
| **Dependencies** | Phase 2 |
| **Status** | `done` |
| **Started** | 2026-07-19 |
| **Completed** | 2026-07-19 |
| **Owner** | Atlas / AI Platform |
| **Notes** | 14 personas; `docs/ai/PERSONAS.md` |

### Phase 4 — Automated Architecture Intelligence

| Field | Value |
| --- | --- |
| **Phase Number** | 4 |
| **Title** | Automated Architecture Intelligence |
| **Purpose** | Registries, health, tech debt, dependency graphs so AI never guesses architecture |
| **Dependencies** | Phase 3 |
| **Status** | `done` |
| **Started** | 2026-07-19 |
| **Completed** | 2026-07-19 |
| **Owner** | Atlas / AI Platform |
| **Notes** | `docs/architecture/*` registries; `.cursor/bootstrap.md` |

### Phase 5 — Continuous AI Knowledge & Engineering Automation

| Field | Value |
| --- | --- |
| **Phase Number** | 5 |
| **Title** | Continuous AI Knowledge & Engineering Automation |
| **Purpose** | Self-maintaining engineering workflows: phase registry, sync rules, commands, reviews, dashboard |
| **Dependencies** | Phase 4 |
| **Status** | `done` |
| **Started** | 2026-07-19 |
| **Completed** | 2026-07-19 |
| **Owner** | Atlas / AI Platform |
| **Notes** | Docs/automation only; ready to return to product development |

---

## Product / platform (selected)

| Phase / Milestone | Status | Notes |
| --- | --- | --- |
| Universal Category System | `done` | category-service |
| Geo Platform v2 / v3 | `done` | GeoService + AtlasLocationPicker |
| Quote Engine | `done` | QuoteRequest / Quote domain |
| Create wizards (core verticals) | `done` | Shared create kit partial |
| Shared create + detail shells (refactor) | `planned` | From Phase 4 tech debt |
| Route loading/error boundaries | `planned` | From Phase 4 tech debt |
| Location picker consolidation | `planned` | P0 tech debt |
| Accessibility audit pass | `planned` | Health gap |
| Map-mode discovery UX | `planned` | Geo helpers exist |
| Provider expansion (Mapbox/OSM/HERE) | `deferred` | Stubs only |

Add new product milestones below using the same field table as AI phases.

---

## Next recommended milestone

**Product:** Consolidate location pickers + shared create wizard shell (Constitution-safe refactor).  
**AI env:** Set `GITHUB_PERSONAL_ACCESS_TOKEN` + `CONTEXT7_API_KEY` locally and enable MCP servers in Cursor (see `docs/ai/MCP-AUDIT.md`).

---

## Index

| Artifact | Path |
| --- | --- |
| Milestone template | `.cursor/templates/milestone-template.md` |
| Knowledge sync | `docs/workflows/KNOWLEDGE-SYNC.md` |
| Dashboard | `docs/ENGINEERING-DASHBOARD.md` |
| Decisions | `docs/architecture/DECISIONS.md` |
| Changelog | `docs/CHANGELOG.md` |
| MCP environment | `docs/ai/MCP-ENVIRONMENT.md` |
| MCP audit | `docs/ai/MCP-AUDIT.md` |
