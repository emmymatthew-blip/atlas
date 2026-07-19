# Atlas Service Registry

> Phase 4 · `src/features/*/services` · ~83 modules · July 19, 2026

**Rules:** Routes stay thin. Services own business rules. Geo goes through **GeoService**. Categories through **category-service**.

---

## Platform-critical

| Service | Purpose | Dependencies | Consumers | Caching / external |
| --- | --- | --- | --- | --- |
| `location/geo-service` | Autocomplete, resolve, reverse, nearby, normalize, area search | GeoProvider, geo-cache, Prisma Location/Place | location APIs, AtlasLocationPicker | GeoCache TTL; Google Maps |
| `location/geo-cache` | Cache read/write | Prisma GeoCache | geo-service | DB cache |
| `location/location-service` | User/location prefs | Prisma | `/api/v1/locations` | |
| `categories/category-service` | Taxonomy CRUD/list | Prisma Category | categories API, pickers | |
| `categories/suggest-categories` | Suggest from text | category-service / heuristics | suggest API | |
| `discovery/discovery-service` | Discovery CRUD + interactions | Prisma Discovery/Media | discoveries API, details | |
| `discovery/expiry-service` | Expiry rules | Discovery | jobs/cron-ish callers | |
| `media/media-service` | Upload pipeline | Cloudinary, sharp | media upload API | Cloudinary |
| `media/image-processing` | Image transforms | sharp | media-service | |
| `auth/auth-service` | Sign in/up/out | Supabase | auth API | Supabase |
| `analytics/*` | Client + server events, metrics | PostHog | many routes/UI | PostHog |

---

## Discovery surfaces

| Service | Purpose | Consumers |
| --- | --- | --- |
| `feed/feed-service` | Feed pages | `/api/v1/feed` |
| `feed/feed-ranking-service` | Ranking | feed-service |
| `feed/feed-interaction-service` | Feed interactions | feed UI |
| `feed/recommendation-service` | Recommendations | feed |
| `search/search-service` | Hybrid search | `/api/v1/search` |
| `search/search-ranking-service` | Ranking blend | search-service |

---

## Vertical content (Discovery types)

| Service | Purpose | Notes |
| --- | --- | --- |
| `marketplace/marketplace-service` | Products | |
| `events/event-service` | Events | |
| `jobs/job-service` | Jobs | |
| `jobs/job-matching-stub` | Matching stub | Not production-complete |
| `properties/property-service` | Properties | |
| `properties/property-recommendation-stub` | Recs stub | Not production-complete |

---

## Quotes

| Service | Purpose | Consumers |
| --- | --- | --- |
| `quotes/quote-service` | Requests, proposals, accept/decline, inbox | quotes APIs + UI |

---

## Business & growth

| Service | Purpose |
| --- | --- |
| `business/business-service` | Business CRUD / profile |
| `business/campaign-service` | Campaigns |
| `business/lead-service` | Leads |
| `business/calendar-service` | Calendar |
| `business/growth-score-service` | Growth score |
| `business/growth-insights-service` | Insights |
| `business/business-analytics-service` | Analytics |
| `business/subscription-service` | Subscriptions |
| `business/business-ai-assistant-service` | Business AI helper |
| `business/integration-foundation` | Integration stubs/foundation |

---

## Interactions & profile

| Service | Purpose |
| --- | --- |
| `interactions/save-service` | Saves |
| `interactions/follow-service` | Follows |
| `interactions/collection-service` | Collections |
| `interactions/activity-service` | Activity feed |
| `interactions/learning-service` | Preference learning signals |
| `profile/hub-service` | Personal hub aggregation |
| `notifications/notification-service` | Notifications |
| `notifications/device-token-service` | Devices |
| `notifications/rules-service` | Delivery rules |

---

## Creator, admin, monetization

| Service | Purpose |
| --- | --- |
| `creator/creator-service` | Creator profiles |
| `creator/collaboration-service` | Collabs |
| `creator/reputation-service` | Reputation |
| `creator/community-collection-service` | Community collections |
| `admin/admin-service` | Ops overview / reports / actions |
| `monetization/entitlement-service` | Feature entitlements |
| `monetization/promotion-service` | Promotions |
| `monetization/abuse-service` | Abuse controls |
| `monetization/revenue-analytics-service` | Revenue analytics |
| `monetization/premium-insights-service` | Premium insights |

---

## AI

| Service | Purpose | External |
| --- | --- | --- |
| `ai/assistant-service` | Chat assistant | LLM provider via `provider` |
| `ai/business-ai-service` | Business tools | provider |
| `ai/embedding-service` | Embeddings | provider |
| `ai/semantic-search` | Vector search | DB embeddings |
| `ai/enrichment-pipeline` | Enrichment | |
| `ai/tagging-service` | Tags | |
| `ai/moderation-service` | Moderation | |
| `ai/preference-service` | Preferences | |
| `ai/quality-service` | Quality scoring | |
| `ai/job-queue` | AiJob processing | |
| `ai/provider` | Provider abstraction | external APIs |

---

## Deprecated / compatibility wrappers

| Module | Status |
| --- | --- |
| `location/google-places.ts` | Prefer GeoService |
| `location/resolve-geo.ts` | Prefer GeoService |

---

## Shared utilities (non-service)

- `src/lib/*` — prisma, auth, supabase, env, route-protection
- Feature `schemas/`, `utils/`, `types/`
- Config: `src/config/*`

---

## Consumer map (simplified)

```mermaid
flowchart TB
  API[api/v1 routes] --> Svc[Feature services]
  UI[Feature components] --> API
  Svc --> Prisma[(Prisma / Postgres)]
  Geo[geo-service] --> Provider[GeoProvider]
  Provider --> Google[Google Maps]
  Geo --> Cache[(GeoCache)]
  Search[search-service] --> Prisma
  Quotes[quote-service] --> Prisma
```
