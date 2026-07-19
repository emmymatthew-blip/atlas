# Atlas `/create` System — Current Implementation

> **Audience:** Product engineers, designers, and AI agents improving or extending creation flows.  
> **Source of truth:** Codebase inspection as of July 2026 (Atlas Pulse v3).  
> **Rule:** Features listed under **Planned** or **Partially implemented** are *not* shipped as complete UX.

---

## Create Kit (shared infrastructure)

Dedicated listing wizards share chrome and lifecycle under `src/features/create/`:

| Piece | Role |
|-------|------|
| `CreateLayout` / `CreateHeader` / `CreateProgress` / `CreateFooter` | Consistent shell + progress |
| `CreateDraftBanner` + `useCreateDraft` | Autosave / restore / discard (localStorage) |
| `CreatePreviewCard` / `CreateReview` / `CreateChecklist` | Live DiscoveryCard preview + review |
| `CreatePublishStages` / `CreateSuccess` | Staged publish + celebration actions |
| `ListingPhotoUploader` / `AtlasLocationPicker` / `CategoryPicker` / `CreateContactFields` / `PricingSection` | Shared field groups |
| `useCreateWizard` / `usePublish` / `publishJson` | Thin route controllers |

**Migrated wizards:** service, product, event, job, property.  
**Still type-specific:** general `/create` discovery wizard, `/business/create` (can adopt kit chrome incrementally).  
**Server drafts / scheduling:** still schema-only; kit drafts are **client-side**.

---

## Status legend

| Label | Meaning |
|-------|---------|
| **Implemented** | Works in production code paths today |
| **Partially implemented** | Schema/API/UI fragment exists; incomplete UX or dual paths |
| **Planned** | Mentioned in product docs or extension section only — **not built** |

---

# 1. Product Overview

## Purpose of `/create`

`/create` is Atlas’s primary **content publishing surface**. Authenticated users publish discoveries (posts, services, products, events, jobs, properties, etc.) that appear in the Discover feed, typed detail pages, search, and business profiles.

Business account creation lives on a **separate** route: `/business/create` (creates a `Business` row, not a `Discovery`).

## User problem it solves

People nearby need a fast way to **share what’s discoverable** — a service offer, a product, an event, a job, a property, or a local tip — without leaving the discovery app. `/create` is the write path that feeds the read path (`/discover`).

## Who uses it

| Persona | How they use create |
|---------|---------------------|
| Everyday explorers | Guides, tips, recommendations, general posts |
| Service providers | `SERVICE` discoveries (and later Quote Engine from service listings) |
| Sellers | `/create/product` marketplace listings |
| Event organizers | `/create/event` |
| Employers | `/create/job` |
| Property listers | `/create/property` |
| Business owners | `/business/create` then optionally attach discoveries to their business |

## Connection to Atlas discovery

```
User publishes via /create*
        ↓
Discovery (+ Media) rows written
        ↓
Feed ranking / search / typed routes (/product, /event, /job, /property)
        ↓
DiscoveryCard in feed, profile, business pages
```

All marketplace-style types (product, event, job, property) are still **`Discovery` records** with a `type` discriminant — not separate product/service/event tables.

## Philosophy (as implemented)

1. **Discovery-first** — creation produces feed-native content, not a separate CMS.
2. **WhatsApp as contact** — many forms collect WhatsApp; Atlas does not own messaging.
3. **Mobile-first publishing** — center Create tab, floating nav, narrow form columns.
4. **Type-specific depth** — high-value categories get dedicated wizards; general types use the 4-step discovery wizard.
5. **Publish-now bias** — wizards hardcode `status: "PUBLISHED"` and `visibility: "PUBLIC"` (server draft/schedule exist in schema only; Create Kit adds **client** draft autosave).
6. **Service pricing modes** — `SERVICE` discoveries use `pricingType` + optional `quoteEnabled` (Discovery-first; no separate Service table).
7. **Unified kit** — dedicated wizards share Create Kit UI/lifecycle; routes stay separate.

---

# 2. Complete User Journey

## Implemented happy path (general discovery)

```
Entry (nav Create / secondary CTAs)
        ↓
Auth gate (login?next=/create)
        ↓
/create page loads options (categories, locations, places, owned businesses)
        ↓
Optional chips → dedicated product/event/job/property routes
        ↓
OR CreateDiscoveryWizard Step 1 — content type selection
        ↓
Step 2 — media upload (required ≥1)
        ↓
Step 3 — details form
        ↓
Step 4 — text summary “preview”
        ↓
Client gate (canContinue) + POST /api/v1/discoveries
        ↓
Server Zod + ownership checks + DB write
        ↓
Toast “Discovery published” → /discoveries/[id]
```

## Entry points (**Implemented**)

| Source | Behavior |
|--------|----------|
| Mobile floating nav | Center **Create** pill (rose primary + glow) → `/create` |
| Desktop sidebar | Same nav item → `/create` |
| `/create` chips | Links to product / event / job / property |
| Feed empty state, profile, business dashboard, creator dashboard | Secondary links into create routes |
| `/business/create` | Separate business onboarding wizard |

`protectedRoutes` includes `/create` and `/business/create` (`src/config/navigation.ts`).

