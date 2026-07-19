# Command — Find technical debt

Identify and document technical debt.

## Read

- `docs/architecture/TECH-DEBT.md`
- `docs/architecture/HEALTH.md`
- `docs/design/DESIGN-AUDIT.md`

## Inspect

- Large files (>350 LOC) under `src/features`, `src/components`, `src/app` (exclude generated)
- Duplicate components (pickers, details, wizards)
- Stubs (`*-stub.ts`, provider stubs)
- Missing `loading.tsx` / `error.tsx`
- Empty barrels / dead wrappers

## Output

- Updated findings for `TECH-DEBT.md` (propose diff)
- P0–P3 recommendations
- Optional health score adjustments for `HEALTH.md`

## Rules

- Documentation-first unless user asks to refactor.
- Do not expand scope into unrelated rewrites.
