# Atlas Route Registry

> Phase 4 · App Router inventory · July 19, 2026  
> Source of truth for pages, layouts, and navigation. Session edge: `src/proxy.ts`.

---

## Layout hierarchy

```
src/app/layout.tsx                          Root (ThemeProvider, fonts, metadata)
├── (app)/layout.tsx                        Authenticated app shell (AppShell)
├── (auth)/layout.tsx                       Auth chrome
├── (marketing)/layout.tsx                  Marketing chrome
├── (business)/layout.tsx                   Business area layout
├── (onboarding)/                           Onboarding group (pages as present)
└── (customer)/                             Customer group (pages as present)
```

**Special files:** No `loading.tsx` or `error.tsx` found under `src/app` (gap — see TECH-DEBT).

---

## Protection model

| Layer | Mechanism | Notes |
| --- | --- | --- |
| Edge session | `src/proxy.ts` → Supabase `updateSession` | Cookie refresh |
| Page guards | `src/lib/route-protection.ts` | Public vs protected |
| API | Per-route auth helpers | See `API.md` |

**Public (typical):** `/`, marketing, login/register, discover/search browse patterns per `route-protection`.  
**Protected (typical):** create flows, profile, business dashboards, quotes inbox, admin, `/me` APIs.

---

## App Router pages (inventory)

### Marketing & entry
| Path | File | Notes |
| --- | --- | --- |
| `/` | `(marketing)/page.tsx` | Landing |
| Marketing siblings | under `(marketing)/` | Public |

### Auth
| Path | File |
| --- | --- |
| `/login` | `(auth)/login/page.tsx` |
| `/register` | `(auth)/register/page.tsx` |

### Core discovery (app)
| Path | Notes |
| --- | --- |
| `/discover` | Feed |
| `/discoveries` | List / manage |
| `/discoveries/[id]` | Discovery detail |
| `/search` | Search experience |
| `/assistant` | AI assistant UI |

### Create flows
| Path | Notes |
| --- | --- |
| `/create` | Create hub |
| `/create/service` | Service wizard |
| `/create/product` | Product wizard |
| `/create/event` | Event wizard |
| `/create/job` | Job wizard |
| `/create/property` | Property wizard |

### Typed detail pages
| Path | Notes |
| --- | --- |
| `/service/[id]` | Service detail |
| `/product/[id]` | Product detail |
| `/event/[id]` | Event detail |
| `/job/[id]` | Job detail |
| `/property/[id]` | Property detail |

### Social / personal
| Path | Notes |
| --- | --- |
| `/profile` | Personal hub |
| `/collections` | Collections list |
| `/collections/[id]` | Collection detail |
| `/saves` | Saved items |
| `/activity` | Activity |

### Quotes
| Path | Notes |
| --- | --- |
| `/quotes` | Quotes hub |
| `/quotes/[id]` | Quote detail |
| `/quote/request/[discoveryId]` | Request wizard |

### Business
| Path | Notes |
| --- | --- |
| `/business` | Business home / dashboard |
| `/business/*` | Growth, profile, monetization surfaces |

### Creator
| Path | Notes |
| --- | --- |
| `/creator/*` | Creator surfaces |

### Admin
| Path | Notes |
| --- | --- |
| `/admin/*` | Ops dashboards |

---

## Dynamic routes

- `[id]`, `[discoveryId]`, and similar segment params on detail / quote / collection pages.
- API dynamic segments under `/api/v1/.../[id]/...`.

---

## API route tree (summary)

Base: `src/app/api/v1/`

| Namespace | Examples |
| --- | --- |
| `auth` | login/register/session |
| `me` | current user |
| `discoveries` | CRUD |
| `feed` | feed |
| `search` | search |
| `locations` | autocomplete, resolve, reverse, nearby, prefetch, static-map |
| `categories` | list, suggest |
| `media` | upload |
| `quotes` | request/respond |
| `businesses` | CRUD / growth |
| `products` / events / jobs / properties | type APIs |
| `saves` / `follows` / `collections` / `activity` | interactions |
| `notifications` / `devices` | engagement |
| `ai` | assistant, embeddings jobs |
| `admin` | moderation, monetization |
| `creators` | creator APIs |

Full endpoint table: [`API.md`](./API.md).

---

## Navigation hierarchy (conceptual)

```mermaid
flowchart TD
  Home["/"] --> Discover["/discover"]
  Home --> Search["/search"]
  Discover --> Detail["typed detail / discoveries/id"]
  Search --> Detail
  AppShell --> Create["/create/*"]
  AppShell --> Profile["/profile"]
  AppShell --> Business["/business/*"]
  AppShell --> Quotes["/quotes"]
  Detail --> QuoteReq["/quote/request/id"]
```

Config sources: `src/config/navigation.ts`, site/design tokens.

---

## Gaps

1. No route-level `loading.tsx` / `error.tsx` boundaries.
2. Multiple route groups — keep auth/marketing/app boundaries clear in new pages.
3. Prefer documenting new pages here when shipping features (regenerate or append).
