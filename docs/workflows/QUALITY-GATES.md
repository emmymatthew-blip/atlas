# Atlas Quality Gates

> Every feature is **incomplete** until these gates pass.  
> Use with `.cursor/checklists/feature.md`, `review.md`, `release.md`.  
> Authority: `docs/architecture/ATLAS-CONSTITUTION.md`

---

## Gate overview

```
Architecture → UX → Accessibility → Performance → Security → Testing → Documentation → Analytics
```

All gates apply to user-facing work. Pure docs/infra milestones may N/A product UX gates but must still document and verify scope.

---

## 1. Architecture

- [ ] Fits Discovery / Business / Geo / Category boundaries
- [ ] No duplicate entities or parallel systems
- [ ] Uses GeoService for geography; category-service for taxonomy
- [ ] Extends existing feature modules when possible
- [ ] API under `/api/v1` with Zod validation

**Fail if:** New vendor called ad hoc; hardcoded categories; second content model for an existing Discovery type.

---

## 2. UX

- [ ] Mobile-first layout verified
- [ ] Loading, empty, and error states present
- [ ] Reuses AtlasLocationPicker / CategoryPicker / create kit when applicable
- [ ] Aligns with Atlas Pulse (dark-first, restrained chrome)

**Fail if:** Broken narrow viewport; blank loading; invents a one-off location dropdown.

---

## 3. Accessibility

- [ ] Keyboard operable primary flows
- [ ] Labels / ARIA as needed
- [ ] Focus not trapped incorrectly
- [ ] Contrast acceptable on dark theme
- [ ] Reduced-motion considered for nonessential animation

**Fail if:** Icon-only controls without names; dialogs not escapable.

---

## 4. Performance

- [ ] Lists paginated or windowed when long
- [ ] Search/autocomplete debounced; in-flight requests cancellable where applicable
- [ ] No obvious N+1 queries introduced
- [ ] Images/media reasonably optimized

**Fail if:** Unbounded `findMany` on hot paths; geo called in a tight loop without cache.

---

## 5. Security

- [ ] AuthZ checked server-side for mutations
- [ ] No secrets in client or git
- [ ] Inputs validated (Zod)
- [ ] Errors do not leak internals/secrets

**Fail if:** Trusting client-sent `ownerId`; logging tokens.

---

## 6. Testing

- [ ] Happy path verified (manual or automated)
- [ ] Edge cases considered (permission denied, offline, empty)
- [ ] `npm test` / relevant suites still pass when practical

**Fail if:** Untested money/trust flows (quotes, jobs, properties) changed with zero verification notes.

---

## 7. Documentation

- [ ] Topic docs updated if contracts changed
- [ ] `.env.example` updated for new env vars (empty placeholders)
- [ ] Milestone memory updated when milestone-level (`current-state.md`)

**Fail if:** New public API with zero doc trail.

---

## 8. Analytics

- [ ] Meaningful funnel events added when product behavior ships
- [ ] No PII in properties
- [ ] Event names consistent with analytics catalog when possible

**Fail if:** Tracking raw email/phone/message bodies.

---

## Sign-off

| Role | Sign-off |
| --- | --- |
| Implementer | Gates 1–8 considered |
| Reviewer | Blocking gaps listed or approved |
| Release | `release.md` checklist for deploy |

A feature may ship with **documented** known limitations only if non-blocking and tracked in `current-state.md` pending work.
