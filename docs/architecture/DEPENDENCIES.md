# Atlas Dependency Graph

> Phase 4 · Static coupling analysis · July 19, 2026

---

## System layers

```mermaid
flowchart TB
  subgraph Presentation
    Pages[App Router pages]
    FeatUI[Feature components]
    SharedUI[Shared components/ui]
  end
  subgraph Application
    API[api/v1 handlers]
    Services[Feature services]
  end
  subgraph Domain
    Discovery
    Geo[Geo Platform]
    Quotes
    Business
    Categories
  end
  subgraph Data
    Prisma[(PostgreSQL)]
  end
  subgraph External
    Supabase[Supabase Auth]
    Google[Google Maps]
    Cloudinary
    PostHog
    LLM[AI providers]
  end
  Pages --> FeatUI
  FeatUI --> SharedUI
  FeatUI --> API
  API --> Services
  Services --> Discovery
  Services --> Geo
  Services --> Quotes
  Services --> Business
  Services --> Categories
  Services --> Prisma
  Geo --> Google
  AuthSvc[auth-service] --> Supabase
  media[media-service] --> Cloudinary
  analytics --> PostHog
  ai[ai services] --> LLM
```

---

## Feature relationships

```mermaid
flowchart LR
  create --> location
  create --> categories
  create --> media
  marketplace --> create
  events --> create
  jobs --> create
  properties --> create
  discovery --> categories
  discovery --> location
  discovery --> media
  feed --> discovery
  feed --> interactions
  search --> discovery
  search --> location
  search --> business
  quotes --> discovery
  quotes --> business
  business --> location
  business --> categories
  business --> monetization
  profile --> location
  ai --> discovery
  ai --> monetization
```

---

## Request flow (typical authenticated create)

```mermaid
sequenceDiagram
  participant UI as Wizard UI
  participant API as api/v1
  participant Svc as Feature service
  participant Geo as GeoService
  participant DB as Prisma
  UI->>API: POST /products|events|jobs|...
  API->>API: Zod validate + auth
  API->>Svc: create*
  Svc->>Geo: resolve location (if needed)
  Geo->>DB: Location/Place/GeoCache
  Svc->>DB: Discovery + Media
  API-->>UI: JSON result
```

---

## Geo Platform

```mermaid
flowchart LR
  Picker[AtlasLocationPicker] --> LocAPI["/api/v1/locations/*"]
  LocAPI --> GeoService
  GeoService --> Provider[GeoProvider]
  Provider --> Google[GoogleMapsProvider]
  Provider -.-> Mapbox[Mapbox stub]
  Provider -.-> OSM[OSM stub]
  GeoService --> GeoCache[(GeoCache)]
  GeoService --> Models[(Location / Place)]
```

---

## Quote Engine

```mermaid
flowchart TD
  Discovery -->|request quote| QuoteRequest
  QuoteRequest --> Questions[QuoteQuestion / Answers]
  Business -->|propose| Quote
  Quote -->|accept/decline| Status
  QuoteRequest --> Inbox[quotes inbox APIs]
```

---

## Discovery / Search / Business flows

```mermaid
flowchart TB
  subgraph DiscoveryFlow
    Create --> DiscoveryRow[(Discovery)]
    DiscoveryRow --> DetailPages
    DiscoveryRow --> Feed
  end
  subgraph SearchFlow
    Query --> SearchService
    SearchService --> FTS[FTS + ranking]
    SearchService --> OptionalEmbed[semantic optional]
    FTS --> Results
  end
  subgraph BusinessFlow
    Biz[Business] --> Listings[Discoveries]
    Biz --> Growth[Growth tools]
    Biz --> Campaigns
    Biz --> Leads
    Biz --> QuotesBiz[Quote responses]
  end
```

---

## Circular dependencies

| Finding | Severity | Notes |
| --- | --- | --- |
| No hard package cycles detected at folder level | low | Feature barrels (`index.ts`) can still create soft cycles — prefer deep imports for services when editing |
| search ↔ business | low | search imports business search; keep one direction |
| discovery ↔ interactions | low | interactions record via discovery helpers |

**Recommendation:** Avoid feature A barrel importing feature B barrel that re-exports A.

---

## Unused / stub modules

| Module | Status |
| --- | --- |
| `job-matching-stub` | intentional stub |
| `property-recommendation-stub` | intentional stub |
| monetization payment/marketplace fee stubs | foundation only |
| Mapbox / OSM / HERE providers | stubs |
| `src/hooks/index.ts` | empty barrel (`export {}`) |
| Multiple location pickers | overlap — candidates for consolidation |

---

## Tight coupling hotspots

1. **Large wizards** tightly bound to create kit + schemas (expected, but hard to test).
2. **GeoService** central — good; do not bypass.
3. **Discovery service** is a hub — many features depend on it.
4. **Business growth dashboard** large UI + many services.

---

## Shared libraries

| Lib | Role |
| --- | --- |
| `src/lib/prisma` | DB client |
| `src/lib/auth` | Session users |
| `src/lib/supabase/*` | Auth clients |
| `src/lib/route-protection` | Page guards |
| `src/config/*` | Tokens, nav, permissions |

---

## External API surface

| Vendor | Used by |
| --- | --- |
| Supabase | Auth, DB host |
| Google Maps | Geo provider |
| Cloudinary | Media |
| PostHog | Analytics |
| AI provider(s) | assistant / embeddings |
