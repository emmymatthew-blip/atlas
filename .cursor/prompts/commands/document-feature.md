# Command — Document this feature

Bring documentation in sync for a feature.

## Before you start

1. Inspect `src/features/<name>` (services, components, schemas).
2. Find related API routes under `src/app/api/v1`.
3. Read `docs/workflows/DOCUMENTATION-RULES.md`.

## Update as applicable

- [ ] `docs/architecture/FEATURES.md`
- [ ] `API.md` / `ROUTES.md` / `SERVICES.md` / `COMPONENTS.md` / `DATABASE.md`
- [ ] `docs/CHANGELOG.md` (if user-visible or milestone)
- [ ] `.cursor/context/live-context.md` (if material)
- [ ] Feature-specific doc under `docs/` if one exists

## Output

- List of files updated
- Short feature summary suitable for `FEATURES.md`
- Gaps still remaining

## Rules

- Documentation only unless asked to change code.
- Do not invent endpoints or models.
