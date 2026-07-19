# Atlas Engineering Dashboard

> Living status board for engineering + AI platform.  
> Refresh after every completed milestone (`docs/workflows/KNOWLEDGE-SYNC.md`).  
> Last refreshed: July 19, 2026 — **Phase 5 complete**

---

## Completed phases (AI Development Platform)

| Phase | Title | Status |
| --- | --- | --- |
| 1 | MCP & AI Foundation | Done |
| 2 | Atlas Constitution & Governance | Done |
| 3 | AI Personas & Specialists | Done |
| 4 | Automated Architecture Intelligence | Done |
| 5 | Continuous AI Knowledge & Engineering Automation | Done |

Master registry: [`docs/PHASES.md`](./PHASES.md)

---

## Current milestone

**None active (AI platform).**  
Next recommended: **product refactor** — location picker consolidation + shared create wizard shell (Constitution-safe).

Bootstrap: [`.cursor/bootstrap.md`](../.cursor/bootstrap.md)

---

## Architecture health

| Metric | Value | Source |
| --- | --- | --- |
| Overall health | **~6.5 / 10** | `docs/architecture/HEALTH.md` |
| Architecture | 8.0 | |
| Maintainability | 6.0 | |
| Documentation | 8.5+ (Phase 4–5) | |
| Accessibility | 5.0 | |
| Testing | 5.5 | |
| Tech debt pressure | ~6.5 / 10 | `TECH-DEBT.md` |

---

## Documentation coverage

| Area | Status |
| --- | --- |
| Constitution + engineering rules | Complete |
| Architecture registries (Phase 4) | Complete |
| Phase registry + decision log | Complete (Phase 5) |
| Feature lifecycle + release + sync rules | Complete |
| Engineering commands + review templates | Complete |
| Product feature docs under `/docs` | Broad; some overlap / consolidation still pending |

---

## Technical debt (top)

1. Multiple location pickers → consolidate to AtlasLocationPicker  
2. Large duplicated create wizards / detail pages  
3. Legacy discovery detail  
4. Missing App Router `loading.tsx` / `error.tsx`  
5. Stubs (matching, recommendations, geo providers, monetization foundations)

Details: `docs/architecture/TECH-DEBT.md`

---

## Known issues

- Shared `src/hooks` barrel empty  
- Dual visual dialects: Pulse feed vs denser business ops UI  
- A11y not systematically audited  
- Registry drift risk until CI automation exists  
- **MCP:** `GITHUB_PERSONAL_ACCESS_TOKEN` and `CONTEXT7_API_KEY` missing locally (`docs/ai/MCP-AUDIT.md`)

---

## Next priorities

| Priority | Item |
| --- | --- |
| P0 | Set MCP secrets locally + enable github/context7 in Cursor |
| P0 | Location picker consolidation |
| P0 | Shared create wizard shell |
| P1 | Shared detail shell; remove legacy detail |
| P1 | Route loading/error boundaries |
| P1 | Expand tests (geo, quotes, discovery create) |
| P2 | Accessibility audit |
| P2 | Optional CI: require doc/registry touch on `src/features/**` PRs |
| P2 | Disable deprecated Puppeteer browser MCP if unused |

---

## Quick links

| Resource | Path |
| --- | --- |
| Phases | `docs/PHASES.md` |
| Decisions | `docs/architecture/DECISIONS.md` |
| Changelog | `docs/CHANGELOG.md` |
| Commands | `docs/automation/ENGINEERING-COMMANDS.md` |
| Knowledge sync | `docs/workflows/KNOWLEDGE-SYNC.md` |
| Doc rules | `docs/workflows/DOCUMENTATION-RULES.md` |
| Feature lifecycle | `docs/workflows/FEATURE-LIFECYCLE.md` |
| Release | `docs/workflows/RELEASE.md` |
| MCP environment | `docs/ai/MCP-ENVIRONMENT.md` |
| MCP audit | `docs/ai/MCP-AUDIT.md` |
