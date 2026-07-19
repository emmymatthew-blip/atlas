# Atlas AI Development Workflow

> Phase 1 foundation. Use with `.cursor/prompts`, `.cursor/checklists`, and `.cursor/context`.

---

## Pipeline

```
Idea
  ↓
Architecture Review
  ↓
Implementation
  ↓
Documentation
  ↓
Review
  ↓
Refinement
  ↓
Commit
  ↓
Deployment
```

---

## 1. Idea

Capture the user problem, not just a solution.

- Who benefits?
- What exists already in Atlas?
- Is this a new system or an extension?

Artifacts: short note or `.cursor/templates/feature-template.md` draft.

---

## 2. Architecture Review

Use `.cursor/prompts/architecture.md`.

- Read project overview + relevant `/docs`
- Compare 2–3 options
- Decide data model, API, and UI surfaces
- Explicit non-goals

Do **not** start large implementation until the approach is clear.

---

## 3. Implementation

Use `.cursor/prompts/feature.md` (or bugfix/refactor as appropriate).

- Follow feature-folder patterns
- Thin API routes; logic in services
- Zod validation at boundaries
- Reuse Geo / Category / Create kit components
- Keep diffs focused

Track progress against `.cursor/checklists/feature.md`.

---

## 4. Documentation

Use `.cursor/prompts/documentation.md`.

- Update product docs only when behavior/architecture changed
- Update `.cursor/context/current-state.md` for milestone-level work
- Never document secrets

---

## 5. Review

Use `.cursor/prompts/review.md` + `.cursor/checklists/review.md`.

- Correctness, security, a11y, performance, mobile
- Analytics & tests
- Blocking vs non-blocking feedback

---

## 6. Refinement

Address blocking review items with minimal additional scope.

Re-run verification for touched flows.

---

## 7. Commit

- Commit when asked / when the milestone is ready
- Clear message focused on **why**
- Do not commit `.env`, tokens, or local secrets
- Do not amend shared history unless explicitly requested

---

## 8. Deployment

Use `.cursor/checklists/release.md`.

- Build + tests
- Migrations
- Env vars documented in `.env.example`
- Smoke critical paths
- Update current-state memory

---

## Agent operating rules

1. Prefer existing Atlas patterns over new frameworks
2. Do not change business logic in AI-infra-only milestones
3. Use MCP tools when configured (GitHub, docs, browser) instead of guessing
4. Keep Phase gates honest — incomplete work stays in `current-state.md` pending list
5. After milestones: run `docs/workflows/KNOWLEDGE-SYNC.md` and update `docs/PHASES.md`
6. Prefer engineering commands under `.cursor/prompts/commands/` for repeatable tasks

---

## Related Phase 5 workflows

| Doc | Role |
| --- | --- |
| `docs/PHASES.md` | Master phase registry |
| `docs/workflows/FEATURE-LIFECYCLE.md` | Feature stages |
| `docs/workflows/DOCUMENTATION-RULES.md` | Auto-doc triggers |
| `docs/workflows/KNOWLEDGE-SYNC.md` | Post-milestone regen |
| `docs/workflows/RELEASE.md` | Ship pipeline |
| `docs/ENGINEERING-DASHBOARD.md` | Status board |
| `docs/automation/ENGINEERING-COMMANDS.md` | Command catalog |
