# Mobile Apps + Global Scale Architecture

> **Milestone 15**  
> **Last updated:** July 16, 2026

---

## 1. Mobile strategy recommendation

### Options evaluated

| Option | Pros | Cons |
|--------|------|------|
| **A. React Native + Expo** | Shared TS/React skills; one codebase for iOS/Android; access to native modules (push, background location) | Second client to ship; App Store overhead |
| **B. Progressive Web App** | Fastest path; same Next.js codebase; installable; SEO preserved | Limited background GPS; weaker push on iOS; no store presence |
| **C. Native iOS/Android** | Max performance & platform UX | Duplicate business logic risk; slowest / most costly |

### Recommendation

**Stage 1 (now): PWA on Next.js** — installable mobile web, offline shell, same `/api/v1` backend.  
**Stage 2 (next): React Native + Expo** — consume the **same APIs**; no duplicated domain logic.  
**Stage 3:** Advanced mobile intelligence (on-device ranking, richer travel mode).

Web remains critical for **SEO**, business pages, and creator share links.

Principles:

- Mobile is the primary experience
- One backend powers all clients
- Do not duplicate business logic between platforms

---

## 2. API-first readiness

All product surfaces already expose REST under `/api/v1`. Mobile (PWA / future RN) must use these — not scrape HTML.

| Domain | Endpoints | Mobile notes |
|--------|-----------|--------------|
| Auth | `/auth`, `/me` | Supabase session cookies (web); RN will use Supabase auth SDK + bearer/session |
| Profile / locale | `GET/PATCH /me` | Country, currency, language, timezone |
| Feed | `/feed` | Cursor pagination; adaptive `limit` |
| Search | `/search` | Filters + near-me |
| Discoveries | `/discoveries`, interactions | Create + engage |
| Businesses | `/businesses/*` | Growth dashboard stays web-first |
| Notifications | `/notifications`, preferences | In-app ready |
| Devices / push | `/devices` | Token register/revoke (providers later) |
| Locations | `/locations` | List + preference |
| Media | `/media/upload` | Sharp WebP + thumb |

Health: `/api/v1/health`.

---

## 3. Mobile design system

Constants live in `src/features/mobile/guidelines.ts`:

- **Touch targets:** ≥ 44px (`.touch-target` in `globals.css`)
- **Navigation:** bottom tabs — Discover / Search / Create / Activity / Profile; detail = stack
- **Loading:** skeleton cards, reserved media aspect
- **Offline:** banner + cached feed/searches
- **Motion:** snap feed ~280ms; respect `prefers-reduced-motion`
- **Safe areas:** `.safe-pb` / `.safe-pt`

Current `DiscoveryCard` / feed snap scroll translate cleanly to native FlashList + gesture handlers.

---

## 4. PWA foundation (shipped)

| Asset | Path |
|-------|------|
| Manifest | `public/manifest.webmanifest` |
| Icons | `public/icons/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` |
| Service worker | `public/sw.js` |
| Offline page | `public/offline.html` |
| Registration | `src/components/pwa/pwa-register.tsx` |

Capabilities: installable, standalone display, offline fallback for navigations, push event stub for future Web Push.

Dev: set `NEXT_PUBLIC_ENABLE_SW=1` to register SW locally.

---

## 5. Mobile feed optimization

- Adaptive page size via `feedPageLimit()` / Network Information API
- Thumbnail preference on slow / save-data (`pickMediaUrl`)
- Video: skip autoplay on constrained networks; `preload="none"` when inactive; poster frame
- Server: Sharp WebP main + thumb + low-bandwidth buffer
- Prefetch next feed page near end of list
- Offline hydrate from `atlas:offline:feed`

CDN strategy (future): Cloudflare / Supabase CDN in front of storage; transform URLs for width; never serve original uploads to mobile feed.

---

## 6. Location intelligence

`useLocation` supports:

- One-shot geolocation
- Manual city pick
- Opt-in **watch** (tab-active continuous updates)
- **Travel mode** (higher accuracy, more frequent updates)
- Significant-move threshold (~500m) before emitting `location_changed`

