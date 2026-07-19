# Atlas Architecture Health Report

> Phase 4–5 · Scored July 19, 2026 · Documentation / automation assessment

Scores are **/10** (higher is healthier). See [TECH-DEBT.md](./TECH-DEBT.md) and [DESIGN-AUDIT.md](../design/DESIGN-AUDIT.md).

---

## Scorecard

| Dimension | Score | Rationale |
| --- | --- | --- |
| Architecture | **8.0** | Clear feature modules, Discovery-centric model, Geo/category platforms, Constitution |
| Performance | **6.5** | Geo cache + FTS exist; large client components; embeddings cost TBD |
| Maintainability | **6.0** | Strong services boundaries; hurt by 500–1000 LOC UI files |
| Consistency | **6.5** | Create kit + tokens help; picker/detail duplication remains |
| Scalability | **7.0** | Provider abstractions, API versioning (`v1`), Postgres; ops maturity varies |
| Documentation | **9.0** | Constitution + registries + Phase 5 sync/commands/dashboard/decision log |
| Accessibility | **5.0** | No dedicated a11y audit artifacts yet |
| Security | **6.5** | Supabase auth, route guards, Zod; needs continuous admin/authz review |
| Testing | **5.5** | Vitest present; critical paths under-specified relative to surface area |
| Technical debt | **5.5** | Inverse of debt pressure (~6.5) → health 5.5 |

### Overall health: **6.6 / 10**

---

## Strengths

- Feature-first layout with thin API routes.
- Non-negotiable platforms: **GeoService**, **category-service**, Discovery types.
- AI governance stack (Constitution, personas, MCP, **knowledge sync**) reduces architectural drift.
- Quote Engine and Business growth are real domains, not bolt-ons.

---

## Risks

1. Wizard / picker duplication will amplify every new vertical.
2. Legacy detail + multiple location pickers confuse AI agents without registries.
3. Missing route-level error/loading boundaries.
4. Stubs may be mistaken for production features.
5. Registry drift until CI enforces doc updates on feature PRs.

---

## Recommendations (ordered)

| Priority | Action | Impact |
| --- | --- | --- |
| P0 | Enforce bootstrap + registries + sync rules every session | Prevents wrong architecture |
| P0 | Consolidate location pickers | Consistency + LOC reduction |
| P0 | Shared create wizard shell | Maintainability |
| P1 | Shared detail shell; delete legacy detail | Consistency |
| P1 | App Router loading/error | Resilience / UX |
| P1 | Expand Vitest for geo + quotes + discovery create | Safety |
| P2 | Accessibility audit | Inclusive UX |
| P2 | Finish or quarantine stubs | Clarity |
| P2 | Optional CI: registry touch on `src/features/**` | Drift prevention |
| P3 | Performance profiling (feed/search/geo) | Scale |

---

## Phase 5 note

Automation templates and workflows are in place. Product development should resume; keep `PHASES.md` and the engineering dashboard current.

---

## Trend

| Era | Doc health | Code coherence |
| --- | --- | --- |
| Pre-AI platform | low | medium-high |
| Phase 1–3 | rising | stable |
| Phase 4 | high | medium-high (debt documented) |
| **Phase 5** | **very high** | medium-high (process to keep docs fresh) |
