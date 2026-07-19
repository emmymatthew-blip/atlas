# Milestone Template

> Copy this file when starting a milestone.  
> On completion: update `docs/PHASES.md`, run knowledge sync, append `docs/CHANGELOG.md`.

---

## Meta

| Field | Value |
| --- | --- |
| Phase / Milestone ID | |
| Title | |
| Owner | |
| Status | planned \| in_progress \| done \| blocked |
| Started | YYYY-MM-DD |
| Completed | YYYY-MM-DD |
| Dependencies | |

---

## Objectives

- 

---

## Requirements

### In scope

- 

### Out of scope

- 

### Constraints

- [ ] No Constitution violations (Discovery / GeoService / category-service)
- [ ] Other: 

---

## Implementation

### Approach

### Touch points (paths)

### Risks

---

## Documentation

Update when behavior or architecture changes (see `docs/workflows/DOCUMENTATION-RULES.md`):

- [ ] `docs/architecture/FEATURES.md` (if feature surface changed)
- [ ] `docs/architecture/API.md` / `ROUTES.md` / `DATABASE.md` / `SERVICES.md` / `COMPONENTS.md` as applicable
- [ ] `docs/architecture/SYSTEM-SNAPSHOT.md` (major structural change)
- [ ] `docs/CHANGELOG.md`
- [ ] `.cursor/context/live-context.md` + `current-state.md`
- [ ] `docs/architecture/HEALTH.md` (if health materially shifts)
- [ ] `docs/PHASES.md`
- [ ] `docs/ENGINEERING-DASHBOARD.md`
- [ ] Decision entry in `docs/architecture/DECISIONS.md` (if architectural)

---

## Testing

- [ ] Unit / Vitest (if applicable)
- [ ] Manual smoke paths listed:
- [ ] Quality gates: `docs/workflows/QUALITY-GATES.md`

---

## Review

Use templates under `.cursor/templates/reviews/` as applicable:

- [ ] Architecture
- [ ] Database
- [ ] Frontend
- [ ] Backend
- [ ] Accessibility
- [ ] Performance
- [ ] Security
- [ ] Documentation

Personas: see `docs/ai/PERSONAS.md`.

---

## Completion checklist

- [ ] Objectives met
- [ ] Requirements satisfied / explicitly deferred
- [ ] Feature completion checklist (`.cursor/checklists/feature-completion.md`) if product feature
- [ ] Documentation sync complete (`docs/workflows/KNOWLEDGE-SYNC.md`)
- [ ] `docs/PHASES.md` updated to `done`
- [ ] Changelog appended
- [ ] No unintended app/DB/route/UI changes (or intentional and reviewed)
- [ ] Ready for release workflow if shipping (`docs/workflows/RELEASE.md`)

---

## Notes

