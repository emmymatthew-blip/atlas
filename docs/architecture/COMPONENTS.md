# Atlas Component Registry

> Phase 4 · Shared + feature UI inventory · July 19, 2026  
> Design system tokens: `src/config/design-tokens.ts` · CSS: `src/app/globals.css`

---

## Layers

```
src/components/ui/*          → primitives (shadcn / Base UI style)
src/components/layout/*      → app chrome
src/components/common/*      → empty/loading/error/confirm
src/features/*/components/*  → domain UI (preferred for features)
src/features/create/*        → shared create kit
```

---

## UI primitives (`src/components/ui`)

| Component | Role |
| --- | --- |
| `button` | Primary actions / variants |
| `card` | Surface container (use sparingly per design rules) |
| `dialog` | Modal dialogs |
| `sheet` | Drawer / sheet |
| `input` + `label` | Form fields |
| `badge` | Status chips |
| `avatar` | User/business avatars |
| `dropdown-menu` | Menus |
| `separator` | Dividers |
| `skeleton` | Loading placeholders |
| `sonner` | Toasts |

---

## Layout & chrome

| Component | Path | Role |
| --- | --- | --- |
| `AppShell` | `layout/app-shell.tsx` | Authenticated frame |
| `Navbar` / desktop / mobile nav | `layout/*` | Navigation |
| `PageContainer` / `CenterColumn` | `layout/*` | Width constraints |
| `ThemeToggle` | `layout/theme-toggle.tsx` | Theme |
| `ThemeProvider` | `providers/theme-provider.tsx` | Theme context |
| `PwaRegister` | `pwa/pwa-register.tsx` | Service worker |

---

## Shared common

| Component | Role |
| --- | --- |
| `EmptyState` / `LoadingState` / `ErrorState` | Async UX |
| `ConfirmDialog` | Destructive confirms |
| `MediaPlaceholder` | Media fallback |
| `ImageCarousel` | Media gallery |
| `ShareSheet` + brand icons | Sharing |
| `WhatsappCta` | Contact CTA |
| `LegalDocument` | Legal pages |
| `AtlasMotion` | Motion helpers |

---

## Create kit (`src/features/create`)

| Component | Role | Notes |
| --- | --- | --- |
| `AtlasLocationPicker` | Canonical location UX | Prefer this |
| `CategoryPicker` | Universal categories | Prefer this |
| `ListingPhotoUploader` | Media upload | |
| `ContactFields` | Contact block | |
| `SectionCard` | Wizard sections | |
| `location-picker` / `place-picker` | Legacy / alternate | Consolidate risk |

---

## Feature components (high level)

| Feature | Notable components |
| --- | --- |
| discovery | wizards, `DiscoveryCard`, `DiscoveryCardFrame`, detail + service-detail suite, legacy detail |
| feed | `Feed`, `FeedContainer`, `FeedItem`, skeletons |
| search | `SearchExperience` |
| marketplace / events / jobs / properties | create wizards + detail pages |
| quotes | quote request wizard + inbox UI |
| business | dashboards, growth, profile, create wizard |
| creator | dashboard, profile, become-creator |
| interactions | save/follow/collections/activity |
| auth | login/register forms, provider |
| profile | hub surfaces |
| admin | dashboard, report button |
| ai | assistant panel, business AI tools |
| analytics | analytics provider |

~**116** feature component modules observed under `src/features/*/components`.

---

## Forms & dialogs patterns

- Wizards: multi-step create flows (large files — see TECH-DEBT).
- Dialogs: prefer `components/ui/dialog` + `ConfirmDialog`.
- Sheets: share / mobile actions via `sheet` / `ShareSheet`.

---

## Cards

- Discovery cards are domain-specific (`DiscoveryCard` / frame), not generic marketplace cards.
- Prefer media-hero detail layouts over dense dashboards (Atlas Pulse).

---

## Reusable patterns to prefer

1. Create kit for any new listing type.
2. `DiscoveryCardFrame` for feed/search cards.
3. UI primitives before custom one-offs.
4. Soft empty/loading/error states from `common/`.

## Patterns to avoid

1. New location pickers (use `AtlasLocationPicker`).
2. Hardcoded category lists in UI.
3. Parallel “legacy” detail components without deprecation plan (`discovery-detail-legacy`).

See also [DESIGN-AUDIT.md](../design/DESIGN-AUDIT.md).
