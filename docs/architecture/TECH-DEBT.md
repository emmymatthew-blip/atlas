# Atlas Technical Debt Report

> Phase 4 · Automated static signals · July 19, 2026  
> No application code was changed for this report.

---

## Executive summary

Atlas is feature-rich and architecturally coherent (Discovery-centric, GeoService, create kit), but carries **UI duplication**, **very large files**, **stubs**, and **missing route error/loading boundaries**. Highest ROI: consolidate location pickers, finish wizard shared steps, add `loading`/`error` routes, retire legacy detail.

---

## Large files (>350 LOC)

| LOC | File | Smell |
| --- | --- | --- |
| 1093 | `features/create/components/atlas-location-picker.tsx` | Split UI / hooks / map preview |
| 982 | `discovery/.../create-discovery-wizard.tsx` | Extract steps |
| 884 | `location/services/geo-service.ts` | Split cache/provider adapters already partial |
| 725 | `business/.../business-growth-dashboard.tsx` | Split panels |
| 676 | `properties/.../create-property-wizard.tsx` | Share create steps |
| 666 | `discovery/.../discovery-card.tsx` | Variants / composition |
| 621 | `properties/.../property-detail.tsx` | Shared detail sections |
| 613 | `jobs/.../create-job-wizard.tsx` | Share create steps |
| 604 | `discovery/.../discovery-detail-legacy.tsx` | **Deprecate** |
| 601 | `marketplace/.../product-detail.tsx` | Shared detail kit |
| 594 | `jobs/.../job-detail.tsx` | Shared detail kit |
| 583 | `discovery/.../create-service-wizard.tsx` | Share create steps |
| 555 | `discovery/services/discovery-service.ts` | Module split by concern |
| 545 | `profile/services/hub-service.ts` | Aggregate carefully |
| 544 | `marketplace/.../create-product-wizard.tsx` | Share create steps |
| 538 | `events/.../event-detail.tsx` | Shared detail kit |
| 530 | `quotes/services/quote-service.ts` | Split workflows |
| 516 | `quotes/.../quote-request-wizard.tsx` | Step extraction |
| 488–365 | business dashboards/wizards, category picker, search, admin | size pressure |

---

## Duplicate / overlapping components

| Area | Files | Recommendation |
| --- | --- | --- |
| Location pickers | `atlas-location-picker`, `create/location-picker`, `location/location-picker`, `properties/.../location-picker` | Single export from create kit; delete or re-export wrappers |
| Discovery detail | premium vs `discovery-detail-legacy` | Migrate callers; delete legacy |
| Create wizards | 5+ vertical wizards | Shared step machine + type-specific fields only |
| Detail pages | product/event/job/property/service | Shared media hero / info / sticky CTA shell |

---

## Dead code / stubs / unused

| Item | Type |
| --- | --- |
| `job-matching-stub` | intentional incomplete |
| `property-recommendation-stub` | intentional incomplete |
| Monetization payment / fee / provider stubs | foundation |
| Geo providers Mapbox/OSM/HERE | stubs |
| `src/hooks/index.ts` empty | placeholder |
| Deprecated `google-places.ts` / `resolve-geo.ts` wrappers | keep thin re-exports until grep-clean |

*(Full unused-export detection not run; treat stubs as known debt.)*

---

## Repeated logic

1. Create wizard navigation / validation / media upload sequences.
2. Detail page media hero + sticky contact patterns.
3. API route auth + zod + json error boilerplate (candidate shared helper if not fully unified).
4. Analytics `trackServerEvent` at each mutation (good, but repetitive).

---

## Architecture smells

| Smell | Severity | Notes |
| --- | --- | --- |
| Missing `loading.tsx` / `error.tsx` | medium | UX + resilience |
| Feature barrel soft cycles risk | low | Prefer deep imports |
| God-file UI | high | pickers + wizards |
| Dual visual dialects (feed vs ops dashboards) | low–medium | document intentionally |
| Soft-delete discipline | medium | must stay consistent in every list query |
| Generated Prisma client in repo path | ops | do not hand-edit |

---

## Potential refactors (priority)

1. **P0** — Consolidate location pickers → `AtlasLocationPicker` only.
2. **P0** — Shared create wizard shell (steps, media, category, location, submit).
3. **P1** — Shared discovery detail shell for all types; remove legacy.
4. **P1** — Add App Router `loading`/`error` boundaries for primary groups.
5. **P2** — Split GeoService + quote-service by subdomain files.
6. **P2** — Implement or clearly quarantine matching/recommendation stubs.
7. **P3** — Accessibility pass + design token hex purge in feature CSS.

---

## Testing debt

- Vitest present; coverage depth not fully inventoried here.
- Large UI files are under-tested relative to size.
- Recommend contract tests for GeoService + quote workflows next.

---

## Debt score

| Area | Score /10 (higher = more debt) |
| --- | --- |
| Duplication | 7 |
| File size | 8 |
| Stubs / unfinished | 5 |
| Route resilience | 6 |
| Test gaps | 6 |
| **Overall tech debt pressure** | **~6.5 / 10** |