## Create button interaction (**Implemented**)

- Mobile: Create icon sits in a filled primary circle with rose glow; label uses primary color.
- Desktop: Sidebar Create item; active state uses primary tint (same nav config).
- Unauthenticated users hitting `/create` redirect to `/login?next=/create`.

## Content type selection (**Implemented** — Create Experience v2 Step 1)

**Progress chrome:** Title reads **Choose Discovery Type** with **Step 1 of N** and the existing segment progress bar (`role="progressbar"`).

**Inviting intro (inside step body):**
- Headline: “What would you like people to discover today?”
- Supporting copy: “Choose the type that best describes what you’re sharing…”

**Quick Create (premium shortcut cards):** Product, Service, Deal, Event, Job, Property — each links to a dedicated wizard. Business profile linked separately.

**Grouped discovery types** (general wizard selection via `CreateTypeStep`):

| Group | Types |
|-------|--------|
| Business & Commerce | Deep-links to dedicated flows: Product → `/create/product`, Service → `/create/service`, Deal → `/create/deal`, Event → `/create/event` |
| Community & Discovery | `GUIDE`, `RECOMMENDATION`, `LOCAL_TIP`, `LIST` (in-wizard) |
| More ways to share | `BUSINESS` (Business update), `POST` (General discovery) |

**Rich type cards:** Icon, title, expanded description, optional helper text. Selection = accent border, soft elevation, primary ring, check indicator; hover/press feedback; `role="radio"` + `aria-checked` inside a radiogroup.

**Not in discovery type picker:** `JOB`, `PROPERTY` — Quick Create only (dedicated routes).

**Overlap:** User can create `PRODUCT` / `EVENT` either via Quick Create (deeper fields) **or** by selecting the type in the general wizard. Helper text on those cards points to Quick Create when relevant.

## Form completion (**Implemented**, varies by route)

- Discovery: multi-step (4).
- Business: multi-step (6).
- Product / event / job / property: **single scrolling form** (not stepped).

## Media upload (**Implemented**)

- Inline file input + object URL previews (no shared `MediaUploader` component).
- Upload to `POST /api/v1/media/upload` → Cloudinary.
- Discovery/product/event/property: bucket `discoveries`.
- Business logo/cover: bucket `businesses`.

## Preview (**Partially implemented**)

- Discovery step 4 and business final step show a **text summary** (type, title, media count / logo).
- **No** live `DiscoveryCard` / feed preview.
- Product/event/job/property: **no** dedicated preview step.

## Validation (**Partially implemented**)

| Layer | Status |
|-------|--------|
| Client `canContinue` / length checks | Implemented (ad-hoc, not Zod) |
| Server Zod schemas | Implemented |
| Inline field error UI | Mostly absent — toast on publish failure |
| Media MIME/size | Implemented in media service |

## Publishing (**Implemented**)

Always publishes as `PUBLISHED` + `PUBLIC` from wizards. Success = Sonner toast + `router.push` to typed or generic detail URL.

## Success state (**Partially implemented**)

- Toast + navigation to detail page.
- No dedicated success screen, confetti, or “share your discovery” modal.

## Draft / autosave (**Planned** in UI)

Schema supports `DRAFT` / `SCHEDULED` / `scheduledAt`. Wizards do not expose them.

---

# 3. UI/UX Design Documentation

## Visual style (**Implemented** — Atlas Pulse v3)

| Token | Dark | Light |
|-------|------|-------|
| Background | `#050505` | `#FAFAFA` |
| Surface | `#111111` | `#FFFFFF` |
| Primary (Atlas Rose) | `#FF375F` | `#E11D48` |
| Energy / Premium / Creator | orange / gold / magenta accents | same family |

**Overall look:** Dark-first discovery app; create forms are quiet gray/white surfaces with rose primary CTAs. Media is the hero elsewhere; create screens are form-forward.

**Brand style:** Premium social discovery — not SaaS dashboard purple/cyan.

**Typography:** `font-display` for page titles (`New discovery`, etc.); body/caption for helpers; uppercase micro-labels (`CREATE`, tracking wide).

**Spacing:** Page padding ~`1rem`; form column `max-w-xl` (discovery) or `max-w-lg` (product family); `space-y-4`; bottom padding on single-page forms (`pb-24`) to clear floating nav.

**Cards:** shadcn `Card` / `CardHeader` / `CardTitle` / `CardContent` for steps 2–4 and domain forms.

**Buttons:** Primary rose (`Button` default = primary + soft glow); outline for Back; full-width publish on domain wizards.

**Animations:** Limited — `Loader2` spin, `transition-colors` on type cards, `atlas-press` / Framer on **nav** (not inside wizards). Progress bars are static fills.

**Optical centering:** `.atlas-optical-center` shifts narrow columns left by half sidebar width on `md+`.

---

## Screens

### Screen: Create hub (`/create`)

| | |
|--|--|
| **Purpose** | Entry + general discovery wizard |
| **Layout** | Full-width wizard column (Quick Create + grouped types live in Step 1) |
| **Main components** | `CreateDiscoveryWizard`, `CreateTypeStep`, page-level `ErrorState` |
| **User actions** | Jump to dedicated create routes via Quick Create; select a type and continue the 4-step wizard |
| **Empty** | N/A (wizard always shown if data loads) |
| **Loading** | SSR; failure → `ErrorState` |
| **Error** | Auth redirect; DB load `ErrorState` |

