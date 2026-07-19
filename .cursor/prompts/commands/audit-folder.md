# Command — Audit this folder

Audit a directory for quality, consistency, and debt.

## Inputs

- Folder path (e.g. `src/features/create`, `src/components/ui`)

## Process

1. List structure and responsibilities.
2. Flag large files (>350 LOC), duplication, stubs, Constitution risks.
3. Compare against registries (`COMPONENTS`, `SERVICES`, `TECH-DEBT`).
4. Note missing loading/error/empty patterns for UI.

## Output

- Purpose of the folder
- Findings table (severity, file, issue)
- Recommended refactors (no drive-by edits unless asked)
- Doc updates suggested

## Rules

- Read-only by default.
- Cite concrete paths.
