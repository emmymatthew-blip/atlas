# Atlas Production Setup

One-city launch first (Abuja). Measure successful discoveries — not vanity metrics.

## 1. Supabase (production project)

1. Create a new Supabase project (do not reuse local/dev).
2. Copy Project URL, anon key, and service role key.
3. Get pooled `DATABASE_URL` and direct `DIRECT_URL` from Database settings.
4. Set Auth site URL + redirect URLs to your Vercel domain.

## 2. Environment variables

Copy `.env.example` → Vercel Project Settings → Environment Variables.

Required:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL` / `DIRECT_URL`

Recommended:

- `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST`
- `POSTHOG_API_KEY` / `POSTHOG_HOST` (server)

Never commit real secrets. Rotate any key that was shared in chat or screenshots.

## 3. Database

```bash
npm run prisma:generate
npm run prisma:deploy
npm run db:rls
npm run prisma:seed
```

Seed targets for Abuja launch density:

- ≥50 businesses
- ≥100 discoveries
- ≥20 events
- ≥50 services

## 4. Vercel

1. Import the GitHub repo into Vercel.
2. Framework preset: Next.js.
3. Set env vars for Production + Preview.
4. Deploy. Confirm `npm run build` succeeds in CI/logs.
5. Smoke-test: register → feed → search → save → WhatsApp contact.

## 5. Post-deploy checks

- [ ] Auth signup/login works
- [ ] RLS applied (`npm run db:rls`)
- [ ] Admin user has `role = ADMIN` in `users`
- [ ] PostHog receives `signup_completed` / `discovery_viewed`
- [ ] `/terms`, `/privacy`, `/community-guidelines` load
- [ ] Media uploads restricted (auth + mime/size validation)

## 6. Security baseline

- Service role key only on server
- Admin routes require `ADMIN` role + audit logs for moderation actions
- Analytics sanitize strips email/phone/whatsapp/name
- Reports: users insert own rows; audit logs have no client write policies
