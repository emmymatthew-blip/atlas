# Atlas Universal Category System

Scalable taxonomy for every current and future discovery type. Categories are **data**, not hard-coded UI arrays.

## Goals

Power:

- Create flows
- Search & filters
- Discovery feed
- Business profiles
- Quote Engine dynamic fields
- Recommendations & analytics

## Data model

### `Category`

| Field | Purpose |
|-------|---------|
| `id`, `name`, `slug` | Identity |
| `description`, `icon`, `color` | Presentation |
| `parentId` | Nested tree |
| `discoveryTypes[]` | Which discovery types may use this node (`[]` = all) |
| `keywords[]` | Search / suggest tokens |
| `isActive` | Soft-disable without breaking FKs |
| `isPopular` | Picker “Popular” + search chips |
| `sortOrder` | Sibling order |

### Business mapping

| Field | Purpose |
|-------|---------|
| `Business.categoryId` | **Primary** category |
| `BusinessSecondaryCategory` | Up to N secondary categories |
| `Business.specialties[]` | Free-text specialty tags |

### Discovery mapping

`Discovery.categoryId` → single category (prefer leaf when possible).

### Quote mapping

`QuoteRequest.serviceCategoryId` copied from the service discovery.  
`QuoteQuestion.categorySlug` matches taxonomy slugs / path segments for templates.

## Hierarchy

Example:

```
Food & Drink (food)
├── Restaurants
│   ├── Fine Dining
│   └── Local Cuisine
├── Street Food
├── Cafes & Coffee
├── Bakeries
└── Catering
```

Photography:

```
Photography & Videography
├── Wedding Photography
├── Portrait Photography
├── Product Photography
├── Event Photography
└── Videography
```

Legacy seed slugs preserved for compatibility: `food`, `fashion`, `technology`, `beauty`, `services`, `fitness`, `entertainment`, `shopping`, `events`.

## Discovery type filtering

When creating content:

1. Intent / discovery type
2. Filtered category tree (`discoveryTypes` contains type, or empty = all)
3. Optional subcategory drill-down

Examples:

| Type | Typical branches |
|------|------------------|
| `PRODUCT` / `DEAL` | Shopping, Fashion, Technology, Food retail |
| `SERVICE` | Professional / Creative / Legal / Repair / Photography |
| `EVENT` | Events & Entertainment |
| `JOB` | Jobs & Careers |
| `PROPERTY` | Property & Real Estate |
| Community (`GUIDE`, `LIST`, …) | Food, Travel, Community, Arts |

## APIs

| Endpoint | Use |
|----------|-----|
| `GET /api/v1/categories?tree=1&discoveryType=SERVICE` | Hierarchical picker |
| `GET /api/v1/categories?popular=1` | Popular roots |
| `GET /api/v1/categories?q=` | Flat search |
| `GET /api/v1/categories/suggest?title=&description=&discoveryType=` | Copy-based suggestions |
| `GET /api/v1/meta/create-options` | Still returns flat active categories for legacy callers |

## Create UX

`CategoryPicker` (`src/features/create/components/category-picker.tsx`):

- Search by name / path
- Popular + recent (localStorage)
- Suggested from title/description
- Hierarchical browse with “Use parent” shortcut

Wired into product, service, event, job, property, business, and generic create wizards.

## Search & filters

- Search API already filters by `categoryId`
- Discovery chips load **popular categories from the API** plus type intents (Services, Events, Jobs, …)
- Feed accepts `?category=` UUID

## Quote Engine

`resolveServiceQuestions(categorySlug)`:

1. DB templates for that slug
2. Fallback templates matched by slug **path segments** (e.g. `wedding-photography` → photography)
3. Generic defaults

Seed richer `quote_questions` rows against leaf slugs as the taxonomy grows.

## Recommendations

`suggestCategories()` scores DB rows using title/description tokens against `name`, `slug`, `keywords`, and `description`. Prefer deeper nodes when scores tie.

## Admin readiness (schema ready)

Future admin can:

- Add / edit / disable (`isActive`)
- Reorder (`sortOrder`)
- Merge (repoint FKs + deactivate)
- Toggle `isPopular`

No admin CRUD UI in this milestone — structure and APIs support it.

## Seed

```bash
npm run db:migrate   # apply 20260719010000_universal_category_system
npm run db:seed      # upserts full CATEGORY_TREE
```

Source: `prisma/seeds/categories.ts`.

## Extensibility

1. Add a node to `CATEGORY_TREE` (or admin later) — no app redeploy required for new leaves once admin exists.
2. Set `discoveryTypes` / `keywords` for filtering and suggest quality.
3. Attach quote templates by `categorySlug`.
4. Keep UI free of hard-coded category name lists.
