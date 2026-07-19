# Atlas Feature Registry

> Phase 4 architecture intelligence · July 19, 2026  
> Locations under `src/features/<name>`

**Maturity key:** `high` = production-shaped · `medium` = core done, gaps remain · `low` = stub/early · `infra` = supporting platform

---

## Registry

| Feature | Purpose | Key paths | Routes / API | Models (primary) | Maturity | Future improvements |
| --- | --- | --- | --- | --- | --- | --- |
| **discovery** | Core content CRUD, types, detail | `services/discovery-service`, wizards | `/discoveries`, detail pages | Discovery, Media | high | Further type-specific polish |
| **feed** | Immersive feed + ranking | `feed-service`, `feed-ranking`, recommendations | `/discover`, `/api/v1/feed` | Discovery, Interaction | high | Stronger personalization |
| **search** | FTS + hybrid ranking | `search-service`, `search-ranking-service` | `/search`, `/api/v1/search` | Discovery, SearchHistory | high | Semantic weight tuning |
| **location** | Geo Platform | `geo-service`, providers, picker | `/api/v1/locations/*` | Location, Place, GeoCache | high | Map mode UI; more providers |
| **categories** | Universal taxonomy | `category-service`, suggest | `/api/v1/categories*` | Category | high | Richer suggest UX |
| **create** | Shared create kit | pickers, uploaders, section cards | used by create routes | — | high | Keep as single kit |
| **marketplace** | Products / deals | product wizard + service | `/create/product`, `/product/[id]`, products API | Discovery | high | |
| **events** | Event listings | event-service, wizard | `/create/event`, `/event/[id]` | Discovery | high | |
| **jobs** | Job listings | job-service (+ matching stub) | `/create/job`, `/job/[id]` | Discovery | medium | Matching beyond stub |
| **properties** | Property listings | property-service (+ rec stub) | `/create/property`, `/property/[id]` | Discovery | medium | Recommendations |
| **quotes** | Quote Engine | quote-service | `/quotes/*`, `/quote/request/*`, quotes API | QuoteRequest, Quote, … | high | More SLA/analytics |
| **business** | Business profiles & growth | business-*, leads, campaigns | `/business/*`, businesses API | Business, Campaign, Lead | high | Deeper monetization UX |
| **creator** | Creators & collabs | creator-service, reputation | `/creator/*`, creators API | Profile creator fields, Collaboration | medium | |
| **interactions** | Saves, follows, collections, activity | save/follow/collection/activity | collections, saves, follows, activity | SavedItem, Follow, Collection | high | |
| **media** | Upload & processing | media-service, image-processing | `/api/v1/media/upload` | Media | high | |
| **auth** | Auth flows | auth-service | `/login`, `/register`, `/api/v1/auth` | User | high | |
| **profile** | Personal hub | hub-service | `/profile` | Profile | medium | AtlasLocationPicker wiring |
| **notifications** | In-app + devices | notification-service, devices | notifications API, devices | Notification, DeviceToken | medium | Push delivery depth |
| **analytics** | PostHog + metrics | client/server analytics | — | — | high | Expand funnel coverage |
| **ai** | Assistant, embeddings, enrichment | assistant, semantic-search, jobs | `/api/v1/ai/*`, `/assistant` | AiJob, embeddings | medium | Provider resilience |
| **admin** | Ops overview | admin-service | `/admin/*`, admin API | Report, AuditLog | medium | |
| **monetization** | Plans, promos, abuse | entitlement, promotion, … | admin monetization, business monetization | Subscription, Campaign | medium | |
| **onboarding** | First-run | feature module | `(onboarding)` group | Profile | medium | |
| **locale** | i18n foundations | feature module | — | Profile country | low–medium | Expand locales |
| **mobile** | Mobile/PWA helpers | feature module | PWA public assets | DeviceToken | medium | Native later |
| **users** | User utilities | feature module | `/api/v1/me` (shared) | User, Profile | medium | |

---

## Dependencies (feature → feature)

```mermaid
flowchart LR
  create --> location
  create --> categories
  marketplace --> create
  events --> create
  jobs --> create
  properties --> create
  discovery --> categories
  discovery --> location
  feed --> discovery
  search --> discovery
  search --> location
  quotes --> discovery
  quotes --> business
  business --> location
  business --> categories
  feed --> interactions
  profile --> location
```

---

## Reusable components (cross-feature)

- `AtlasLocationPicker`, `CategoryPicker`, create kit (`src/features/create`)
- `DiscoveryCardFrame` and detail patterns (`discovery`)
- UI primitives (`src/components/ui`)
- `AppShell` layout

---

## Notes

- Content verticals are **Discovery types**, not separate root entities (Constitution).
- Stubs called out: `job-matching-stub`, `property-recommendation-stub`.
- Deprecated geo wrappers (`google-places.ts`, `resolve-geo.ts`) re-export GeoService path — prefer GeoService directly.
