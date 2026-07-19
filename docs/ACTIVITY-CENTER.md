# Activity Center (v2)

## Purpose

`/activity` is Atlas’s daily engagement hub: one place to catch saves, followed business updates, quote progress, and priority alerts.

Quality references (inspiration only): Instagram Notifications, LinkedIn Activity, Airbnb Updates — **do not copy their UI**.

Design: **Atlas Pulse** (dark-first, Atlas Rose, premium cards, media-first).

---

## Navigation tabs

| Tab | Content |
|-----|---------|
| **All** | Merged chronological timeline (saves + following + quotes + alerts) |
| **Following** | New discoveries from followed businesses |
| **Saved** | Saved discoveries + Collections promo |
| **Quotes** | Customer quote request lifecycle updates |
| **Alerts** | Notifications with stronger hierarchy for priority types |

Preferences open via the gear icon (`?tab=alerts&prefs=1`), not a primary tab.

Legacy deep-links: `tab=notifications` → Alerts, `tab=activity` → All.

---

## Timeline architecture

Items are normalized to `ActivityItem` and grouped client-side:

- Today
- Yesterday
- Earlier this week
- Earlier

Grouping helpers: `src/features/interactions/utils/activity-timeline.ts`

Feed API:

`GET /api/v1/activity?tab=all|following|saved|quotes|alerts&cursor=&limit=`

Service: `getActivityFeed` in `activity-service.ts`

Pagination: cursor = ISO `createdAt` of last item; infinite scroll via IntersectionObserver.

---

## Activity types (`ActivityKind`)

| Kind | Source |
|------|--------|
| `saved_item` | `SavedItem` + discovery |
| `new_service` / `new_product` / `new_event` / `new_deal` / … | Followed business discoveries |
| `business_update` | Generic followed discovery |
| `quote_request` / `quote_reply` / `quote_received` / `quote_accepted` / `quote_declined` / `quote_expiring` | `QuoteRequest` status |
| `deal_ending` / `event_reminder` / `system_alert` / … | `Notification` types |

Each card: thumbnail (when available), title, provider/subtitle, timestamp, Open action.

---

## Quote integration

Quotes tab lists the signed-in user’s `QuoteRequest` rows (newest activity first).

Status mapping drives badge + kind (e.g. `QUOTE_SENT` → “Quote received” / high priority).

Deep-link: `/quotes/[id]`

All-tab merge dedupes quote rows against quote notifications when both exist.

---

## Saved strategy

- Rich cards with media, category · provider, saved date
- Collections promo strip (create / recent collections)
- Full collection management remains on `/collections`

---

## Notification / alerts strategy

Alerts tab surfaces `Notification` rows.

High-priority types (stronger card chrome):

- `DEAL_EXPIRING`
- `EVENT_REMINDER`
- `QUOTE_RECEIVED` / `QUOTE_REQUEST` / `QUOTE_ACCEPTED`
- `SYSTEM`

Opening an alert marks it read via `PATCH /api/v1/notifications/[id]`.

---

## Component hierarchy

```
ActivityExperience
├─ ActivityTabs
├─ NotificationPreferencesForm (optional)
├─ ActivityCollectionsPromo (Saved tab)
├─ ActivityTimeline
│  └─ ActivityCard
├─ ActivityEmptyState
└─ ActivitySkeleton
```

Paths: `src/features/interactions/components/activity/*`

---

## Analytics

| Event | When |
|-------|------|
| `activity_viewed` | Tab load |
| `saved_opened` | Saved card open |
| `quote_opened` | Quote card open |
| `business_update_opened` | Following / business update open |
| `alert_opened` | Alert card open |
| `collection_opened` | Collections promo / link |

---

## Future enhancements

- Price-drop activity (needs price history)
- Creator/USER follow updates
- Server-side merged cursor across heterogeneous sources
- Push deep-link → exact Activity card
- Business verification alert enrichment
