# Feature Completion Checklist

> Every **product feature** must pass this before release.  
> Complements `.cursor/checklists/feature.md` and `docs/workflows/QUALITY-GATES.md`.

---

## Architecture

- [ ] Fits existing feature module (or justified new module in `FEATURES.md`)
- [ ] Discovery / Business / Geo / Category boundaries respected
- [ ] No duplicate systems or parallel content roots
- [ ] Thin API route → feature service → Prisma
- [ ] Coupling noted in `DEPENDENCIES.md` if material

## Constitution compliance

- [ ] No GeoService bypass
- [ ] No hardcoded categories
- [ ] No new root entity for an existing Discovery type
- [ ] AtlasLocationPicker / CategoryPicker / create kit reused when applicable
- [ ] Engineering rules (`.cursor/rules/engineering.md`) followed

## Accessibility

- [ ] Keyboard operable primary flows
- [ ] Labels / names for controls
- [ ] Focus visible; dialogs escapable
- [ ] Not color-only status
- [ ] Reduced-motion considered for nonessential motion

## Performance

- [ ] Lists paginated / windowed when long
- [ ] Debounce / abort for search & autocomplete
- [ ] No obvious N+1 introduced
- [ ] Media reasonably optimized

## Analytics

- [ ] Key funnel events tracked (product-facing)
- [ ] No PII in properties
- [ ] Names align with analytics catalog when possible

## Responsive

- [ ] Usable ~375px width
- [ ] Touch targets adequate for primary actions
- [ ] No horizontal overflow on primary screens

## Documentation

- [ ] `DOCUMENTATION-RULES.md` applied
- [ ] Registries updated for public surface changes
- [ ] Changelog entry if milestone / user-visible
- [ ] Context updated if milestone-level

## Tests

- [ ] Happy path verified (manual or automated)
- [ ] Edge cases: empty, auth denied, failure modes
- [ ] `npm test` passes when applicable

## Error handling

- [ ] User-readable errors
- [ ] Safe API error responses (no secret leakage)
- [ ] Permission / network failures handled

## Loading states

- [ ] Loading UX for async work
- [ ] Submit buttons guarded against double-submit
- [ ] Empty states intentional (not blank)

---

## Sign-off

| Role | Name / agent | Date |
| --- | --- | --- |
| Implementer | | |
| Reviewer | | |

**Feature:** _______________  
**Ready for release workflow:** [ ] yes