### Screen: Discovery type selection (wizard step 1)

| | |
|--|--|
| **Purpose** | Inspire publishing and choose discovery type |
| **Layout** | Progress header (“Choose Discovery Type” · Step 1 of N) → inviting H2 + blurb → Quick Create 2×2 cards → sectioned type groups with rich cards → Back/Continue footer |
| **Components** | `CreateTypeStep` (`src/features/discovery/components/create-type-step.tsx`) |
| **Actions** | Open dedicated wizard (Quick Create); select one type (`aria` radiogroup); Continue if selected |
| **Empty / loading / error** | None beyond disabled Continue |
| **Selection behavior** | Single-select; Continue enables when `type` is set; selecting a non-`SERVICE` type clears service pricing draft state |

### Screen: Discovery media (wizard step 2)

| | |
|--|--|
| **Purpose** | Add images/videos |
| **Layout** | Card “Media” → dashed dropzone / file input → grid of previews with remove + move up/down |
| **Actions** | Pick files, reorder, remove |
| **Empty** | Dashed `ImagePlus` zone |
| **Loading** | Per-item uploading overlay + spinner |
| **Error** | Per-item error string; blocks continue |

### Screen: Discovery details (wizard step 3)

| | |
|--|--|
| **Purpose** | Title, copy, taxonomy, contact, price |
| **Layout** | Card with labeled inputs/selects |
| **Actions** | Fill fields; DEAL shows expiry |
| **Validation** | Title ≥ 3 to continue |

### Screen: Discovery publish summary (wizard step 4)

| | |
|--|--|
| **Purpose** | Confirm before publish |
| **Layout** | Card listing type, title, media count + explanatory copy |
| **Actions** | Back / Publish discovery |
| **Loading** | Button “Publishing…” |

### Screen: Product listing (`/create/product`) — Premium listing experience

| | |
|--|--|
| **Purpose** | Publish `PRODUCT` or `DEAL` discovery |
| **Layout** | Photos → Basic (rich listing-kind cards) → Pricing & condition → Location → Contact → Publish → **Review** |
| **Components** | `CreateProductWizard` + shared `ListingPhotoUploader`, `LocationPicker`, `CategoryPicker`, `CreateContactFields`, `DiscoveryCard` |
| **Listing kinds** | New product, Used item, Deal, Promotion (rich cards); `?kind=DEAL` prefills Deal |
| **Pricing** | Dynamic label (Selling price / Deal price) + live NGN formatting; segmented condition |
| **Success** | Toast → `/product/[id]` |

### Screen: Service (`/create/service`) — Premium listing experience

| | |
|--|--|
| **Purpose** | Publish `SERVICE` discovery with pricing / quotes |
| **Layout** | Work examples → Basic → Pricing (fixed / starting-from / quote + form builder) → Location → Contact → Review |
| **Components** | `CreateServiceWizard`, `QuoteFormBuilder`, shared create kit, live `DiscoveryCard` |
| **Validation** | Title ≥12 chars & ≥2 words; category; location; WhatsApp; pricing mode fields |
| **Success** | Toast → `/discoveries/[id]` (Service Detail v2) |

### Screen: Deal (`/create/deal`)

Redirects to `/create/product?kind=DEAL` (same premium product wizard, Deal pre-selected, expiry required).

### Screen: Event (`/create/event`) — Premium listing experience

| | |
|--|--|
| **Purpose** | Publish `EVENT` discovery |
| **Layout** | Photos → Basic → Schedule → Location & venue → Registration → Contact → Publish → **Review** |
| **Components** | `CreateEventWizard` + shared create kit + live `DiscoveryCard` |
| **Notes** | WhatsApp optional; external registration URL; searchable location + venue field |
| **Success** | Toast → `/event/[id]` |

### Screen: Job (`/create/job`) — Premium listing experience

| | |
|--|--|
| **Purpose** | Publish `JOB` discovery |
| **Layout** | Cover (optional) → Basic → Role details → Compensation → Requirements → Location → Contact & closing → Publish → **Review** |
| **Components** | `CreateJobWizard` + shared create kit; employment rich cards; experience segmented control; requirement chips |
| **Compensation** | Min/max salary with NGN formatting preview |
| **Success** | Toast → `/job/[id]` |

### Screen: Property (`/create/property`) — Premium listing experience

| | |
|--|--|
| **Purpose** | Publish a `PROPERTY` discovery with marketplace-grade listing UX |
| **Layout** | Mobile-first section cards: Photos → Basic information → Property details → Amenities → Location → Contact → Publish; then **Review before publish** phase |
| **Components** | `CreatePropertyWizard`, shared `ListingPhotoUploader` / `LocationPicker`, `NumberStepper`, `AmenitiesPicker`, `DiscoveryCard` (live preview) |
| **Property types** | Rich cards: Apartment, House, Office, Land, Short Stay (`SHORT_LET`) |
| **Listing types** | Segmented control: Rent / Sale / Short Stay — drives price label |
| **Dynamic pricing** | Rent → “Price per year”; Sale → “Selling price”; Short Stay → “Price per night” + live NGN formatting |
| **Photos** | Drag & drop, gallery, camera (`capture`), cover = first image, reorder, set cover, count vs max |
| **Amenities** | Preset chips + custom additions; stored as comma-separated `features` |
| **Location** | Searchable selector; shows address / area / city / state (`region`) / country; map-ready copy |
| **Contact** | Business (optional), WhatsApp with visibility toggle; Phone/Email placeholders (soon) |
| **Publish** | Review phase with live feed card + summary; Edit listing / Publish property |
| **Success** | Toast → `/property/[id]` |

