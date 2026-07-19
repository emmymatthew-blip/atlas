# Service Discovery Detail (Premium Experience v2)

## Purpose

`/discoveries/[id]` for **SERVICE** discoveries is Atlas’s trust-first conversion surface.

Goal: make a customer confident enough to tap **Request Quote** today.

Quality references (inspiration only — do not copy UI):

- Airbnb Experiences (trust + clarity)
- Apple product pages (hierarchy + calm confidence)
- Instagram media (immersive proof of work)
- Notion (information clarity)

Design system: **Atlas Pulse** (dark-first, Atlas Rose primary, premium neutrals).

---

## Layout (top → bottom)

1. **Hero media** — immersive carousel, counter, fullscreen gallery
2. **Provider identity** — avatar, name, verified, category, location, joined, response
3. **Quick facts** — rating / completed / response / location (hide empty metrics)
4. **Service title** — descriptive H1
5. **About this service** — expandable description + optional highlights
6. **Pricing card** — FIXED / STARTING_FROM / Custom Quote
7. **Primary CTA** — desktop inline; mobile sticky (single surface)
8. **Trust & confidence** — provider-focused cards
9. **Service information** — populated fields only
10. **You may also like** — similar services carousel
11. **Reviews** — foundation empty state (always present)
12. **Sticky summary** — appears after hero scrolls away

Non-SERVICE types use `discovery-detail-legacy.tsx`.

---

## Component hierarchy

```
DiscoveryDetail (router)
└─ ServiceDetail                    # SERVICE only
   ├─ ServiceStickySummary
   ├─ ServiceMediaHero
   │  └─ ServiceMediaLightbox
   ├─ ServiceProviderIdentity
   ├─ ServiceQuickFacts
   ├─ ServiceAbout
   ├─ ServicePricingCard
   ├─ RequestQuoteButton + Save/Share
   ├─ ServiceTrustCards
   ├─ ServiceInformation
   ├─ ServiceSimilar                # lazy
   ├─ ServiceReviewsFoundation      # lazy
   └─ ServiceStickyCta              # mobile
```

Paths: `src/features/discovery/components/service-detail/`

---

## CTA strategy

| Surface | Role |
|--------|------|
| Desktop primary block | Large **Request Quote** + helper copy |
| Mobile sticky bar | Same primary CTA above bottom nav |
| Sticky summary | Compact CTA after hero exit |
| Save / Share | Secondary only — never compete with quote |

Rules:

- No duplicated mid-page + sticky quote buttons on mobile
- Helper: “No obligation · Receive a professional proposal”
- Report lives in overflow menu only

---

## Trust strategy

Cards emphasize the **provider**, not generic marketplace slogans:

- Verified Provider
- Local Presence
- Typical Response Time
- Professional Quote Workflow

Architecture is future-ready for insurance, licenses, and certifications (`ServiceTrustItem.id`).

Quick facts strip is analytics-ready (`rating`, `reviewCount`, `completedServices`) and hides null metrics.

---

## Conversion strategy

1. Media proves quality first
2. Provider identity builds recognition
3. Clear title + about reduces ambiguity
4. Pricing mode sets expectations (especially Custom Quote)
5. Single obvious Request Quote action
6. Sticky summary recovers scrollers
7. Similar services keep browsing momentum
8. Reviews section signals long-term accountability

Analytics events:

- `service_detail_view`
- `quote_cta_clicked`
- `save_service`
- `share_service`
- `provider_profile_opened`
- `similar_service_clicked`

---

## Similar services

`listSimilarServices` ranks by:

1. Same category
2. Same place / location
3. Business verified + growth score
4. Recency

Fallback: popular published services.

---

## Future review integration

`ServiceReviewsFoundation` accepts:

```ts
reviews?: ServiceReviewPreview[]
averageRating?: number | null
```

Empty state remains until a Review model ships. Quick facts `rating` / `reviewCount` should bind to the same source.

---

## Error / empty states

Public UI never shows internal errors such as:

- “Something went wrong”
- “Failed to load inbox”

Use graceful copy via `ErrorState` sanitization and calm empty states (media, reviews).

---

## Accessibility & mobile

- Semantic headings (`h1` title, section `h2`s)
- Touch targets ≥ 44px
- Focus rings on provider link and actions
- Sticky CTA clear of bottom chrome (`--chrome-height`)
- Hero counter + screen-reader live region for slide index
