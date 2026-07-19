# Command — Review database

Review Prisma schema and migrations for Atlas.

## Read

- `prisma/schema.prisma`
- Recent `prisma/migrations/*`
- `docs/architecture/DATABASE.md`
- Constitution (Discovery / Location / soft deletes)
- `.cursor/templates/reviews/database.md`

## Check

- [ ] No parallel root content models for existing Discovery types
- [ ] Soft deletes / audit fields consistent
- [ ] Indexes for hot queries
- [ ] Relations and enums coherent
- [ ] Geo uses Location/Place/GeoCache appropriately
- [ ] Migration is additive/safe or has explicit plan

## Output

- Findings + severity
- Suggested migration guide notes (if needed)
- Updates required for `DATABASE.md` / `DECISIONS.md`

## Rules

- Do not apply migrations or edit schema unless explicitly asked.