Privacy:

- Permission prompts required
- Watch/travel are opt-in
- No silent background tracking on web
- Native apps will mirror the same preference model via `/me` + `/locations`

---

## 7. Offline foundation

`src/lib/offline/` — localStorage JSON only (not a full offline DB):

- Cached discoveries (feed)
- Recent searches
- Saved collections snapshot hook point

API remains source of truth when online.

---

## 8. Push notification preparation

| Piece | Status |
|-------|--------|
| `DeviceToken` model | Shipped |
| `POST/GET/DELETE /api/v1/devices` | Shipped |
| `NotificationPreference.pushEnabled` | Existing |
| `queueDelivery` token resolve | Prep (noop provider) |
| SW `push` / `notificationclick` | Stub |
| FCM / APNs / VAPID | Pending |

---

## 9. Globalization foundation

### Profile preferences

- `countryCode` (ISO alpha-2)
- `preferredCurrency`
- `language`
- `timezone`

Updated via `PATCH /api/v1/me`.

### Markets catalog

`src/features/locale/markets.ts` — NG, GB, US, CA, AU with currency / language / timezone / seed cities.

### Location hierarchy (scalable)

```
Country (countryCode)
  → City / Region (Location)
    → Area / District (Location.district)
      → Place (named destination)
```

Indexes: `(country, city)`, `(countryCode, city)`, geo lat/lng.

Launch remains **Abuja / Nigeria**; schema ready for UK, USA, Canada, Australia.

---

## 10. Performance & infrastructure scaling

### Current

- Next.js (App Router) on Vercel
- Supabase (Postgres + Auth + Storage)
- Prisma ORM
- Sharp upload pipeline
- PostHog analytics

### Review checklist

| Area | Status | Next |
|------|--------|------|
| DB indexes | Strong on discoveries/location/type | Partition later if needed |
| Feed queries | Cursor + expiry filters | Redis hot feed cache |
| Search | FTS + hybrid rank | Meilisearch / OpenSearch |
| Media | WebP + thumb | Image CDN transforms |
| API | Modular monolith routes | Extract workers when queue load grows |

### Future architecture

```
Clients: PWA · React Native · SEO Web
        ↓
   API Gateway / Next Route Handlers
        ↓
  Domain services (shared)
        ↓
Postgres · Object storage · Queue workers · Search engine · Warehouse
```

---

## 11. Mobile analytics

| Event | When |
|-------|------|
| `app_opened` | Session start (web/PWA) |
| `location_permission_granted` | Geolocation allowed |
| `location_changed` | Significant move / travel |
| `feed_loaded` | First feed page |
| `discovery_shared` | Share action |
| `push_opened` | Notification click (future) |
| `device_registered` | Device token upsert |
| `pwa_installed` | Install event (wire when needed) |

---

## 12. Security review (mobile)

| Topic | Guidance |
|-------|----------|
| Auth | Supabase-managed sessions; never store passwords; RN uses secure storage for refresh tokens |
| API | All mutating routes require `ensurePublicUser`; Zod validation |
| Tokens | Device tokens unique; revoke on logout; do not log raw tokens in production |
| Storage | Offline cache holds non-PII discovery cards only; no WhatsApp numbers in analytics |
| Permissions | Location & notification opt-in; respect OS denial |
| HTTPS | Required for SW, geolocation, push |

---

## 13. Testing matrix (manual)

| Surface | Cases |
|---------|-------|
| iOS Safari | Install prompt / Add to Home Screen, offline.html, feed scroll |
| Android Chrome | Install, SW update, push permission prep |
| Low-end | Adaptive limit, thumbnail-first, no video autoplay |
| High-end | Prefetch, video autoplay when active |
| Network | Fast / Slow-3G / Offline cached feed |

Automated: Vitest covers locale markets + offline cache helpers.

---

## 14. Out of scope (pending)

- Native Expo apps
- Full international content ops
- Enterprise multi-region infra
- Full offline SQLite / sync engine
- Live FCM/APNs providers