### Screen: Business create (`/business/create`) — Premium onboarding

| | |
|--|--|
| **Purpose** | Create `Business` profile (not a Discovery) |
| **Layout** | Brand visuals → Basic info → Location → Contact → Publish → **Review** (profile card preview) |
| **Components** | `CreateBusinessWizard` + shared `LocationPicker`, `CategoryPicker`, `CreateSectionCard` |
| **Success** | Toast → `/business/[slug]` |

---

# 4. Screenshots / Visual References

**Screenshots were not captured in this documentation pass** (authenticated UI). Another engineer should attach PNGs from a logged-in session:

| Suggested capture | What it shows |
|-------------------|---------------|
| `/create` full page | Quick Create + grouped type cards |
| Discovery step 2 | Media grid + uploading state |
| Discovery step 4 | Text summary publish |
| `/create/product` | Listing kind + form density |
| `/business/create` mid-step | Step chrome + progress |
| Mobile nav Create | Primary glow pill |

### Layout wireframe — discovery wizard Step 1 (Create Experience v2)

```
┌─────────────────────────────────┐
│ CREATE                          │
│ Choose Discovery Type           │
│ Step 1 of 4                     │
│ ████░░░░ (progress)             │
│                                 │
│ What would you like people to   │
│ discover today?                 │
│ Choose the type that best…      │
│                                 │
│ Quick Create                    │
│ ┌──────────┐ ┌──────────┐       │
│ │ Product  │ │ Event    │       │
│ └──────────┘ └──────────┘       │
│ ┌──────────┐ ┌──────────┐       │
│ │ Job      │ │ Property │       │
│ └──────────┘ └──────────┘       │
│                                 │
│ Business & Commerce             │
│ ┌─────────────────────────────┐ │
│ │ [icon] Service …        ✓   │ │
│ └─────────────────────────────┘ │
│ … Product / Deal / Event …      │
│                                 │
│ Community & Discovery           │
│ … Guide / Recommendation / …    │
│                                 │
│ More ways to share              │
│ … Business update / General …   │
│                                 │
│ [Back]              [Continue]  │
└─────────────────────────────────┘
```

### Layout wireframe — discovery wizard (steps 2–N)

```
┌─────────────────────────────┐
│ CREATE                      │
│ New discovery / New service │
│ Step N of M                 │
│ ████░░░░ (progress)         │
│                             │
│ ┌─────────────────────────┐ │
│ │ Media / Details /       │ │
│ │ Summary                 │ │
│ └─────────────────────────┘ │
│                             │
│ [Back]           [Continue] │
└─────────────────────────────┘
     floating nav below (mobile)
```

---

# 5. Component Design System

There is **no** `src/features/create/` package. Create UI is feature-owned wizards plus shared primitives.

## Wizard components (**Implemented**)

| Name | File | Purpose | Props | Variants / states |
|------|------|---------|-------|-------------------|
| `CreateDiscoveryWizard` | `src/features/discovery/components/create-discovery-wizard.tsx` | 4-step general create (6–7 when SERVICE) | `categories`, `locations`, `places`, `businesses`, `currentUserId` | steps 1–N; `publishing`; media `uploading`/`error` |
| `CreateTypeStep` | `src/features/discovery/components/create-type-step.tsx` | Step 1 inviting type selection + Quick Create | `selectedType`, `onSelectType` | selected / hover / focus / press; radiogroup |
| `CreateProductWizard` | `src/features/marketplace/components/create-product-wizard.tsx` | Premium product/deal listing (edit + review) | `initialListingKind?` | `publishing`; `phase`; media uploading |
| `CreateServiceWizard` | `src/features/discovery/components/create-service-wizard.tsx` | Premium service listing + quotes | none | `publishing`; `phase`; pricing / quote form |
| `CreateEventWizard` | `src/features/events/components/create-event-wizard.tsx` | Premium event listing (edit + review) | none | `publishing`; `phase` |
| `CreateJobWizard` | `src/features/jobs/components/create-job-wizard.tsx` | Premium job listing (edit + review) | none | `publishing`; `phase` |
| `CreatePropertyWizard` | `src/features/properties/components/create-property-wizard.tsx` | Premium property listing (edit + review phases) | none (client fetch options) | `publishing`; `phase` edit/review; media uploading |
| `CreateBusinessWizard` | `src/features/business/components/create-business-wizard.tsx` | Premium business profile onboarding | none | `publishing`; `phase` edit/review |
| Shared create kit | `src/features/create/` | `ListingPhotoUploader`, `LocationPicker`, `CategoryPicker`, `CreateContactFields`, `CreateSectionCard` | — | reused by dedicated wizards |
| `AmenitiesPicker` | `…/create-property/amenities-picker.tsx` | Preset + custom amenity chips | `value`, `onChange` | selected chips |
| `NumberStepper` | `…/create-property/number-stepper.tsx` | Beds/baths steppers | `value`, `onChange`, min/max | — |

