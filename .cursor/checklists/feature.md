# Feature Checklist

Use before marking a feature ready for review.

## Scope

- [ ] Problem and user outcome written down
- [ ] Touches only intended features/files
- [ ] No unrelated refactors

## Documentation

- [ ] Relevant `/docs` or `.cursor/context` updated if behavior/architecture changed
- [ ] Public API / env vars documented if added
- [ ] Changelog / milestone notes if required

## Accessibility

- [ ] Keyboard reachable for interactive controls
- [ ] Meaningful labels / ARIA where needed
- [ ] Focus states visible
- [ ] Not color-only status communication

## Performance

- [ ] No unnecessary client waterfalls
- [ ] Lists paginated or virtualized when long
- [ ] Images sized / lazy-loaded when appropriate
- [ ] Expensive work debounced or cached

## Mobile responsiveness

- [ ] Usable at ~375px width
- [ ] Touch targets ≥ ~40–44px where primary
- [ ] No horizontal overflow

## Loading states

- [ ] Skeletons or spinners for async work
- [ ] Buttons disabled while submitting
- [ ] Empty states designed (not blank screens)

## Error states

- [ ] User-readable errors
- [ ] Network / permission failures handled
- [ ] No secret leakage in error messages

## Analytics

- [ ] Key funnel events tracked (if product-facing)
- [ ] No PII in event properties
- [ ] Event names match analytics catalog when possible

## Testing

- [ ] Happy path verified manually or automated
- [ ] Edge cases considered (empty, denied permission, offline)
- [ ] Existing tests still pass (`npm test` when applicable)

## Documentation (ship)

- [ ] Feature notes added for the next agent/human
- [ ] `current-state.md` updated if milestone-level
