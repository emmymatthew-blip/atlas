# Command — Generate architecture

Regenerate or refresh Atlas architecture intelligence.

## Read

- `.cursor/bootstrap.md`
- Existing `docs/architecture/*`
- `docs/workflows/KNOWLEDGE-SYNC.md`

## Inspect (static)

- `src/features/*`, `src/app`, `src/components`, `src/lib`
- `prisma/schema.prisma` + migrations
- `src/app/api/v1/**/route.ts`

## Produce / update

Prioritize: `SYSTEM-SNAPSHOT.md`, `FEATURES.md`, `ROUTES.md`, `API.md`, `SERVICES.md`, `COMPONENTS.md`, `DATABASE.md`, `DEPENDENCIES.md`, `TECH-DEBT.md`, `HEALTH.md`.

## Rules

- Documentation only.
- Do not modify application functionality, routes, DB, or UI.
- Prefer Mermaid for diagrams.
- Record generation date.
