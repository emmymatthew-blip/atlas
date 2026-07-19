# Automatic Documentation Rules

> Whenever a **feature or public surface** changes, documentation must stay accurate.  
> Authority: Constitution + Phase 4 registries + Phase 5 sync.

Agents and humans **must** apply these rules before marking work complete.

---

## Trigger matrix

| Change type | Required updates |
| --- | --- |
| New / changed feature module | `FEATURES.md`, `CHANGELOG.md`, `live-context.md` / `current-state.md` |
| New / changed API route | `API.md`, `CHANGELOG.md`; often `SERVICES.md` |
| New / changed page or layout | `ROUTES.md`, `CHANGELOG.md` |
| Schema / migration | `DATABASE.md`, `CHANGELOG.md`, `DECISIONS.md` if architectural |
| New / shared component pattern | `COMPONENTS.md`; design audit if visual system shifts |
| New / changed service | `SERVICES.md`, `DEPENDENCIES.md` if coupling changes |
| Milestone complete | Full knowledge sync (`KNOWLEDGE-SYNC.md`) + `PHASES.md` + dashboard |
| Major architecture decision | `DECISIONS.md` + relevant registries |
| Health / debt material change | `HEALTH.md`, `TECH-DEBT.md` |

---

## Always update on feature change

1. **Architecture** — snapshot and/or affected registry (`SYSTEM-SNAPSHOT`, `FEATURES`, `DEPENDENCIES` as needed)
2. **API docs** — `docs/architecture/API.md` when endpoints change
3. **Feature registry** — `docs/architecture/FEATURES.md`
4. **Changelog** — `docs/CHANGELOG.md` (append; do not rewrite history)
5. **Current context** — `.cursor/context/live-context.md` and `current-state.md`
6. **Health report** — `docs/architecture/HEALTH.md` when scores or risks change

Also strongly recommended:

- `docs/PHASES.md` if this was a named milestone
- `docs/ENGINEERING-DASHBOARD.md` after milestones
- Constitution verification only if rules themselves changed

---

## Do not

- Leave registries stale after shipping public API or feature folders
- Document secrets or real API keys
- Invent endpoints/models in docs that do not exist in code
- Skip changelog for milestone-level work

---

## Quick agent checklist

```
[ ] FEATURES.md
[ ] API.md / ROUTES.md / DATABASE.md / SERVICES.md / COMPONENTS.md (as touched)
[ ] CHANGELOG.md
[ ] live-context.md + current-state.md
[ ] HEALTH.md (if material)
[ ] PHASES.md + ENGINEERING-DASHBOARD.md (milestones)
[ ] DECISIONS.md (architecture choices)
```

Full regeneration procedure: `docs/workflows/KNOWLEDGE-SYNC.md`.
