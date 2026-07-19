# Release Workflow

> Development → production for Atlas.  
> Use with `.cursor/checklists/release.md` and quality gates.

---

## Pipeline

```
Development
  → Review
  → QA
  → Documentation
  → Merge
  → Deploy
  → Verification
```

---

## 1. Development

- Work on a focused branch / change set.
- Follow Constitution and feature lifecycle.
- Keep routes thin; services own rules.
- No secrets in commits.

**Exit:** Feature complete locally; tests green or justified.

---

## 2. Review

- Fill applicable `.cursor/templates/reviews/*`.
- Architecture + security for sensitive surfaces.
- Personas as needed (`docs/ai/PERSONAS.md`).

**Exit:** Review comments addressed or tracked.

---

## 3. QA

- `.cursor/checklists/feature-completion.md`
- `docs/workflows/QUALITY-GATES.md`
- Smoke: auth, feed, search, create, geo (if keys), quotes/business if touched.

**Exit:** QA sign-off or explicit risk acceptance.

---

## 4. Documentation

- Apply `DOCUMENTATION-RULES.md`.
- If milestone: `KNOWLEDGE-SYNC.md`.
- Update `.env.example` for new env vars (never real secrets).

**Exit:** Docs match shipped behavior.

---

## 5. Merge

- Prefer small, reviewable PRs.
- Do not force-push protected defaults.
- Ensure CI / `npm test` / lint expectations met when configured.

**Exit:** Mainline updated.

---

## 6. Deploy

- Apply migrations with agreed Prisma process (`prisma migrate deploy` or team runbook).
- Configure env in target (Supabase, PostHog, Geo keys, etc.).
- Deploy Next.js app per hosting runbook.

**Exit:** Deployment succeeded; rollback plan known.

---

## 7. Verification

- `GET /api/v1/health`
- Smoke critical user paths in target env
- Confirm analytics (if required)
- Watch errors / logs briefly post-deploy
- Note issues in live context / changelog if lasting

**Exit:** Release verified or rolled back.

---

## Related checklists

- `.cursor/checklists/release.md`
- `.cursor/prompts/commands/prepare-release.md`
