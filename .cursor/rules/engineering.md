# Atlas Engineering Rules (Mandatory for AI Agents)

> **Authority:** Implements `docs/architecture/ATLAS-CONSTITUTION.md`  
> **Audience:** Cursor and other coding agents  
> **Version:** 1.0.0 — Phase 2

These rules are **mandatory**. If a user request would violate them, explain the conflict and propose a compliant approach.

---

## Before writing any code

1. Read `.cursor/context/project-overview.md` and `.cursor/context/current-state.md` when relevant.
2. **Search the codebase** for existing components, services, hooks, and schemas.
3. Prefer extending existing modules under `src/features/` over creating new top-level systems.
4. Check `/docs` for the domain (location, categories, quotes, etc.).

---

## Never duplicate

- **Never duplicate components.** Reuse or extend `src/components` and feature components.
- **Never duplicate entities** for the same concept (e.g. a second “Service” table beside Discovery).
- **Prefer composition over duplication.**

---

## Architecture boundaries (non-negotiable)

| Domain | Rule |
| --- | --- |
| Geography | **Never bypass `GeoService`.** Never call Google/Mapbox/OSM/HERE clients directly from UI or unrelated features. Use `src/features/location` providers only inside the geo layer. |
| Categories | **Never hardcode category trees.** **Never bypass category-service** (`src/features/categories/services/category-service.ts` and related APIs). Use CategoryPicker / `/api/v1/categories`. |
| Content | Discovery is primary. Products, services, events, jobs, properties are Discovery types (or agreed typed schemas on Discovery). |
| Quotes | Quote Engine extends services — do not invent a parallel quoting stack. |
| Location UI | Use **`AtlasLocationPicker`** for location selection. |
| Create | Prefer shared create kit in `src/features/create`. |

---

## Implementation standards

- Thin `app/api/v1` routes: auth → Zod → service → JSON response.
- Validate all mutating inputs with Zod.
- TypeScript strict; avoid `any`.
- Match existing naming (`kebab-case` files, feature folders).
- Mobile-first UI; loading, empty, and error states required for user flows.
- Analytics: no emails/phones/free-text PII in event properties.

---

## Documentation after implementation

When behavior or architecture changes, follow **`docs/workflows/DOCUMENTATION-RULES.md`**:

1. Update architecture registries (`FEATURES`, `API`, `ROUTES`, `DATABASE`, `SERVICES`, `COMPONENTS` as touched).
2. Append `docs/CHANGELOG.md`.
3. Update `.cursor/context/live-context.md` and `current-state.md` for material / milestone work.
4. Update `docs/architecture/HEALTH.md` when risks/scores change.
5. On milestone complete: `docs/workflows/KNOWLEDGE-SYNC.md` + `docs/PHASES.md` + `docs/ENGINEERING-DASHBOARD.md`.
6. Log major architecture choices in `docs/architecture/DECISIONS.md`.
7. Do not leave secrets in docs.

Use engineering commands in `docs/automation/ENGINEERING-COMMANDS.md`, `.cursor/checklists/feature-completion.md`, and review templates under `.cursor/templates/reviews/`.

---

## Quality bar before claiming “done”

Satisfy `docs/workflows/QUALITY-GATES.md` and `.cursor/checklists/feature-completion.md`:

Architecture · Constitution · UX · Accessibility · Performance · Security · Testing · Documentation · Analytics · Loading/Error

---

## Explicitly forbidden in governance-only milestones

If the user says standards/docs-only:

- Do **not** change application functionality, UI, routes, or database models.

---

## Conflict resolution

Constitution > these rules > topic docs > chat whim.

Ask before large new tables, new provider lock-in, or bypassing Geo/Category boundaries.
