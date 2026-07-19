# Monetization Architecture

> **Milestone 16** — Monetization + Marketplace Economy  
> **Last updated:** July 16, 2026

---

## 1. Principles

- Monetization must improve user **and** business value
- Paid features cannot destroy discovery quality
- Atlas is **not** a traditional advertising platform
- Build foundations **before** payments

---

## 2. Module layout

```
src/features/monetization/
  components/   PlanPicker, PremiumInsightsPanel, AdminMonetizationDashboard
  services/     entitlements, promotions, abuse, premium insights, revenue overview
  hooks/        usePlans
  schemas/      promotion + plan change
  types/        FeatureKey, PlanDefinition
  stubs/        creator monetization, marketplace fees, payment providers
  utils/        plan-catalog
```

Promotions reuse the existing **Campaign** model (alias in product language).

---

## 3. Business plans

| Plan | Access highlights |
|------|-------------------|
| **Free** | Basic analytics, basic posting, draft promotions only |
| **Business Pro** | Premium analytics, active promotions (cap 3), AI assistant, calendar |
| **Enterprise** | Unlimited campaigns, API access, priority support |

Catalog: `src/features/monetization/utils/plan-catalog.ts`  
Persistence: `BusinessSubscription` (`plan`, `status`, `startedAt`/`endsAt`, `features` JSON)

Plan changes via `POST /api/v1/businesses/:id/growth-tools` `{ action: "set_plan" }` — **no billing**.

---

## 4. Feature entitlements

`assertFeatureAccess(businessId, feature)` gates:

- `campaigns` / `manual_campaigns_draft`
- `premium_analytics` / `growth_insights`
- `ai_assistant`
- `content_calendar`, `api_access`, …

Wired into:

- Campaign create / activate (`createPromotion` / `activatePromotion`)
- AI assist on growth-tools
- Premium insights API

---

## 5. Promoted discoveries

**Model:** `Campaign` (+ `budget`, `currency`, `moderationFlags`)

| Field | Maps to |
|-------|---------|
| business | `businessId` |
| discovery | `discoveryId` |
| audience | `audience` JSON |
| location | `locationId` / `locationHint` |
| budget | `budget` (intent only) |
| start/end | `startsAt` / `endsAt` |
| status | `CampaignStatus` |

### Ranking rules (unchanged philosophy)

Paid boost is **soft and capped** (`MAX_CAMPAIGN_BOOST = 0.18`).

Applied in feed ranking only when:

- Quality score ≥ 0.35
- AI relevance ≥ 0.25 **or** category fit ≥ 0.4

Promotion weight is **8%** of total score — never “highest bidder wins.”

### Abuse prevention

Before ACTIVE:

- Plan allows active promotions
- Concurrent active cap by plan
- Discovery must be PUBLISHED
- Description ≥ 40 chars + media required
- Spam / low enrichment quality blocked
- Create rate limit (10 / day / business)

---

## 6. Premium analytics

`GET /api/v1/businesses/:id/monetization?view=premium`

Returns:

- Customer trends (views, saves, WhatsApp, leads)
- Audience locations
- Best performing content
- Growth recommendations

Requires `premium_analytics` entitlement.

---

## 7. Creator & marketplace foundations (stubs)

- Creator partnerships / sponsored discoveries / brand collaborations — planned
- Transaction / booking / lead fee kinds — `takeRateBps: null`, no checkout
- Payment providers catalog: Stripe, Paystack, Flutterwave — **documented only**

---

## 8. Payment architecture (future)

Do not implement until business validation.

Suggested order:

1. Paystack (Nigeria launch)
2. Stripe (global cards)
3. Flutterwave (broader Africa / mobile money)

Flows later: subscription checkout, invoices, webhooks, dunning.  
Atlas keeps entitlement + ranking logic provider-agnostic.

---

## 9. Revenue analytics events

| Event | When |
|-------|------|
| `subscription_started` | Plan upgrade from Free |
| `subscription_cancelled` | Downgrade to Free |
| `promotion_created` | Promotion/campaign created |
| `campaign_started` | Promotion activated |
| `promotion_clicked` | Reserved for feed promo CTR |
| `business_upgrade_viewed` | Plan picker / upgrade intent |

Admin overview: `/admin/monetization` + `GET /api/v1/admin/monetization`

---

## 10. Admin

`/admin/monetization` shows:

- Placeholder MRR
- Plan mix
- Subscriptions
- Active / recent promotions

---

## 11. Free users & discovery quality

Organic feed ranking is unchanged for non-promoted content. Promoted items that fail quality/relevance gates receive **zero** boost — so free explorers still see quality discoveries first.
