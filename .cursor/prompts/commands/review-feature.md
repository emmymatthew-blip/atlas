# Command — Review this feature

Review the specified Atlas feature.

## Before you start

1. Read `.cursor/bootstrap.md` (or Constitution + live context if already loaded).
2. Open `docs/architecture/FEATURES.md` for the feature entry.
3. Use `.cursor/templates/reviews/architecture.md` + domain review templates as needed.
4. Check Constitution compliance (GeoService, categories, Discovery).

## Inputs

- Feature name / path (e.g. `src/features/quotes`)
- Goal of the change (if any)

## Output

1. Summary of what the feature does
2. Architecture fit (pass/fail + why)
3. Risks (security, a11y, performance, debt)
4. Missing docs / tests / analytics
5. Prioritized fix list (P0–P3)
6. Whether `.cursor/checklists/feature-completion.md` would pass

## Rules

- Do not modify application code unless the user explicitly asks for fixes.
- Prefer evidence from the codebase over assumptions.
