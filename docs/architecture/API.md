# Atlas API Registry

> Phase 4 · `src/app/api/v1` · ~69 route files · July 19, 2026  
> Convention: thin route handlers → feature services → Prisma. Validation via Zod schemas in features.

**Auth legend:** `public` · `session` (logged-in) · `owner` · `admin` · `mixed` (read public / write session)

**Errors (typical):** `400` validation · `401` unauthenticated · `403` forbidden · `404` missing · `429` rate (where applied) · `500` unexpected

---

## Platform

| Method | Route | Auth | Validation / I/O | Service deps | Notes |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/v1/health` | public | health payload | — | Liveness |
| POST | `/api/v1/auth` | public | `signInSchema` / `signUpSchema` | auth-service, analytics | signIn / signUp / signOut actions |
| GET/PATCH | `/api/v1/me` | session | profile patch schema | profile/hub | Current user |
| GET | `/api/v1/meta/create-options` | session | create option lists | meta helpers | Create UX |

---

## Discoveries & feed

| Method | Route | Auth | Validation | Dependencies |
| --- | --- | --- | --- | --- |
| GET/POST | `/api/v1/discoveries` | mixed | `DiscoveryCreateSchema` | discovery-service |
| GET/PATCH/DELETE | `/api/v1/discoveries/[id]` | mixed/owner | `DiscoveryUpdateSchema` | discovery-service |
| POST | `/api/v1/discoveries/[id]/interactions` | session | interaction body | discovery-service |
| GET | `/api/v1/feed` | mixed | query cursor/page | feed-service |
| GET | `/api/v1/search` | public/mixed | `searchQuerySchema` | search-service, business search |
| POST | `/api/v1/media/upload` | session | multipart | media-service |

---

## Location (Geo Platform)

| Method | Route | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/v1/locations` | session | User location prefs |
| PATCH | `/api/v1/locations` | session | Update prefs |
| GET | `/api/v1/locations/autocomplete` | public/mixed | GeoService autocomplete |
| POST | `/api/v1/locations/resolve` | public/mixed | Resolve place/prediction |
| POST | `/api/v1/locations/reverse` | public/mixed | Reverse geocode |
| GET | `/api/v1/locations/nearby` | public/mixed | Nearby places |
| POST | `/api/v1/locations/prefetch` | session/mixed | Warm cache |
| GET | `/api/v1/locations/static-map` | public/mixed | Static map image proxy |

**Deps:** `geo-service`, providers, `geo-cache`. **External:** Google Maps (via provider).

---

## Categories

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| GET | `/api/v1/categories` | public | category-service |
| GET | `/api/v1/categories/suggest` | public/mixed | suggest-categories |

---

## Typed content APIs

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| POST | `/api/v1/products` | session | marketplace-service, ProductCreateSchema |
| GET | `/api/v1/products/[id]` | public | marketplace-service |
| POST | `/api/v1/events` | session | event-service |
| GET | `/api/v1/events/[id]` | public | event-service |
| POST | `/api/v1/jobs` | session | job-service |
| GET | `/api/v1/jobs/[id]` | public | job-service |
| POST | `/api/v1/properties` | session | property-service |
| GET | `/api/v1/properties/[id]` | public | property-service |

All create paths ultimately persist **Discovery** rows with type discriminant.

---

## Quotes

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| GET/POST | `/api/v1/quotes/requests` | session | quote-service |
| GET | `/api/v1/quotes/requests/[id]` | session/owner | quote-service |
| POST | `/api/v1/quotes/requests/[id]/quotes` | session/business | quote-service |
| GET | `/api/v1/quotes/inbox` | session | quote-service |
| GET | `/api/v1/quotes/business/[businessId]` | session/owner | quote-service |
| GET | `/api/v1/quotes/questions` | session | quote-service |
| POST | `/api/v1/quotes/[id]/accept` | session | quote-service |
| POST | `/api/v1/quotes/[id]/decline` | session | quote-service |

---

## Business

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| GET/POST | `/api/v1/businesses` | session | business-service |
| GET/PATCH | `/api/v1/businesses/[id]` | mixed/owner | business-service |
| GET | `/api/v1/businesses/[id]/discoveries` | mixed | business-service |
| GET | `/api/v1/businesses/[id]/growth` | owner | growth-score / insights |
| GET/POST | `/api/v1/businesses/[id]/growth-tools` | owner | growth tools |
| GET/POST | `/api/v1/businesses/[id]/campaigns` | owner | campaign-service |
| GET | `/api/v1/businesses/[id]/leads` | owner | lead-service |
| GET/POST | `/api/v1/businesses/[id]/calendar` | owner | calendar-service |
| GET | `/api/v1/businesses/[id]/analytics` | owner | business-analytics |
| GET | `/api/v1/businesses/[id]/monetization` | owner | monetization + stubs |
| POST | `/api/v1/businesses/[id]/events` | owner | business events |

---

## Creators

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| GET/POST/PATCH | `/api/v1/creators` | mixed/session | creator-service |
| GET | `/api/v1/creators/[username]` | public | creator-service |
| GET | `/api/v1/creators/me` | session | creator-service |
| GET | `/api/v1/creators/me/analytics` | session | creator analytics |
| POST | `/api/v1/creators/collections` | session | community-collection-service |
| POST | `/api/v1/creators/collaborations` | session | collaboration-service |

---

## Interactions & engagement

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| GET/POST | `/api/v1/saves` | session | save-service |
| GET/POST | `/api/v1/follows` | session | follow-service |
| GET/POST | `/api/v1/collections` | session | collection-service |
| GET/POST/DELETE | `/api/v1/collections/[id]` | owner | collection-service |
| GET | `/api/v1/activity` | session | activity-service |
| GET/PATCH | `/api/v1/notifications` | session | notification-service |
| PATCH/DELETE | `/api/v1/notifications/[id]` | session | notification-service |
| GET/PATCH | `/api/v1/notifications/preferences` | session | notification-service |
| GET/POST/DELETE | `/api/v1/devices` | session | device-token-service |
| POST | `/api/v1/reports` | session | reports / admin path |

---

## AI

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| POST | `/api/v1/ai/assistant` | session | assistant-service |
| POST | `/api/v1/ai/business` | session + entitlement | business AI + monetization |
| POST/PUT | `/api/v1/ai/events` | session/system | AI job processing |

---

## Admin

| Method | Route | Auth | Dependencies |
| --- | --- | --- | --- |
| GET | `/api/v1/admin/overview` | admin | admin-service |
| GET | `/api/v1/admin/reports` | admin | admin-service |
| POST | `/api/v1/admin/actions` | admin | admin-service |
| GET | `/api/v1/admin/monetization` | admin | monetization |

---

## Cross-cutting patterns

1. **Input:** Zod schemas colocated in `src/features/<domain>/schemas`.
2. **Output:** JSON envelopes; prefer consistent error shape via shared helpers where present.
3. **Caching:** Geo endpoints use `GeoCache` / TTL; search may use ranking services.
4. **Analytics:** Many mutating routes call `trackServerEvent`.

Regenerate after adding endpoints. Do not invent endpoints not listed here.
