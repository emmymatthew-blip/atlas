# Atlas

Global discovery platform — project foundation.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (Auth, PostgreSQL, Storage)
- Prisma ORM

## Setup

```bash
cp .env.example .env.local
# Also sync values into .env for Prisma CLI
npm install
npx prisma generate
npm run dev
```

## Required environment variables

See `.env.example`:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (browser)

## Architecture

```text
Component → Hook → Service → API → Database
```

- Supabase Auth owns credentials (`auth.users`)
- Public User profiles link to `auth.users` — never duplicate credentials
- Discovery is the core entity; DiscoveryCard is the UI component
- Place is a future core entity
- Feed is the primary product surface

## Status

See [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md).
