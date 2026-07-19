# Atlas Authentication Test Checklist

Use this after auth changes. Auth is owned by **Supabase Auth**; `public.users` / `public.profiles` link by `auth.users.id`. Passwords are never stored in app tables.

## Prerequisites

- [ ] `.env` and `.env.local` have real `SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, anon key, service role key
- [ ] `DATABASE_URL` / `DIRECT_URL` point at Supabase Postgres (pooler)
- [ ] `npm run db:rls` succeeded (trigger `on_auth_user_created` + RLS)
- [ ] Supabase Auth email confirmation setting understood (on/off)

## Registration

- [ ] Open `/register`
- [ ] Validation rejects short passwords / invalid email
- [ ] New user can register
- [ ] Success toast (or “confirm email” message if confirmation is required)
- [ ] User appears in Supabase Dashboard → Authentication → Users
- [ ] Row exists in `public.users` with same id
- [ ] Row exists in `public.profiles` for that user

## Login

- [ ] Open `/login`
- [ ] Wrong password shows “Invalid email or password.”
- [ ] Existing user can login
- [ ] Redirect honors `?next=` (e.g. `/login?next=/profile` → `/profile`)
- [ ] Refresh keeps session (still signed in on `/profile`)

## Protected routes

- [ ] Logged out `/profile` → `/login?next=/profile`
- [ ] Logged out `/create` → login redirect
- [ ] Logged in `/profile` and `/create` load
- [ ] `/discover` and `/search` stay public

## Logout

- [ ] Profile → Sign out
- [ ] Session cleared
- [ ] Redirect to `/login`
- [ ] `/profile` requires login again

## Error cases

- [ ] Duplicate email → clear “already exists” message
- [ ] Unconfirmed email (if enabled) → clear confirmation message
- [ ] Offline / network failure → network error message
