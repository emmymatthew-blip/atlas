# Atlas Design System Audit

> Phase 4 · Visual & UI consistency · July 19, 2026  
> Tokens: `src/config/design-tokens.ts` · CSS: `src/app/globals.css`  
> Brand: **Atlas Pulse** — dark-first · rose primary · orange energy · gold premium · magenta creator

---

## Intended system

| Axis | Spec |
| --- | --- |
| Background | Near-black `#050505` / surfaces `#111`–`#18181B` |
| Accents | Rose `#FF375F`, Orange `#FF8A3D`, Gold `#F5C76A`, Magenta `#D946EF` |
| Philosophy | Media hero; UI mostly black/white/gray; accents ~10% |
| Avoid | Cyan, SaaS blue, dashboard purple, cream+terracotta broadsheet |

---

## Buttons

| Observation | Severity |
| --- | --- |
| Shared `components/ui/button` is the canonical control | good |
| Wide adoption via `@/components/ui/button` (~60+ files) | good |
| Some feature CTAs may still use raw styled `<button>` / link classes | medium — audit create wizards & sticky bars |
| WhatsApp CTA is domain-specific (`whatsapp-cta`) | ok if branded consistently |

**Recommendation:** Ban new one-off button styles; extend variants on the primitive.

---

## Cards

| Observation | Severity |
| --- | --- |
| `ui/card` exists; discovery uses custom card frames | mixed |
| Business dashboards use denser card layouts | medium — expected for ops, diverges from Pulse feed aesthetic |
| Create `SectionCard` is a wizard pattern | ok |

**Recommendation:** Keep feed/detail free of dashboard card grids; reserve cards for interactive containers.

---

## Typography & spacing

| Observation | Severity |
| --- | --- |
| Design tokens mirror CSS variables | good |
| Large detail pages repeat heading/spacing patterns manually | medium |
| No single typography component layer (e.g. `Heading`) | low–medium |

**Recommendation:** Extract 2–3 text rhythm utilities used by detail pages.

---

## Forms

| Observation | Severity |
| --- | --- |
| `input` + `label` primitives | good |
| Wizards are very large and partially duplicated across verticals | high (maintainability) |
| Create kit centralizes location/category/media | good |

---

## Icons

| Observation | Severity |
| --- | --- |
| `lucide-react` standard | good |
| `share/brand-icons` for social | ok |
| Inconsistent icon sizes across sticky bars vs feed | low |

---

## Colors

| Observation | Severity |
| --- | --- |
| Tokens document Pulse palette clearly | good |
| Risk of ad-hoc hex in large components | medium — grep for hardcoded hex outside tokens on refactors |
| Theme provider + toggle present | good |

---

## Dialogs & sheets

| Observation | Severity |
| --- | --- |
| `dialog`, `sheet`, `ConfirmDialog`, `ShareSheet` | good |
| Prefer these over browser `confirm()` / custom overlays | rule |

---

## Responsive behavior

| Observation | Severity |
| --- | --- |
| Mobile + desktop navigation components | good |
| Feed / detail sticky contact patterns for mobile | good |
| Some dashboards may be desktop-heavy | medium |
| PWA register present | good |

---

## Inconsistency list (actionable)

1. **Multiple location pickers** (`atlas-location-picker`, `create/location-picker`, `location/location-picker`, `properties/.../location-picker`).
2. **Legacy discovery detail** alongside premium detail.
3. **Wizard duplication** across product/service/event/job/property (shared kit partial).
4. **Missing route `loading.tsx` / `error.tsx`** — inconsistent loading UX vs in-component skeletons.
5. **Dashboard density vs Pulse feed** — two visual dialects; document which surfaces are “ops” vs “discovery”.
6. **Empty shared hooks barrel** — no shared interaction hooks yet.

---

## Score (design consistency)

| Dimension | Score /10 | Note |
| --- | --- | --- |
| Token clarity | 9 | Strong Pulse definition |
| Primitive coverage | 7 | Core set solid; missing some form composites |
| Cross-feature consistency | 6 | Create kit helps; wizards/details drift |
| Responsive polish | 7 | Mobile nav + sticky CTAs |
| Accessibility | 5 | Needs dedicated audit (Phase 5+) |

**Overall design consistency: ~6.5 / 10**
