# Feature Lifecycle

> End-to-end lifecycle for Atlas features.  
> Use with `.cursor/templates/feature-template.md`, quality gates, and knowledge sync.

---

## Stages

```
Proposal
  → Architecture Review
  → Implementation
  → Testing
  → Documentation
  → QA
  → Release
  → Maintenance
  → Deprecation (when applicable)
```

---

## 1. Proposal

**Goal:** Define the user problem and success criteria.

- Capture problem, user, metrics (feature template).
- Search existing features (`docs/architecture/FEATURES.md`) — extend before inventing.
- Mark Constitution risks early (Geo, categories, Discovery types).

**Exit:** Written proposal; owner assigned; in/out scope clear.

---

## 2. Architecture Review

**Goal:** Choose an approach that fits Atlas.

- Read Constitution + relevant registries.
- Compare alternatives; log major choices in `docs/architecture/DECISIONS.md`.
- Confirm module ownership under `src/features/<name>`.
- API shape under `/api/v1`; Zod at boundaries.

**Exit:** Approved approach; non-goals listed; review template filled (architecture).

**Fail if:** Parallel content model; bypasses GeoService/category-service.

---

## 3. Implementation

**Goal:** Ship the smallest correct increment.

- Thin routes → feature services → Prisma.
- Reuse create kit / AtlasLocationPicker / CategoryPicker when applicable.
- No drive-by refactors outside milestone scope.

**Commands:** `.cursor/prompts/commands/review-feature.md` mid-flight if needed.

---

## 4. Testing

**Goal:** Prove happy path + critical edges.

- Vitest for services/pure logic where present.
- Manual smoke for UI flows.
- Cover auth denial, empty states, offline/geo failure where relevant.

---

## 5. Documentation

**Goal:** Keep AI and humans synchronized.

Follow `docs/workflows/DOCUMENTATION-RULES.md` — registries, changelog, context, health as needed.

---

## 6. QA

**Goal:** Cross-cutting quality before release.

- `.cursor/checklists/feature-completion.md`
- `docs/workflows/QUALITY-GATES.md`
- Review templates: frontend, a11y, performance, security as applicable.
- Persona: QA Engineer when useful.

---

## 7. Release

**Goal:** Merge and deploy safely.

See `docs/workflows/RELEASE.md` and `.cursor/checklists/release.md`.

---

## 8. Maintenance

**Goal:** Keep the feature healthy.

- Fix defects without expanding scope blindly.
- Update tech debt / health when patterns emerge.
- Regenerate registries if public surface drifts.

---

## 9. Deprecation

**Goal:** Remove or replace without stranding users or AI context.

1. Mark deprecated in `FEATURES.md` and component/service registries.
2. Provide migration path (code + docs).
3. Remove callers; then delete code.
4. Changelog + decision log entry.
5. Knowledge sync.

**Example candidates:** overlapping location pickers; `discovery-detail-legacy`.

---

## Related

| Doc | Role |
| --- | --- |
| `docs/workflows/DOCUMENTATION-RULES.md` | What to update when code changes |
| `docs/workflows/KNOWLEDGE-SYNC.md` | Post-milestone regeneration |
| `docs/workflows/RELEASE.md` | Ship pipeline |
| `.cursor/checklists/feature-completion.md` | Feature DoD |
| `docs/PHASES.md` | Milestone status |
