# Milestone 10 — Security Review Notes

Date: 2026-07-16

## Verified in code

| Area | Status | Notes |
|------|--------|-------|
| Authentication | OK | Supabase Auth + `ensurePublicUser` / `getAuthUser` on protected APIs |
| Authorization | OK | Admin actions use `requireRole(["ADMIN"])` |
| RLS policies | OK | Extended for `reports` (own insert/select) and `audit_logs` (enabled, no client writes) |
| API validation | OK | Zod schemas on auth, discovery, business, search, reports, admin actions |
| File uploads | OK | Authenticated upload route with mime/size checks (existing media pipeline) |
| Secrets | OK | `.env.example` placeholders only; no service role in client bundles |
| Unsafe queries | OK | Prisma parameterized queries; search FTS uses tagged template with bound params |
| Analytics privacy | OK | `sanitizeProperties` strips email/phone/whatsapp/name |

## Follow-ups before public launch

1. Apply migrations + RLS on the **production** Supabase project.
2. Confirm storage bucket policies for media.
3. Assign admin role only to trusted operators.
4. Rotate any keys used in local `.env` before production.
