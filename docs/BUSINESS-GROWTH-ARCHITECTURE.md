# Business Growth Architecture

> Milestone 13 — Advanced Business Growth Platform  
> Last updated: July 16, 2026

## Principles

1. Atlas is **not an advertising platform only**.
2. Businesses pay (later) for **tools, insights, and growth capabilities**.
3. User experience stays valuable — discovery quality is protected.
4. **Money ≠ guaranteed top ranking**. Promotions are relevance- and quality-gated.

## Surfaces

| Route / API | Purpose |
|-------------|---------|
| `/business/dashboard` | Growth intelligence dashboard |
| `GET /api/v1/businesses/:id/growth` | Overview, trends, audience, growth score |
| `GET|POST /api/v1/businesses/:id/campaigns` | Promoted discoveries / campaigns |
| `GET|POST /api/v1/businesses/:id/calendar` | Schedule discoveries |
| `GET /api/v1/businesses/:id/leads` | Lead analytics |
| `GET|POST /api/v1/businesses/:id/growth-tools` | Subscription + AI assistant |
| `POST /api/v1/businesses/:id/events` | Profile / WhatsApp / phone / website leads |

## Dashboard sections

Overview · Customers · Content · Audience · Growth · Campaigns · Calendar · Settings

## Models

- `Campaign` — business, discovery, audience, location, dates, status, capped `boostWeight`
- `BusinessLead` — WhatsApp / phone / website / profile interest
- `BusinessSubscription` — Free / Business Pro / Enterprise (**no billing**)
- Discovery `scheduledAt` + status `SCHEDULED`
- Business `growthScore`, `responseRate`

## Growth score signals

Profile completeness · Content quality · Customer engagement · Response activity · Verification

## Feed promotion rules

Active campaigns contribute a **capped** `promotion` signal only when:

- Quality ≥ 0.35
- AI relevance ≥ 0.25 **or** category relevance ≥ 0.4
- Boost ≤ 0.18

Organic signals (location, interest, freshness, engagement, quality, AI, creator trust) still dominate.

## AI assistant

Actions: improve description · content ideas · promotions · posting times  
Uses audience peak hours when available (e.g. lunch window tips).

## Integrations foundation

Catalog stubs for inventory / POS / CRM under growth-tools — partners later.

## Analytics events

- `business_dashboard_viewed`
- `promotion_created`
- `campaign_started`
- `business_lead_generated`
- `analytics_viewed`

## Pending

- Monetization / payments
- Enterprise SSO / seats
- External POS/CRM connectors
