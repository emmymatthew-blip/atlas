# Atlas Database Intelligence

> Phase 4 · Prisma schema analysis · July 19, 2026  
> Schema: `prisma/schema.prisma` · Client: `src/generated/prisma` (generated, do not hand-edit)

---

## Overview

Atlas uses **PostgreSQL** via Prisma. Content is centered on the polymorphic **`Discovery`** model (`type` discriminant). Location intelligence uses **`Location`**, **`Place`**, and **`GeoCache`**. Business growth and quotes are first-class domains.

---

## Core domains

| Domain | Primary models |
| --- | --- |
| Identity | User, Profile, DeviceToken |
| Geo | Location, Place, GeoCache |
| Taxonomy | Category |
| Content | Discovery, Media |
| Business | Business, Campaign, Lead, … |
| Quotes | QuoteRequest, Quote, QuoteMessage, … |
| Social | SavedItem, Follow, Collection, CollectionItem, Interaction |
| Search | SearchHistory (+ FTS on Discovery) |
| AI | AiJob, embeddings-related tables |
| Ops | Notification, Report, AuditLog |
| Monetization | Subscription / entitlement-related models |

---

## Soft deletes & audit fields

| Pattern | Typical fields | Notes |
| --- | --- | --- |
| Soft delete | `deletedAt` | Used on Discovery and other content entities |
| Timestamps | `createdAt`, `updatedAt` | Widespread |
| Audit | AuditLog | Moderation / ops trail |

Always filter soft-deleted rows in public queries (Constitution / engineering).

---

## Relations (conceptual ER)

```mermaid
erDiagram
  User ||--o| Profile : has
  User ||--o{ Discovery : creates
  User ||--o{ Business : owns
  Discovery }o--o| Category : categorized
  Discovery }o--o| Location : located
  Discovery ||--o{ Media : has
  Discovery ||--o{ QuoteRequest : may_have
  Business ||--o{ Quote : responds
  QuoteRequest ||--o{ Quote : receives
  Location ||--o{ Place : contains
  GeoCache }o--|| Location : may_link
  User ||--o{ SavedItem : saves
  User ||--o{ Follow : follows
  Collection ||--o{ CollectionItem : contains
  Discovery ||--o{ CollectionItem : listed
```

---

## Enums (representative)

Documented in schema — include Discovery `type`, quote statuses, campaign states, notification types, report statuses, AI job statuses, geo/provider-related enums as defined in `schema.prisma`. Prefer reading the schema for exact enum members when implementing.

---

## Indexes & constraints

- Unique constraints on auth ids, slugs, cache keys where defined.
- Geo: indexes supporting lat/lng / place lookups and `GeoCache` key+TTL patterns.
- Search: FTS migration (`20260716200000_search_history_fts`).
- Soft-delete-friendly indexes: prefer queries that include `deletedAt IS NULL`.

---

## Migrations (chronological)

| Migration | Theme |
| --- | --- |
| `20260716180000_init_mvp_schema` | MVP foundation |
| `20260716190000_discovery_media_fields` | Media on Discovery |
| `20260716200000_search_history_fts` | Search history + FTS |
| `20260716210000_business_platform` | Business |
| `20260716220000_marketplace_events` | Marketplace / events |
| `20260716230000_engagement_notifications` | Saves, follows, notifications |
| `20260716240000_moderation_audit` | Reports / audit |
| `20260716250000_ai_embeddings` | AI / embeddings |
| `20260716260000_creator_community` | Creators |
| `20260716270000_business_growth` | Growth / leads / campaigns |
| `20260716280000_high_value_categories` | Categories expansion |
| `20260716290000_mobile_global_scale` | Mobile / scale |
| `20260716300000_monetization_foundation` | Monetization |
| `20260717010000_quote_engine` | Quotes v1 |
| `20260717020000_service_pricing` | Service pricing |
| `20260717030000_quote_engine_v2` | Quotes v2 |
| `20260719010000_universal_category_system` | Universal categories |
| `20260719120000_google_location_intelligence` | Location intelligence |
| `20260719140000_geo_platform_v2` | GeoCache / Place platform |

Lock: `prisma/migrations/migration_lock.toml` (PostgreSQL).

---

## Rules for AI / engineers

1. **Do not** invent parallel root content tables for products/events/jobs/properties — use Discovery types.
2. **Do not** bypass Location/Place/GeoCache with ad-hoc address columns for new geo features.
3. Migrations only via Prisma; never hand-edit applied migration SQL in production history.
4. Regenerate this doc after significant schema milestones.

---

## Gaps / observations

- Schema is large; keep feature docs pointing here rather than duplicating full field lists.
- Vector/embedding tables require ops awareness for index cost.
- Soft-delete consistency should be audited across all public list endpoints.
