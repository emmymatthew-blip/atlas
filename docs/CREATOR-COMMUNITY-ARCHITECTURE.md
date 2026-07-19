# Creator + Community Architecture

> Milestone 12 — Creator + Community Network  
> Last updated: July 16, 2026

## Principles

1. Creators are **contributors**, not influencers-only.
2. **Trust and quality** beat follower vanity.
3. Community content must **improve discovery**.
4. Avoid becoming a social media clone — Discovery remains the core entity.
5. Human review remains final for moderation.

## Feature layout

```
src/features/creator/
  components/   BecomeCreatorForm, CreatorProfileView, CreatorDashboard, …
  hooks/        useCreatorMe
  services/     creator, reputation, collections, collaboration
  schemas/
  types/
  utils/
  index.ts      client-safe exports
  server.ts     server-only services
```

## Creator types

| Type | Role |
|------|------|
| `COMMUNITY_EXPLORER` | Everyday local contributors |
| `LOCAL_EXPERT` | Badge for quality + engagement thresholds |
| `CONTENT_CREATOR` | Guides, lists, tips |
| `BUSINESS_CREATOR` | Business owners contributing as people |

Stored on `profiles` with `creator_status`, `creator_type`, `creator_bio`, categories, locations, `reputation_score`, `local_expert`.

## Community discovery types

All still flow through the **Discovery** entity:

- `GUIDE`
- `RECOMMENDATION`
- `LIST`
- `LOCAL_TIP`
- (+ existing `POST` / marketplace types)

## Key surfaces

| Route | Purpose |
|-------|---------|
| `/creator/become` | Activate creator profile |
| `/creator/[username]` | Public creator profile |
| `/creator/dashboard` | Analytics + shareable collections |
| `/c/[slug]` | Public/shareable collection |

## Reputation

`recomputeCreatorReputation(userId)` weights:

- Positive: views, saves, shares, WhatsApp contacts, followers, published count
- Negative: reports on discoveries / user

Local Expert when reputation, published discoveries, saves, and followers cross foundation thresholds.

## Feed ranking

Adds **creator trust** signal (reputation + followed creators + Local Expert) alongside location, interest, freshness, engagement, quality, and AI relevance.

## Moderation

- Existing report reasons apply to creator content (`DISCOVERY`) and creators (`USER`)
- Report button on creator profiles
- AI spam/duplicate/unsafe foundation from Milestone 11 still applies on publish
- Admin hide/suspend remains the enforcement path

## Collaboration foundation

`creator_collaborations` captures interest between creators and businesses for future sponsored discoveries / campaigns — **no payments**.

## Analytics events

- `creator_created`
- `creator_discovery_created`
- `creator_followed`
- `creator_discovery_saved`
- `creator_profile_viewed`

## Pending

- Creator economy / payouts
- Sponsored content workflow
- Advanced brand partnerships
