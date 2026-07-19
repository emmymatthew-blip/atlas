# Atlas Design System — Pulse v3

> Canonical UI guidelines for Atlas.  
> Implementation: `src/app/globals.css` · `src/config/design-tokens.ts`

**Identity:** Premium global discovery network — not a marketplace dashboard.

**Tagline:** Discover the world around you instantly.

---

## 1. Visual philosophy

Atlas should feel:

- Dark-first and media-focused  
- Premium, human, social, modern  
- Emotionally energetic without looking like SaaS  

Inspired by the *quality* of TikTok immersion, Instagram lifestyle discovery, and Apple restraint — **never a copy**.

### Core principle

```text
Media (the hero)
    ↓
Identity + title
    ↓
Connect / Save / Share  (sparse accents)
    ↓
Quiet neutral chrome
```

**Feed rule:** ~90% black / white / gray · ~10% Rose / Orange / Gold.

Content provides the color. UI stays elegant and mostly neutral.

---

## 2. Do not use

- Electric cyan  
- SaaS-style blue  
- AI dashboard purple  
- Generic marketplace orange/green CTA kits as brand identity  

---

## 3. Color tokens

### Dark theme (default)

| Token | Hex | Name | Role |
|-------|-----|------|------|
| `--background` | `#050505` | — | Stage |
| `--surface` / card | `#111111` | — | Cards |
| `--popover` / elevated | `#18181B` | — | Sheets, elevated |
| `--floating` | `#242428` | — | Floating chrome |
| `--foreground` | `#FFFFFF` | — | Primary text |
| Secondary text | `#E4E4E7` | — | Strong secondary |
| `--muted-foreground` | `#A1A1AA` | — | Muted |
| Disabled | `#71717A` | — | Disabled |
| `--primary` | `#FF375F` | **Atlas Rose** | CTA, nav, save, brand |
| `--energy` | `#FF8A3D` | **Atlas Orange** | Trending, deals |
| `--premium` | `#F5C76A` | **Champagne Gold** | Verified, featured |
| `--creator` | `#D946EF` | **Soft Magenta** | Creator, AI |
| `--atlas-glow` | Rose → Orange → Gold | Signature | Logo / premium moments only |

### Light theme

| Token | Hex |
|-------|-----|
| Background | `#FAFAFA` |
| Surface | `#FFFFFF` |
| Text | `#09090B` |
| Muted | `#52525B` |
| Primary | `#E11D48` |
| Energy | `#F97316` |
| Premium | `#D4A24C` |
| Creator | `#D946EF` |

### Signature gradient

`#FF375F → #FF8A3D → #F5C76A`

Only: logo moments, premium badges, featured content, rare brand animation. **Not** everywhere.

---

## 4. Accent usage

| Accent | Use |
|--------|-----|
| **Rose** | Primary CTA, active nav, save/favorite, important actions |
| **Orange** | Trending, deals, promotions, discovery highlights |
| **Gold** | Verified businesses, premium badges, featured |
| **Magenta** | Creator identity, AI features, special highlights |

---

## 5. Typography

Fonts: **Outfit** (display) · **Plus Jakarta Sans** (UI)

| Class | Use |
|-------|-----|
| `.text-display` | Rare heroes |
| `.text-page` | Screen / detail titles |
| `.text-section` | Card titles, strong business names |
| `.text-body` | Descriptions |
| `.text-caption` | Meta |
| `.text-label` | Compact uppercase labels |

Feeling: “Premium global discovery app” — not “local classifieds.”

---

## 6. Components

### Buttons

- **Primary:** Atlas Rose  
- **Secondary:** elevated/floating surface + light text  
- Avoid bright blue buttons  

### Badges

| Variant | Meaning |
|---------|---------|
| `default` | Rose / primary |
| `accent` | Premium gold (verified) |
| `energy` | Orange (deals / trending) |
| `creator` | Magenta (creator / AI) |

### Navigation

- Active state: Rose  
- Create affordance: Rose with soft glow  
- Desktop: left sidebar · Mobile: floating glass bar  

### DiscoveryCard

- Media first  
- Verified mark: **Gold**  
- Save: **Rose**  
- Connect CTA: **Rose**  
- Minimal chrome over media  

### Feed

- Immersive, dark stage  
- Accents only on actions  
- Never compete with media  

---

## 7. Motion

| Token | Duration |
|-------|----------|
| `--motion-fast` | 120ms |
| `--motion-base` | 200ms |
| `--motion-slow` | 320ms |

Easing: `cubic-bezier(0.22, 1, 0.36, 1)`.

Subtle press, nav active pill, save burst, CTA spring. Respect `prefers-reduced-motion`.

---

## 8. Accessibility

- Touch targets ≥ 44px (`--touch-min`)  
- Focus rings use Rose  
- Icon-only controls need `aria-label`  
- Don’t rely on color alone for verified / saved  

---

## 9. Implementation notes

1. Change colors in `globals.css` first; mirror `design-tokens.ts`.  
2. Prefer semantic tokens: `bg-primary`, `text-premium`, `bg-energy`, `text-creator`.  
3. Default theme is **dark**.  
4. Content columns use `.atlas-optical-center` beside the desktop sidebar.  
