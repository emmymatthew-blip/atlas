# Review Checklist

Use before approving a PR or agent diff.

## Correctness

- [ ] Implements the requested behavior only
- [ ] Matches existing Atlas patterns (features/, services/, Zod schemas)
- [ ] No duplicate systems introduced

## Documentation

- [ ] Docs updated when contracts change
- [ ] Comments only where intent is non-obvious

## Accessibility

- [ ] Interactive elements labeled
- [ ] Dialogs / pickers keyboard usable
- [ ] Contrast acceptable in dark (default) theme

## Performance

- [ ] No N+1 query smells in new services
- [ ] Client fetches aborted/debounced when typing
- [ ] Bundle impact considered for new deps

## Mobile responsiveness

- [ ] Layout checked on narrow viewport
- [ ] Sticky/fixed chrome does not obscure CTAs

## Loading & errors

- [ ] Loading UX present
- [ ] Error UX present and recoverable
- [ ] Offline / fallback considered for geo/network features

## Analytics

- [ ] New user actions instrumented if they matter to funnel
- [ ] Properties sanitized

## Testing

- [ ] Critical paths exercised
- [ ] Migrations / seeds noted if schema touched (schema changes need explicit milestone)

## Documentation

- [ ] Review notes clear for merge
- [ ] Security: no secrets in diff
