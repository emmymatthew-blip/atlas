# Atlas SQL extras

## `rls_policies.sql`

Row Level Security + auth sync trigger for Supabase.

Apply after schema migrations:

```bash
npm run db:rls
```

Requires:

- `DATABASE_URL` or `DIRECT_URL` pointing at Supabase Postgres
- `auth` schema present (Supabase project)

## `storage_buckets.sql`

Creates Supabase Storage buckets:

- `discoveries`
- `businesses`
- `avatars`

Plus public-read / authenticated-write policies.

Run in the Supabase SQL editor after project setup.

