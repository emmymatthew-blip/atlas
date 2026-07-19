# Release Checklist

Use before deploy / production promote.

## Documentation

- [ ] Release notes drafted
- [ ] Env var changes listed in `.env.example` (no secrets)
- [ ] Runbooks / MCP docs updated if tooling changed

## Accessibility

- [ ] Critical flows keyboard-testable
- [ ] Auth and create flows usable

## Performance

- [ ] `npm run build` succeeds
- [ ] No known catastrophic regressions in feed/search/create

## Mobile responsiveness

- [ ] Smoke test discover, search, create on mobile width

## Loading states

- [ ] Primary screens show intentional loading UX

## Error states

- [ ] API failures surface safely
- [ ] Health check (`/api/v1/health`) OK in target env

## Analytics

- [ ] PostHog keys configured for target env (if required)
- [ ] Smoke: one client event appears in debug/dev

## Testing

- [ ] `npm test` green
- [ ] Manual smoke: login, feed, search, create (or agreed subset)
- [ ] Geo: autocomplete / current location if keys present

## Documentation

- [ ] `current-state.md` updated
- [ ] Known issues listed

## Ops

- [ ] Migrations applied (`prisma migrate deploy` / agreed process)
- [ ] Rollback plan known
- [ ] Secrets rotated if any exposure occurred
