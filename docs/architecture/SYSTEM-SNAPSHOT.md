# Atlas System Snapshot

> **Generated:** July 19, 2026 · AI Development Platform Phase 4  
> **Method:** Static codebase inspection (no runtime probing)  
> **Authority companion:** `docs/architecture/ATLAS-CONSTITUTION.md`

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js **16.2** (App Router) |
| UI | React **19**, Tailwind **4**, Base UI / shadcn-style |
| Language | TypeScript 5 |
| ORM | Prisma **7.8** + `@prisma/adapter-pg` |
| DB | PostgreSQL (Supabase) |
| Auth | Supabase Auth (`@supabase/ssr`) |
| Analytics | PostHog |
| Media | Cloudinary + sharp |
| Validation | Zod 4 |
| Tests | Vitest |
| Motion | framer-motion |
| Icons | lucide-react |

---

## Folder structure (top level)

```
atlas/
  .cursor/          # AI platform (rules, personas, MCP, context)
  docs/             # Product + architecture intelligence
  prisma/           # schema, migrations, seeds
  public/           # PWA, icons, offline
  scripts/          # ops helpers
  src/
    app/            # routes + api/v1
    features/       # domain modules (26)
    components/     # shared UI
    lib/            # prisma, auth, supabase, env
    hooks/          # shared hooks barrel
    config/         # design tokens etc.
    generated/      # Prisma client
  tests/
```

---

## Major features (`src/features/`)

`admin` · `ai` · `analytics` · `auth` · `business` · `categories` · `create` · `creator` · `discovery` · `events` · `feed` · `interactions` · `jobs` · `locale` · `location` · `marketplace` · `media` · `mobile` · `monetization` · `notifications` · `onboarding` · `profile` · `properties` · `quotes` · `search` · `users`

See [FEATURES.md](./FEATURES.md).

---

## Route hierarchy

| Group | Role |
| --- | --- |
| `src/app/page.tsx` | Entry / marketing redirect surface |
| `(app)/` | Primary product shell (`AppShell`) |
| `(auth)/` | Login / register |
| `(marketing)/` | Privacy, terms, guidelines |
| `(onboarding)/`, `(customer)/`, `(business)/` | Additional route groups (layouts present) |
| `api/v1/` | ~69 route handlers |

**Counts:** ~41 `page.tsx` · 5 layouts · **0** dedicated `loading.tsx` / `error.tsx` files observed  
See [ROUTES.md](./ROUTES.md).

---

## Services

~**83** service modules under `src/features/*/services/`.  
Central platforms: `GeoService`, discovery/feed/search ranking, quotes, business growth, AI enrichment.  
See [SERVICES.md](./SERVICES.md).

---

## Shared components

`src/components/`: `ui` (button, card, dialog, input, sheet, skeleton…), `layout`, `forms`, `media`, `motion`, `providers`, `pwa`, `share`, `cta`, `common`, `legal`.  
Create kit: `src/features/create`.  
See [COMPONENTS.md](./COMPONENTS.md).

---

## Hooks & context

- Shared: `src/hooks/index.ts`
- Feature hooks (e.g. location `useLocation`) under feature folders
- React context via `src/components/providers` (theme, analytics)
- No Redux/Zustand global store observed

---

## Middleware / session

- `src/proxy.ts` — Next proxy matching most paths; delegates to `updateSession` (`src/lib/supabase/middleware.ts`)
- Page guards: `src/lib/route-protection.ts` (`requirePageAuth`, `requirePageUser`)

---

## Libraries (`src/lib`)

`auth`, `prisma`, `pg-pool`, `env`, `cloudinary`, `format`, `seo`, `serialize`, `share`, `offline/*`, `validation/*`, `supabase/*`, `pwa/*`, `route-protection`

---

## Build system

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next dev |
| `npm run build` / `start` | Production |
| `npm run lint` / `format` | Quality |
| `prisma:*` / `db:*` | Generate, migrate, seed, studio |
| `npm test` | Vitest |

Config: `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `prisma.config.ts`, `eslint.config.mjs`

---

## Environment (documented)

See `.env.example`:

- App URL, Supabase (server + `NEXT_PUBLIC_*`)
- `DATABASE_URL` / `DIRECT_URL`
- PostHog, OpenAI (optional)
- Geo: `GEO_PROVIDER`, `GEO_CACHE_TTL_HOURS`, `GOOGLE_MAPS_API_KEY`, …

---

## System architecture (Mermaid)

```mermaid
flowchart TB
  subgraph Client
    UI[App Router UI]
    PWA[PWA / offline]
  end
  subgraph Next["Next.js"]
    Pages[Pages / Layouts]
    API["/api/v1"]
    Proxy[proxy.ts session]
  end
  subgraph Features
    Disc[Discovery / Feed]
    Geo[GeoService]
    Search[Search]
    Biz[Business]
    Quote[Quotes]
    Create[Create kit]
  end
  subgraph Data
    Prisma[Prisma]
    PG[(Postgres / Supabase)]
  end
  subgraph External
    SB[Supabase Auth]
    Maps[Maps providers]
    Cloud[Cloudinary]
    PH[PostHog]
  end
  UI --> Pages
  UI --> API
  Proxy --> SB
  API --> Features
  Pages --> Features
  Features --> Prisma --> PG
  Geo --> Maps
  Features --> Cloud
  Features --> PH
```

---

## Visual architecture

Additional Mermaid diagrams (feature relationships, request flow, Geo, Quotes, Discovery/Search/Business): [DEPENDENCIES.md](./DEPENDENCIES.md).  
ER diagram: [DATABASE.md](./DATABASE.md).

---

## Related registries

| Doc | Contents |
| --- | --- |
| [FEATURES.md](./FEATURES.md) | Feature registry |
| [ROUTES.md](./ROUTES.md) | Pages & API routes |
| [DATABASE.md](./DATABASE.md) | Prisma intelligence |
| [API.md](./API.md) | Endpoint registry |
| [COMPONENTS.md](./COMPONENTS.md) | UI registry |
| [SERVICES.md](./SERVICES.md) | Service registry |
| [DEPENDENCIES.md](./DEPENDENCIES.md) | Coupling graph + flow diagrams |
| [TECH-DEBT.md](./TECH-DEBT.md) | Debt & smells |
| [HEALTH.md](./HEALTH.md) | Health scores |
| [ARCHITECTURE-VERIFICATION.md](./ARCHITECTURE-VERIFICATION.md) | Phase 4 verification |
| [../design/DESIGN-AUDIT.md](../design/DESIGN-AUDIT.md) | Design audit |
| [../../.cursor/bootstrap.md](../../.cursor/bootstrap.md) | AI session bootstrap |
