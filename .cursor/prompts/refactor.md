# Prompt — Refactor

Refactor Atlas code without changing product behavior unless explicitly requested.

Rules:

- Preserve public APIs and Prisma contracts unless approved
- Keep feature-folder boundaries
- Prefer incremental extractions helpers over big-bang rewrites
- Update docs only if architecture narrative changes

Deliver:

- Motivation
- Plan (steps)
- Diff-sized chunks
- Verification steps proving behavior unchanged