## Shared UI primitives used (**Implemented**)

| Name | Location | Role in create |
|------|----------|----------------|
| `Button` | `src/components/ui/button.tsx` | Primary/outline/ghost; min touch height |
| `Input` / `Label` | `src/components/ui/` | Form fields |
| `Badge` | `src/components/ui/badge.tsx` | Category/condition chips (product) |
| `Card*` | `src/components/ui/card.tsx` | Step containers |
| `ErrorState` | `src/components/common/` | `/create` load failures |
| Sonner toasts | `src/components/ui/sonner.tsx` | Success/error feedback |

## Named components that do **not** exist as files

These appear in product language but are **inline patterns**, not extracted components:

- `CreateTypeCard` → type `<button>` list in discovery wizard  
- `MediaUploader` → duplicated file input + preview grid in each wizard  
- `UploadPreview` → local `DraftMedia` + `<img>` / video  
- `StepIndicator` → flex `h-1.5` bars  
- `FormCard` → shadcn `Card`  
- `PrimaryButton` → default `Button`

## Hooks (**Partially implemented**)

Exported but **not used by wizards** (wizards call `fetch` directly):

- `use-create-product.ts`, `use-create-event.ts`, `use-create-job.ts`, `use-create-property.ts`

---

# 6. Responsive Design

| Breakpoint | Behavior |
|------------|----------|
| `< md` (~768px) | Floating bottom nav; create forms full width with page padding; Create tab emphasized |
| `≥ md` | Desktop sidebar; `.atlas-optical-center` recenters form column; mobile nav hidden |

**Layout changes:** Same wizard content; column max-width only. No tablet-specific create layout.

**Touch:** `--touch-min: 2.75rem` on buttons/nav links; type cards use large tap targets (`py-3`).

**Overflow:** Media grids; long select lists; `pb-24` avoids floating nav covering Publish. No sticky publish bar component (padding only).

**Drag/drop:** File input / click only — **no** HTML5 drag-and-drop handlers in wizards.

---

# 7. Content Types

## Discovery types in general wizard (**Implemented**)

| Name | Purpose | UI | Required (client) | Optional | Media | DB |
|------|---------|-----|-------------------|----------|-------|-----|
| Guide | Curated picks | Type card | type, ≥1 media, title≥3 | desc, category, location, place, business, whatsapp, price | ≥1 | `Discovery.type` + `Media` |
| Recommendation | Worth trying | same | same | same | ≥1 | same |
| List | Numbered-style list | same | same | same | ≥1 | same |
| Local tip | Area insider tip | same | same | same | ≥1 | same |
| Product | Something to buy | Type card **and** `/create/product` | Wizard: weak client rules; server requires price | … | ≥1 | `PRODUCT` |
| Service | Skill/offer | Type card | same as guide | … | ≥1 | `SERVICE` |
| Deal | Limited offer | Type card (+ product DEAL path) | expiresAt UI; server requires expiry | … | ≥1 | `DEAL` |
| Event | Happening | Type card **and** `/create/event` | General wizard lacks venue/startsAt fields → **server may fail** if used here | … | ≥1 | `EVENT` |
| Business Update | News from a business | Type card | same | … | ≥1 | `BUSINESS` (discovery type, not Business entity) |
| Post | General share | Type card | same | … | ≥1 | `POST` |

## Dedicated high-value types (**Implemented**)

| Name | Route | Icon/style | Form | Required (client highlights) | Media | Maps to |
|------|-------|------------|------|------------------------------|-------|---------|
| Product listing | `/create/product` | Rich kind cards + condition segment | Edit → Review → Publish | photos, title, desc, category, location, price, condition, whatsapp; expiry if deal/promo | ≥1 images | `PRODUCT` or `DEAL` |
| Event | `/create/event` | Section cards + review | Edit → Review → Publish | photos, title, desc, venue, startsAt, organizer, location | ≥1 images | `EVENT` |
| Job | `/create/job` | Section cards + review | Edit → Review → Publish | title, desc, company, location, whatsapp, expiresAt | optional | `JOB` |
| Property | `/create/property` | Section cards + review phase | Edit → Review → Publish | photos, basics (type/listing/price), beds/baths, amenities, location search, contact, live card preview | ≥1 images | `PROPERTY` |

## Business entity (**Implemented**, separate)

| Name | Route | Purpose | DB |
|------|-------|---------|-----|
| Business profile | `/business/create` | Ownable business account | `Business` (+ optional logo/cover URLs) |

## Completed Project (**Planned**)

**Not implemented** in `src/` (no type, route, wizard, or model). Older product docs may mention portfolio / completed work — treat as future.

---

# 8. Form Experience

## Structure

| Flow | Pattern |
|------|---------|
| Discovery | Linear 4-step wizard with Back/Continue |
| Business | Linear 6-step wizard |
| Product/Event/Job/Property | Monolithic form + bottom publish |

