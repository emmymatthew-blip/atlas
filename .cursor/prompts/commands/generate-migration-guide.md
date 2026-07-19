# Command — Generate migration guide

Produce a human/AI migration guide for a schema or feature transition.

## Inputs

- From → To (e.g. legacy location picker → AtlasLocationPicker; migration name)
- Affected features / APIs

## Output document sections

1. Summary
2. Why
3. Breaking changes
4. Data migration steps (if any)
5. Code migration steps (files/patterns to replace)
6. Rollback
7. Verification checklist
8. Docs to update

## Rules

- Prefer writing under `docs/` (e.g. feature doc or `docs/automation/`).
- Do not run destructive DB operations.
- Align with Constitution and `DECISIONS.md`.
