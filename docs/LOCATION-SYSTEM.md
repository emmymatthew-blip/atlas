# Location System — Atlas Geo Platform v3

Atlas separates **geography** from **local content**.

| Layer | Answers | Owner |
| --- | --- | --- |
| Geo provider (Google, Mapbox, OSM, HERE…) | *Where is this?* | Swappable `GeoProvider` |
| Atlas `Location` / `Place` | *What exists there?* | Atlas UUIDs + discoveries, businesses, ranking |

**Google (or another provider) only supplies geographic data.**  
Atlas owns location intelligence, businesses, discoveries, search ranking, and recommendations.

---

## Architecture

```
UI Components (AtlasLocationPicker + hooks)
        ↓
API Routes (/api/v1/locations/*)
        ↓
GeoService (orchestrator)
        ↓
LocationRepository          GeoProvider (capability-selected)
        ↓                          ↓
     Prisma              Google / Mapbox / OSM / HERE
```

Application code talks to **`GeoService` only**. UI never calls providers. GeoService never talks to Prisma directly.

| Path | Role |
| --- | --- |
| `src/features/location/providers/` | Provider interface + `getProviderFor(capability)` |
| `src/features/location/repositories/location-repository.ts` | Prisma persistence (Location / Place) |
| `src/features/location/services/geo-service.ts` | Public orchestrator API |
| `src/features/location/services/internal/` | autocomplete, resolve, reverse, nearby, normalizer |
| `src/features/location/services/geo-cache.ts` | TTL cache + memory + request dedupe |
| `src/features/location/lib/` | Helpers: timezone, icons, distance, selection, country |
| `src/features/location/hooks/` | Picker hooks (search, current, nearby, saved, recent, offline) |
| `src/features/create/components/atlas-location-picker.tsx` | Premium picker UI |

### Timezone resolution

1. Provider timezone  
2. Stored Atlas timezone  
3. Country fallback  

Never overwrite a valid stored timezone on persist.

---

## Identity model

Atlas UUID is always primary. External ids (`googlePlaceId`, `mapboxPlaceId`, `osmPlaceId`, `herePlaceId`) are optional.

---

## Recent locations

Stored locally (`atlas:geo:recent`):

- Last **10** selections
- Auto-deduped by `locationId` + `placeId`
- Shown under **Recent** when the search field is empty

---

## Saved locations

Local favorites (`atlas:geo:saved`):

| Slot | Label |
| --- | --- |
| `home` | 🏠 Home |
| `work` | 💼 Work |
| `favorite` | ⭐ Favorite |

Appear **above** Recent. Save actions live on the selected preview card. Architecture supports multiple saved places later via `listAllSavedPlaces()`.

---

## Nearby

When device coords (or detected city context) are available:

- **Nearby** section with category chips: Restaurants, Businesses, Events, Deals, Popular places
- Ranked by distance (popularity/activity signals when available from provider + Atlas)
- Cached via `GeoCache` type `nearby`

---

## Current location & city context

**Use My Current Location** → reverse geocode → Atlas Location → preview card.

On grant, Atlas detects and stores **city context** (`atlas:geo:city-context`):

- Country, city, district
- Timezone, currency
- Coordinates

Used as default autocomplete bias (`city` + `lat`/`lng` query params).

---

## Search results UX

Each row shows:

- Icon (area / landmark / park)
- Primary name (matched text highlighted)
- Secondary address / category
- Distance when known (`1.4 km away`)

Empty state:

> No matching locations found.  
> Try another area or address.

Plus nearby popular suggestions when available.

---

## Location preview card

After selection:

- Hierarchy lines (district / city / country)
- ✓ Selected
- **Change** / **Clear**
- Save as Home / Work / Favorite
- **Mini static map** via `/api/v1/locations/static-map` (Google Static Maps when keyed, else OSM)

---

## Future map mode (architecture only)

No UI yet. Helpers in `src/features/location/lib/map-area.ts` + `GeoService`:

| API | Purpose |
| --- | --- |
| `searchThisArea({ bounds, query })` | Search within map viewport |
| `useThisArea({ bounds, center })` | Resolve visible area to Atlas Location |

Types: `MapBounds`, `SearchThisAreaRequest`, `UseThisAreaRequest`.

---

## Offline behaviour

When offline or provider unavailable:

- GeoCache hits
- Recent + Saved (local)
- Atlas Location / Place DB fallback
- **Offline** badge on the picker

---

## Analytics

| Event | When |
| --- | --- |
| `geo_current_location_used` | Current location applied |
| `geo_manual_search` | User typed a query |
| `geo_recent_selected` | Recent row chosen |
| `geo_saved_selected` | Saved slot chosen / saved |
| `geo_autocomplete_clicked` | Search result clicked |
| `geo_permission_denied` / `geo_permission_granted` | Permission outcome |
| `geo_nearby_search` | Nearby loaded / used |
| `geo_empty_results` | No autocomplete matches |
| `geo_offline_mode` | Offline / Atlas fallback |

---

## Performance

- Debounced search (280ms)
- AbortController cancels in-flight autocomplete
- Windowed result list (loads more on scroll)
- Prefetch place details on hover (`/api/v1/locations/prefetch`)
- Nearby + autocomplete GeoCache

---

## API surface

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/locations/autocomplete` | Suggestions (+ optional `lat`,`lng`,`city`) |
| `POST` | `/api/v1/locations/resolve` | Normalize to Atlas UUIDs |
| `POST` | `/api/v1/locations/reverse` | Lat/lng → selection |
| `GET` | `/api/v1/locations/nearby` | Nearby + categories |
| `POST` | `/api/v1/locations/prefetch` | Cache details without upsert |
| `GET` | `/api/v1/locations/static-map` | Static preview image |

---

## Search ranking

Location remains **one** ranking signal among text, semantic, category, freshness, trust, and nearby distance — never the sole determinant.

---

## Environment

```env
GEO_PROVIDER=google
GEO_CACHE_TTL_HOURS=6
GOOGLE_MAPS_API_KEY=
GOOGLE_MAPS_DEFAULT_COUNTRY=ng
```
