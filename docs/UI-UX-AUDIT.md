# Atlas UI/UX Audit

> **Status:** Complete (pre–Atlas Meridian redesign)  
> **Date:** 2026-07-17  
> **Scope:** All primary app surfaces — Home, Discover feed, Search, detail pages, profiles, create flows, dashboards

---

## 1. Executive summary

Atlas is functionally strong: App Router shell, themed shadcn/Base UI kit, next-themes, ImageCarousel, and a snap feed with solid empty/loading states. Visually it still reads as an MVP marketplace — inconsistent elevation, dual card systems, hardcoded feed chrome, cluttered search filters, and weak information hierarchy on profiles and dashboards.

**Goal of redesign:** Transform Atlas into a premium global discovery platform with an original **Atlas Meridian** design language (calm surfaces, meridian teal primary, champagne gold accent used sparingly).

---

## 2. Strengths to preserve

| Strength | Location |
|----------|----------|
| Tailwind v4 + CSS variables + next-themes | `src/app/globals.css`, theme provider |
| Outfit + Plus Jakarta Sans pairing | `src/app/layout.tsx` |
| shadcn Base UI primitives | `src/components/ui/*` |
| ImageCarousel with swipe + video | `src/components/media/ImageCarousel.tsx` |
| Feed skeleton / empty / error + retry | `src/features/feed/components/*` |
| Safe-area / touch-target stubs | `globals.css` (underused) |
| Mobile-first app shell | `src/components/layout/*` |

---

## 3. Screen-by-screen findings

### 3.1 Home

- `/` immediately redirects to `/discover` — no branded first surface.
- Users never see a hero or brand moment; discovery content competes with chrome from first paint.

### 3.2 Discover feed

- Fragile height: `h-[calc(100dvh-8.5rem)]` / `6.5rem` vs real navbar + tab bar + safe areas.
- Hardcoded chrome: black/zinc/emerald overlays ignore light theme tokens.
- Dual snap (`FeedContainer` + card) can fight scroll feel.
- Offline / error badges share the same absolute top slot.
- Empty CTA uses ad-hoc Link styling instead of `Button`.

### 3.3 Search

- Up to five horizontal filter pill rows consume vertical space on mobile.
- Dev placeholder chip: “Price filters via API” visible to users.
- `SearchResultCard` wraps full `DiscoveryCard` then adds redundant “Open discovery” link.
- Business rows use raw `<a>` (full reload) instead of Next `Link`.
- Loading is spinner-only; results disappear while searching.

### 3.4 DiscoveryCard (heart of product)

- Two visual systems: feed always `bg-black` / white; default uses theme tokens.
- WhatsApp is emerald in feed, primary elsewhere.
- Business logo never shown — creator avatar only; businesses fall back to letter.
- Raw enums (`PRODUCT`, `EVENT`) in UI.
- Per-card save `GET` → N+1 on lists (jank / battery).
- Unformatted prices; cluttered badge + meta stacking on default variant.
- Verified icon color diverges (`sky-300` vs `primary`).

### 3.5 Property / product / event / job detail

- Near-copy layouts with inconsistent aspect ratios and empty-media treatment.
- WhatsApp CTA styling inconsistent (primary vs outline vs emerald).
- No sticky action bar; primary contact competes with scroll.
- Price via `String(price)`; dates via noisy `toLocaleString()`.
- Trust chips at `text-[10px]` — easy to miss.
- Generic discovery detail duplicates save/share vs card actions.

### 3.6 Business & creator profiles

- Public business profile exposes ops metrics (“Profile X% complete”).
- Dense CTA rows wrap poorly on small screens.
- Creator header is text-heavy with dashboard-like stat tiles; weak visual identity vs business cover.
- Empty states inconsistent (dashed box vs plain text).

### 3.7 Create flows

- Discovery/business are stepped wizards; product/event/job/property are long single pages.
- Create hub duplicates type chips and type picker.
- Native `<select>` / `<textarea>` without shared primitives.
- Misleading reorder icons; hardcoded black overlays on media thumbs.

### 3.8 Dashboards & profile hub

- Metric-tile grids with little hierarchy (admin, creator, business).
- Profile page is a utilitarian link dump.
- Admin tab strip can overflow; native `confirm()` for deletes.

---

## 4. Cross-cutting system issues

| Issue | Detail |
|-------|--------|
| Dual token sources | `design-tokens.ts` unused; CSS vars are truth but can drift |
| No typed type scale | Ad-hoc `text-sm` / `text-[11px]` / `font-display` |
| Inconsistent elevation | `shadow-soft` vs `shadow-[var(--shadow-soft)]` vs `ring-1` vs none |
| Hardcoded colors | Feed zinc/black/emerald/sky bypass tokens |
| Touch targets | `.touch-target` exists; nav/actions often undersized |
| Accessibility | Fragile pointer-events overlays; muted contrast risk; incomplete labels |
| Component inventory | Missing Select, Textarea, Tabs, Tooltip — wizards reinvent |

---

## 5. Priority recommendations (implemented in Meridian pass)

1. Unify design tokens (CSS + TS) — Meridian palette, type, space, motion  
2. Redesign navigation + chrome height CSS variables  
3. Redesign DiscoveryCard (default + feed)  
4. Tokenize feed overlays / height / motion  
5. Premium property/product detail + sticky CTAs  
6. Align buttons, badges, inputs, sheets, empty/loading  

**Deferred (documented remaining work):**

- Create-flow unification (all stepped)  
- Dashboard information architecture  
- Marketing / branded home landing  
- Batch save-state API to eliminate N+1  
- Search filter IA collapse  

---

## 6. Success criteria for redesign

- Visual consistency light + dark  
- Mobile-first: ≥44px targets, no overflow, smooth feed scroll  
- Tokens used by shell, card, feed, detail, primitives  
- Discovery content hierarchy clear; chrome never louder than media  
- `npm run build` succeeds  
