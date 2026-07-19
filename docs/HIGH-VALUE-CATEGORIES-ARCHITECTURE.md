# High-Value Categories Architecture

> **Milestone 14** — Jobs + Property + High-Value Categories  
> **Last updated:** July 16, 2026

---

## 1. Positioning

Jobs and properties are **discovery categories**, not separate product surfaces.

| Atlas is | Atlas is not |
|----------|--------------|
| Discovery of opportunities & places | A traditional job board |
| Feed + search first | A real-estate portal |
| WhatsApp as contact layer | In-app applications / escrow |

Cards still render through **DiscoveryCard**. Detail routes (`/job/[id]`, `/property/[id]`) are specialized presentations of the same Discovery entity.

---

## 2. Data model

Both types extend `Discovery` (`prisma/schema.prisma`):

### Shared

- `title`, `description`, `locationId`, `businessId`, `whatsapp`
- `expiresAt` — expired listings leave active feed/search (`status` → `EXPIRED` via `markExpiredDiscoveries`)
- `media` — optional for jobs; required for properties

### Job (`type = JOB`)

| Field | Notes |
|-------|--------|
| `organizer` | Company / business display name |
| `employmentType` | FULL_TIME, PART_TIME, CONTRACT, INTERNSHIP, TEMPORARY |
| `experienceLevel` | ENTRY … EXECUTIVE, ANY |
| `salaryMin` / `salaryMax` | Salary range |
| `requirements` | Free text |
| `expiresAt` | Required |

### Property (`type = PROPERTY`)

| Field | Notes |
|-------|--------|
| `propertyType` | APARTMENT, HOUSE, OFFICE, LAND, SHORT_LET |
| `listingType` | FOR_SALE, FOR_RENT, SHORT_LET |
| `price` / `currency` | Listing price |
| `bedrooms` / `bathrooms` | Counts |
| `features` | Amenities text |
| `availability` | AVAILABLE, etc. |

Migration: `prisma/migrations/20260716280000_high_value_categories/`

---

## 3. Feature modules

```
src/features/jobs/
  components/   CreateJobWizard, JobDetail
  hooks/        useCreateJob
  services/     job-service, job-matching-stub (AI prep)
  schemas/      JobCreateSchema → Discovery
  types/        Employment / match candidate shapes
  utils/        evaluateJobTrust

src/features/properties/
  components/   CreatePropertyWizard, PropertyDetail
  hooks/        useCreateProperty
  services/     property-service, property-recommendation-stub
  schemas/      PropertyCreateSchema → Discovery
  types/
  utils/        evaluatePropertyTrust
```

APIs:

- `POST /api/v1/jobs`, `GET /api/v1/jobs/[id]`
- `POST /api/v1/properties`, `GET /api/v1/properties/[id]`

Pages:

- `/create/job`, `/job/[id]`
- `/create/property`, `/property/[id]`

---

## 4. Feed integration

Published JOB / PROPERTY discoveries are eligible for the Discovery Feed like any other type.

- Ranking uses existing feed pipeline + expiry filter
- View interactions: `JOB_VIEW` / `PROPERTY_VIEW`
- Detail href via `discoveryDetailHref`

Example card titles: “New apartment available”, “Software developer needed”.

---

## 5. Search integration

Supports queries such as:

- `software jobs`
- `2 bedroom apartment`
- `office space`

Filters:

| Type | Filters |
|------|---------|
| Jobs | Category, location, employment type |
| Properties | Type, price (API), location, bedrooms |

Natural-language inference soft-selects `JOB` or `PROPERTY` when the query contains hiring/housing terms. AI query understanding includes `jobs` and `property` intents (prep for matching).

---

## 6. Expiry

- Active discovery requires `expiresAt` null or in the future
- `markExpiredDiscoveries()` sets `status = EXPIRED` for past-due published listings
- Jobs require expiry on create; properties may set optional expiry

---

## 7. Trust foundations

Higher-risk categories surface signals (not full KYC):

| Signal | Source |
|--------|--------|
| Verified company / agent | `business.verified` |
| Account history | Creator account age |
| Content quality | Description length, requirements/features, media |

Used in detail badges and search trust scoring.

---

## 8. Reporting

Users can report fake jobs/properties/scams via existing report flow:

- Reasons: SPAM, FRAUD, **SCAM**, INCORRECT_INFORMATION, INAPPROPRIATE_CONTENT

---

## 9. Analytics

| Event | When |
|-------|------|
| `job_viewed` | Job detail / interaction |
| `job_contact_clicked` | WhatsApp CTA |
| `property_viewed` | Property detail |
| `property_contact_clicked` | WhatsApp CTA |
| `application_interest` | Job WhatsApp interest |

---

## 10. AI preparation (not shipped)

Stubs only:

- `suggestJobMatches` — future candidate ↔ job matching
- `suggestPropertyRecommendations` — future preference-based property recs

Do not wire into feed ranking until quality and safety gates exist.

---

## 11. Principles checklist

- [x] Discovery entity + DiscoveryCard
- [x] WhatsApp primary contact
- [x] Not a job board / real-estate site
- [x] Expiry removes stale high-value listings
- [x] Trust + report foundations for higher risk