## Multi-step

- Progress: filled primary segments vs muted.
- Step index state in React (`useState`).
- No URL step query params (refresh loses step).

## Validation

1. Client: presence/length gates before next/publish.
2. Server: Zod (`DiscoveryCreateSchema`, domain schemas).
3. UX: mostly toast on failure; few inline field errors.

## Autosave / drafts

| Capability | Status |
|------------|--------|
| Autosave | **Planned** (not built) |
| Draft button | **Planned** (schema `DRAFT` unused by UI) |
| LocalStorage resume | **Planned** (not built) |

---

# 9. Media Upload UX

## Supported (**Implemented**)

| Kind | MIME | Max size |
|------|------|----------|
| Images | jpeg, png, webp, avif | 10MB |
| Videos | mp4, webm, quicktime | 50MB |

Cap: `MAX_MEDIA_ITEMS = 10`.

## Interface (**Implemented**)

- Hidden/native `<input type="file">` triggered from dashed zone or button.
- Object URL previews while uploading.
- Discovery wizard: uploading spinner, error per tile, move up/down, remove (`X`).
- Domain wizards: simpler grid; failed uploads often removed; less consistent uploading UI.
- Job: `accept="image/*"` only.
- Business: single logo + cover uploads on final step.

## Not implemented

- Drag/drop zones with `onDrop`
- Upload progress % bar
- Cropping / filters
- Reorder via drag handles (Grip icon imported in discovery wizard but reorder is button-based)
- Shared reusable uploader component

Storage backend in code: **Cloudinary** (folders `atlas/{bucket}/{userId}`), despite architecture docs mentioning Supabase Storage.

---

# 10. Database Architecture

## Core models used by create

```
User ──creates──► Discovery ──has many──► Media
                      │
                      ├── optional Business (must be owned)
                      ├── optional Category
                      ├── optional Location
                      └── optional Place
```

| Model | Role in create |
|-------|----------------|
| `Discovery` | Canonical content row (`type`, title, price, event/job/property fields, status, visibility, …) |
| `Media` | Attached images/videos (`url`, `thumbnailUrl`, `sortOrder`, …) |
| `Business` | Created via `/business/create`; optional attach on discoveries |
| `Category` / `Location` / `Place` | Taxonomy / geo options |
| `BusinessLead` / notifications / AI jobs | Side effects after publish (not form fields) |

## Not separate tables

There are **no** `Product`, `Service`, `Event`, `Job`, `Property`, or `CompletedProject` tables. Domain meaning is encoded on `Discovery.type` + type-specific columns.

## Relations (create-relevant)

- `Discovery.creatorId` → `User.id` (always set to publisher)
- `Discovery.businessId` → `Business.id` (nullable; ownership enforced)
- `Media.discoveryId` → `Discovery.id`

---

# 11. API and Backend Flow

## Routes (**Implemented**)

| Method | Path | Body schema | Service |
|--------|------|-------------|---------|
| POST | `/api/v1/discoveries` | `DiscoveryCreateSchema` | `createDiscovery` |
| PATCH/GET/DELETE | `/api/v1/discoveries/[id]` | update/get/delete | discovery-service |
| POST | `/api/v1/products` | `ProductCreateSchema` | → `createDiscovery` |
| POST | `/api/v1/events` | `EventCreateSchema` | → `createDiscovery` |
| POST | `/api/v1/jobs` | `JobCreateSchema` | → `createDiscovery` |
| POST | `/api/v1/properties` | `PropertyCreateSchema` | → `createDiscovery` |
| POST | `/api/v1/businesses` | `BusinessCreateSchema` | `createBusiness` |
| POST | `/api/v1/media/upload` | multipart + bucket | `uploadDiscoveryMedia` |
| GET | `/api/v1/meta/create-options` | — | categories, locations, places, businesses |
| GET | `/api/v1/me` | — | current user id for client wizards |

## End-to-end sequence

```
User taps Publish
  → Wizard fetch(POST)
    → ensurePublicUser()
      → Zod.parse
        → assertBusinessOwnership (if businessId)
          → prisma.discovery.create (+ nested media)
            → side effects (follower notify, AI enqueue, analytics)
              → JSON { success, data }
                → toast + router.push(detail)
```

## Server actions

Create flows use **Route Handlers**, not Next.js Server Actions.

---

# 12. Permissions

## Who can create (**Implemented**)

- Any authenticated **public** user (`ensurePublicUser`) may create discoveries.
- Attaching `businessId` requires `Business.ownerId === userId`.

## Who can edit / delete (**Implemented** in service + RLS)

- Creator of the discovery, **or**
- Owner of the linked business.

`updateDiscovery` / `deleteDiscovery` in `discovery-service.ts` enforce the same rules.

## Business ownership

- Only owned businesses appear in create dropdowns (filtered by `ownerId`).
- Server re-checks ownership on write.

## RLS (Postgres) — discoveries / media

From `prisma/sql/rls_policies.sql`:

- **Select:** own rows, or `PUBLISHED` + `PUBLIC`
- **Insert:** `creator_id = auth.uid()` and business null or `is_business_owner`
- **Update/Delete:** creator or business owner
- **Media:** scoped via owning discovery

