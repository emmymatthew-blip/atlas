# Knowledge Synchronization

> Regenerate project knowledge after **every completed milestone** (and after large mid-milestone architecture shifts).

---

## Required regeneration set

| Artifact | Path | Action |
| --- | --- | --- |
| Current context | `.cursor/context/live-context.md` | Rewrite summary: milestone, outstanding, known issues |
| AI memory | `.cursor/context/current-state.md` | Mark phase done; refresh pending work |
| Architecture snapshot | `docs/architecture/SYSTEM-SNAPSHOT.md` | Re-inspect structure if code changed; else note “docs-only” |
| Feature registry | `docs/architecture/FEATURES.md` | Re-scan `src/features/*` when product code changed |
| Health report | `docs/architecture/HEALTH.md` | Re-score if debt/architecture shifted |
| Changelog | `docs/CHANGELOG.md` | Append milestone section |
| Phase registry | `docs/PHASES.md` | Status → `done`; dates; notes |
| Engineering dashboard | `docs/ENGINEERING-DASHBOARD.md` | Refresh all panels |

### Also when applicable

- `API.md`, `ROUTES.md`, `DATABASE.md`, `SERVICES.md`, `COMPONENTS.md`, `DEPENDENCIES.md`, `TECH-DEBT.md`
- `docs/design/DESIGN-AUDIT.md` if UI system changed
- `docs/architecture/DECISIONS.md` for new ADRs

---

## Procedure (AI or human)

1. Confirm milestone objectives met (milestone template completion checklist).
2. Inspect codebase **only if** `src/`, `prisma/`, or routes changed; otherwise document “no app delta”.
3. Update registries touched by the change set (`DOCUMENTATION-RULES.md`).
4. Append changelog.
5. Refresh live context + current state.
6. Update `PHASES.md` and dashboard.
7. Optionally run verification doc update under `docs/automation/` for infra milestones.
8. Point bootstrap / live-context at the new current phase.

---

## Automation commands

Use engineering commands:

- `Prepare release` → `.cursor/prompts/commands/prepare-release.md`
- `Generate architecture` → `.cursor/prompts/commands/generate-architecture.md`
- `Document this feature` → `.cursor/prompts/commands/document-feature.md`

---

## Definition of synchronized

Knowledge is synchronized when a new AI session reading **bootstrap → Constitution → live context → snapshot → features → changelog → health** would not be misled about what exists today.
