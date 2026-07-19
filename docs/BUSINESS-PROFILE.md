# Business Profile Experience (v2)

## Purpose

`/business/[slug]` is Atlas’s public brand storefront: a modern storefront + creator profile + professional service hub.

Goal: make a customer feel confident contacting the business and exploring its discoveries.

Design system: **Atlas Pulse** (dark-first, Atlas Rose, premium neutrals).

Do not copy Facebook / Google Business / LinkedIn layouts.

---

## Architecture

```
BusinessPublicPage (SSR)
├─ getBusinessByIdOrSlug          # profile + trust + stats + first discoveries page
├─ listSimilarBusinesses          # category / location / popularity ranking
└─ BusinessProfile (client)
   ├─ BusinessHero
   ├─ BusinessStats
   ├─ BusinessQuickActions (+ mobile sticky contact)
   ├─ BusinessAbout
   ├─ BusinessFeaturedServices    # SERVICE discoveries highlight
   ├─ BusinessDiscoveryFeed       # infinite scroll via public API
   ├─ BusinessTrust
   ├─ BusinessContact
   ├─ BusinessSimilar             # lazy
   └─ BusinessReviewsFoundation   # lazy empty state
```

Paths:

- Page: `src/app/(app)/business/[slug]/page.tsx`
- Orchestrator: `src/features/business/components/business-profile.tsx`
- Sections: `src/features/business/components/business-profile/*`
- Services: `getBusinessByIdOrSlug`, `listPublicBusinessDiscoveries`, `listSimilarBusinesses`

---

## Component hierarchy & CTA strategy

| Priority | Action |
|----------|--------|
| Primary | WhatsApp / Contact (desktop inline + mobile sticky) |
| Secondary | Follow · Save · Website · Share |

Rules:

- No raw `UNVERIFIED` badges on the public profile
- Verified businesses show a premium verified chip
- Completeness % is **not** shown publicly
- Sticky CTA clears bottom chrome (`--chrome-height`)

---

## Trust strategy

Show only available signals:

- Verified Business
- Local presence
- Website
- WhatsApp
- Response expectation (from `responseRate` when present)
- Atlas Quote support (when any SERVICE has quote enabled)

Future-ready trust slots can extend `BusinessTrustItem` without layout changes.

---

## Discovery strategy

1. **Featured services** — horizontal curated strip of SERVICE discoveries (not a separate model)
2. **Discovery feed** — core content; larger media via feed `DiscoveryCard`; infinite scroll
3. **Pinned discoveries** — `pinnedIds` prop on the feed (empty today; sort-ready)

Public pagination:

`GET /api/v1/businesses/:id/discoveries?scope=public&cursor=&limit=8`

Owner dashboard list remains auth-gated without `scope=public`.

---

## Featured Services behavior

- Filter embedded discoveries where `type === SERVICE`
- Card: hero media, title, pricing mode (Fixed / From / Custom Quote)
- `Request Quote` when quote-ready
- Links into discovery detail via `discoveryDetailHref`

---

## Stats

Built server-side on the profile:

- Discoveries (count > 0)
- Followers (count > 0)
- Categories (unique category set)
- Years / months on Atlas (from `createdAt`)

Zero/unavailable metrics are hidden.

---

## Similar businesses

`listSimilarBusinesses` ranks by:

1. Same category
2. Same place / location
3. Verified + growth score
4. Recency (fallback)

---

## Future review integration

`BusinessReviewsFoundation` always renders an elegant empty state.

When reviews ship, replace the empty body with rating list + average — keep the section heading.

---

## Error / empty states

Public APIs and UI never surface internal strings like “Something went wrong” or “Failed to load inbox”.

Use calm copy and retry affordances (feed load-more failure).

---

## Mobile

- Full-bleed cover hero
- Logo overlapping cover with premium spacing
- Secondary actions wrap without crowding the primary CTA
- Sticky WhatsApp/contact above bottom nav only on small screens