App APIs typically use Prisma with service/pool credentials (RLS is defense-in-depth for direct Supabase client access).

---

# 13. Existing Design Patterns

| Pattern | Used in create? | Notes |
|---------|-----------------|-------|
| Cards | Yes | Step/form containers |
| Wizards / step flows | Yes | Discovery + business |
| Single-page forms | Yes | Product/event/job/property |
| Toast notifications | Yes | Sonner success/error |
| Sheets / bottom sheets | **No** in create |
| Modals / dialogs | **No** in create |
| Floating primary CTA | Nav Create only | Forms use inline/footer buttons |
| Badge chip selectors | Yes | Product categories/conditions |
| Progress segment bars | Yes | Discovery + business |
| Optical center column | Yes | Desktop |

---

# 14. Completed Projects System

| Aspect | Status |
|--------|--------|
| Purpose in product vision | Showcase past work for service providers (docs) |
| Implementation | **Planned — not in codebase** |
| Differs from services/products | N/A (no model) |
| Creation flow | None |
| Display design | None |
| Media behavior | None |

Do not document Completed Projects as available. Extension should add a discovery type or related entity later (see §16).

---

# 15. Current UX Problems

Documented for improvement planning — **not fixed here**.

1. **Dual entry points** — Product/Event creatable in general wizard *and* dedicated routes with different field completeness (EVENT from general wizard lacks venue/startsAt → easy server validation failure).
2. **JOB/PROPERTY hidden** from type picker — discoverable only via chips; easy to miss.
3. **No true preview** — text summary ≠ feed card.
4. **No drafts / resume** — refresh loses work; schema capability unused.
5. **Client validation ≠ Zod** — users only learn server rules after publish attempt.
6. **Duplicated media UX** — inconsistent uploading/error/reorder across wizards.
7. **No drag-and-drop** despite dashed “dropzone” visual language.
8. **Property wizard loads categories but never binds a category field**.
9. **Hooks unused** — `useCreate*` exists but wizards reimplement fetch.
10. **Chip row on `/create` is visually weak** — small outline links, not type cards.
11. **Success is abrupt** — toast + navigate; no share/promote step.
12. **Business Update vs `/business/create`** — naming confusion (`BUSINESS` discovery type vs Business entity).
13. **Mobile:** long single-page product forms + floating nav; `pb-24` helps but Publish can still feel buried.
14. **No offline / retry UI** for failed uploads beyond per-tile error.

---

# 16. Future Extension Architecture

Recommendations for integrating capabilities **without** claiming they exist today.

| Capability | UI location | DB / API | User flow placement |
|------------|-------------|----------|---------------------|
| **Quote Engine** | Already: Request Quote on `SERVICE` discoveries; provider inbox in business dashboard | `QuoteRequest` / `Quote` (implemented separately) | After publish of SERVICE — optional “Enable quotes” toggle on create step 3 (**not built**) |
| **AI Assistance** | Inline suggestions on title/description (business AI tools exist elsewhere) | Existing AI job queue | Step 3 “Improve with AI” (**partial platform, not in create wizards**) |
| **Pricing Suggestions** | Beside price field on product/service/property | Analytics / category averages | Details step |
| **Scheduling** | Publish step toggle “Publish later” | `scheduledAt` + `status: SCHEDULED` already on schema | Step 4 / publish footers |
| **Payments** | Post-accept quote or product checkout | New payment tables | After Quote accept / product detail — **not in create** |
| **Promotions** | After success or business campaigns UI | `Campaign` model exists | Post-publish success screen CTA |
| **Completed Projects** | New type card + `/create/project` or SERVICE portfolio section | New `DiscoveryType` or related model | Parallel to SERVICE create |

---

# 17. Complete File Map

There is **no** `src/features/create/`. Relevant tree:

```
src/
├── app/
│   ├── (app)/
│   │   ├── create/
│   │   │   ├── page.tsx                 # Hub + CreateDiscoveryWizard (SSR options)
│   │   │   ├── product/page.tsx
│   │   │   ├── event/page.tsx
│   │   │   ├── job/page.tsx
│   │   │   └── property/page.tsx
│   │   └── business/create/page.tsx
│   └── api/v1/
│       ├── discoveries/route.ts
│       ├── discoveries/[id]/route.ts
│       ├── products/route.ts
│       ├── events/route.ts
│       ├── jobs/route.ts
│       ├── properties/route.ts
│       ├── businesses/route.ts
│       ├── media/upload/route.ts
│       ├── meta/create-options/route.ts
│       └── me/route.ts
├── components/
│   ├── layout/mobile-navigation.tsx
│   ├── layout/desktop-navigation.tsx
│   ├── ui/{button,input,label,badge,card,sonner}.tsx
│   └── common/{error-state,...}.tsx
├── config/
│   ├── navigation.ts
│   └── design-tokens.ts
└── features/
    ├── discovery/
    │   ├── components/create-discovery-wizard.tsx
    │   ├── schemas/discovery.ts
    │   └── services/discovery-service.ts
    ├── marketplace/
    │   ├── components/create-product-wizard.tsx
    │   ├── schemas/product.ts
    │   ├── services/marketplace-service.ts
    │   └── hooks/use-create-product.ts
    ├── events/
    │   ├── components/create-event-wizard.tsx
    │   ├── schemas/event.ts
    │   ├── services/event-service.ts
    │   └── hooks/use-create-event.ts
    ├── jobs/
    │   ├── components/create-job-wizard.tsx
    │   ├── schemas/job.ts
    │   ├── services/job-service.ts
    │   └── hooks/use-create-job.ts
    ├── properties/
    │   ├── components/create-property-wizard.tsx
    │   ├── schemas/property.ts
    │   ├── services/property-service.ts
    │   └── hooks/use-create-property.ts
    ├── business/
    │   ├── components/create-business-wizard.tsx
    │   ├── schemas/business.ts
    │   └── services/business-service.ts
    └── media/
        ├── schemas/media.ts
        └── services/{media-service,image-processing}.ts
```

