# Atlas Live Context

> **Regenerate** when major features or AI milestones complete.  
> Last regenerated: July 19, 2026 — **Phase 5 Continuous AI Knowledge & Engineering Automation**

---

## Current milestone

**AI Development Platform — Phase 5** complete (documentation / automation only).

**Application code:** unchanged in this milestone.

**Status:** AI platform Phases 1–5 done. Ready to resume **product development** under bootstrap + registries + sync rules.

---

## Architecture (one screen)

- Next.js App Router · `src/features/*` · API `src/app/api/v1/*`
- Content = **Discovery** + `type` · Geo = **GeoService** · Taxonomy = **category-service**
- Auth: Supabase · DB: Prisma/Postgres · UI: Atlas Pulse
- Authority: `docs/architecture/ATLAS-CONSTITUTION.md`
- Roadmap: `docs/PHASES.md` · Dashboard: `docs/ENGINEERING-DASHBOARD.md`

---

## Recent changes

| When | What |
| --- | --- |
| MCP audit | Standardized mcp.json / catalog / env docs (`MCP-ENVIRONMENT.md`, `MCP-AUDIT.md`) |
| Phase 5 | Phase registry, decision log, commands, review templates, sync/release workflows, dashboard |
| Phase 4 | Architecture intelligence registries |
| Phase 3 | AI personas |
| Phase 2 | Constitution |
| Phase 1 | MCP / AI foundation |

---

## Outstanding work (product)

- Consolidate location pickers → AtlasLocationPicker
- Shared create wizard + detail shells; remove legacy detail
- App Router `loading.tsx` / `error.tsx`
- Tests (geo, quotes, discovery create); accessibility audit
- Quarantine or finish stubs
- **Set local MCP secrets:** `GITHUB_PERSONAL_ACCESS_TOKEN`, `CONTEXT7_API_KEY` (see `docs/ai/MCP-AUDIT.md`)

---

## Known issues

- Large UI/service files; picker/wizard duplication
- No route-level loading/error boundaries
- Registry drift possible until CI checks exist

---

## Future roadmap

| Focus | Notes |
| --- | --- |
| Product refactors | P0 tech debt from Phase 4 |
| Optional automation | CI requiring registry updates on feature PRs |
| Map-mode discovery | Geo helpers already exist |

---

## Read next (AI)

1. `.cursor/bootstrap.md`
2. Constitution → live context → snapshot → features → changelog → health
3. `docs/PHASES.md` + `docs/ENGINEERING-DASHBOARD.md`