Supporting: `prisma/schema.prisma` (`Discovery`, `Media`, `Business`, …), `prisma/sql/rls_policies.sql`, `src/app/globals.css` (Pulse tokens).

---

# 18. Developer Modification Guide

## Adding a new creation type

1. **Decide storage model**  
   Prefer a new `DiscoveryType` enum value + columns on `Discovery` (existing pattern). Avoid a parallel table unless relations demand it.

2. **Prisma**  
   - Add enum value / fields in `schema.prisma`  
   - Migrate / `db push`  
   - Update RLS only if new tables

3. **Zod**  
   - Extend `discoveryCreateTypeSchema` + `DiscoveryCreateSchema.superRefine`  
   - Optionally add `src/features/<domain>/schemas/<type>.ts` with `*ToDiscoveryInput`

4. **Service**  
   - Thin wrapper calling `createDiscovery`, or teach discovery service new fields

5. **API**  
   - `POST /api/v1/<domain>` route mirroring products/events

6. **UI — choose one**  
   - **A.** Add to `TYPE_OPTIONS` in `create-discovery-wizard.tsx` **and** ensure step 3 collects all required server fields  
   - **B.** Dedicated wizard + `/create/<type>/page.tsx` + chip on `/create` (preferred for high-value types)

7. **Detail route**  
   - Typed page under `src/app/(app)/<type>/[id]` + `discoveryDetailHref` mapping

8. **Analytics**  
   - Track `discovery_created` with `discovery_type`

9. **Do not** claim Completed Projects / drafts / AI create assistants exist until wired.

## Checklist for improving existing create UX

| Goal | Touch |
|------|-------|
| Unify media upload | Extract shared component; replace inline blocks in all wizards |
| Real preview | Render `DiscoveryCard` from draft state on final step |
| Drafts | Persist `status: DRAFT`; list on profile |
| Fix EVENT-from-general-wizard | Hide EVENT from general picker **or** add event fields to step 3 |
| Use hooks | Point wizards at `useCreate*` |

---

## Quick reference — Implemented vs Partial vs Planned

| Area | Implemented | Partial | Planned |
|------|-------------|---------|---------|
| Auth-gated `/create` | ✓ | | |
| Discovery 4-step wizard | ✓ (non-SERVICE) | | |
| **SERVICE 6–7 step wizard** (+ quote form builder when Request Quote) | ✓ | | |
| **Service pricing modes** (`FIXED_PRICE` / `STARTING_FROM` / `REQUEST_QUOTE`) | ✓ | | |
| **Quote-ready flag** (`quoteEnabled` + Request Quote CTA) | ✓ | | |
| **Live DiscoveryCard preview** (SERVICE) | ✓ | | |
| Dedicated product/event/job/property | ✓ | | |
| Business create wizard | ✓ | | |
| Media → Cloudinary | ✓ | | |
| Zod server validation (incl. SERVICE pricing rules) | ✓ | Client Zod | |
| Feed-card preview (non-SERVICE) | | Text summary only | Full card for all types |
| Drafts / schedule UI | | Schema fields | Full UX |
| Shared MediaUploader | | Inline copies | Shared component |
| Completed Projects | | | ✓ (explicitly out of scope) |
| Full Quote Engine negotiation | ✓ (separate feature) | | Provider polish TBD |
| Create-time AI / Payments | | Platform elsewhere | In-wizard |

---

## Milestone addendum — Service Discovery Upgrade (Jul 2026)

### Implemented

- `PricingType` enum + `Discovery.pricingType`, `quoteEnabled`, `startingPrice`
- SERVICE create flow: Type → Work examples → Service details → Pricing → **Quote form builder** (Request Quote) → Live card preview → Publish
- Sticky mobile publish/continue bar; touch targets ≥44px
- Service detail/card pricing labels + Request Quote when quote-ready + business linked
- Per-service `QuoteQuestion` rows via create form builder (`discoveryId`)
- Analytics: `service_created`, `service_pricing_selected`, `quote_enabled_service_created`, `service_quote_clicked`
- Quote Engine connection points via existing `RequestQuoteButton` → `/quote/request/[discoveryId]`

### Pending

- Richer quote negotiation UX beyond current inbox/builder
- Optional “also accept quotes” on fixed/starting prices
- Shared media uploader component
- Dedicated `/service/[id]` typed route (services still use `/discoveries/[id]`)

*End of document.*
