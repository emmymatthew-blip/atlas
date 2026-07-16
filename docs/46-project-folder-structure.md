# Atlas Platform

# 46-project-folder-structure.md

> **Project Codename:** Atlas
> **Version:** 1.0.0
> **Status:** Development Specification
> **Category:** Code Architecture

---

# 1. Purpose

This document defines the official Atlas repository structure.

It ensures:

* Clear ownership
* Scalable organization
* Easier development
* Better AI-assisted coding

---

# 2. Architecture Principle

Atlas follows:

> Feature-driven architecture.

Code should be organized by what the system does.

---

Avoid:

```text id="x7m2pq"

components/

  Button.tsx

  Feed.tsx

  Business.tsx

  Product.tsx

```

as the main organization.

---

Prefer:

```text id="m8q4vx"

features/

  feed/

  business/

  marketplace/

```

---

# 3. Root Project Structure

Recommended:

```text id="p6m3qa"

atlas/

├── .cursor/

├── docs/

├── prisma/

├── public/

├── src/

├── tests/

├── package.json

├── tsconfig.json

├── next.config.ts

├── tailwind.config.ts

└── README.md

```

---

# 4. Source Structure

Inside:

```text id="v9q2mx"
src/
```

---

Structure:

```text id="h5m8qw"

src/

├── app/

├── components/

├── features/

├── hooks/

├── lib/

├── services/

├── styles/

├── types/

├── utils/

└── config/

```

---

# 5. App Directory

Purpose:

Next.js routing.

Structure:

```text id="k7m4px"

app/

├── (auth)/

├── (dashboard)/

├── api/

├── layout.tsx

└── page.tsx

```

---

# 6. Route Organization

Example:

```text id="m4x8qp"

app/

(customer)/

   discover/

   search/

   profile/


(business)/

   dashboard/

   listings/

```

---

# 7. Feature Directory

Main Atlas logic lives here.

Structure:

```text id="z6q3mv"

features/

├── auth/

├── users/

├── feed/

├── discovery/

├── business/

├── marketplace/

├── events/

├── jobs/

├── properties/

├── search/

├── notifications/

└── analytics/

```

---

# 8. Feature Structure

Each feature follows:

```text id="q8m5vx"

feature/

├── components/

├── hooks/

├── services/

├── actions/

├── schemas/

├── types/

├── utils/

└── index.ts

```

---

# 9. Example: Feed Feature

```text id="w5m8qx"

features/feed/

├── components/

│   ├── Feed.tsx

│   └── FeedCard.tsx


├── hooks/

│   └── useFeed.ts


├── services/

│   └── feed-service.ts


├── types/

│   └── feed.types.ts

```

---

# 10. Component Organization

Shared components:

```text id="k3m7px"

components/

├── ui/

├── layout/

├── forms/

└── common/

```

---

Examples:

UI:

* Button
* Modal
* Card

Layout:

* Header
* Navigation

---

# 11. UI Components

Reusable design system components:

```text id="p9m2vx"

components/ui/

Button

Input

Card

Badge

Avatar

Dialog

```

---

# 12. Service Layer

Purpose:

Business logic.

Example:

```text id="v8m3qx"

services/

├── recommendation-service.ts

├── notification-service.ts

└── media-service.ts

```

---

# 13. Database Layer

Prisma lives:

```text id="n6q4mw"

prisma/

├── schema.prisma

├── migrations/

└── seed.ts

```

---

# 14. API Structure

API routes:

```text id="x5m8pq"

app/api/

├── auth/

├── users/

├── discoveries/

├── businesses/

├── products/

└── search/

```

---

# 15. Type Organization

Shared types:

```text id="q4m7vx"

types/

├── user.ts

├── discovery.ts

├── business.ts

└── location.ts

```

---

Feature-specific types remain inside features.

---

# 16. Hooks Organization

Shared hooks:

```text id="m8p2qw"

hooks/

├── useLocation.ts

├── useDebounce.ts

└── useMediaQuery.ts

```

---

# 17. Utility Functions

General helpers:

```text id="k9m3qx"

utils/

├── format-date.ts

├── format-price.ts

└── validators.ts

```

---

# 18. Configuration

Global configuration:

```text id="z7m4px"

config/

├── site.ts

├── constants.ts

└── permissions.ts

```

---

# 19. Testing Structure

Tests mirror features.

Example:

```text id="r5m8qv"

tests/

├── auth/

├── feed/

├── business/

└── search/

```

---

# 20. Naming Conventions

Files:

Use:

```text id="t8m3qa"

kebab-case

```

Example:

```text
discovery-card.tsx
```

---

Components:

Use:

```text id="y7m2qx"

PascalCase

```

Example:

```text
DiscoveryCard
```

---

Functions:

Use:

```text id="u4m8kp"

camelCase

```

Example:

```text
getDiscoveries()
```

---

# 21. Import Rules

Prefer:

Absolute imports.

Example:

```ts
import { Button } from "@/components/ui/button"
```

---

Avoid:

Deep relative imports.

Example:

```ts
../../../components/Button
```

---

# 22. Dependency Rules

Features should not create circular dependencies.

---

Example:

Bad:

```text id="w9m4qx"

Feed

↓

Business

↓

Feed

```

---

Good:

Shared logic moves upward.

---

# 23. Server vs Client Rules

Default:

Use server components.

Use client components only when needed.

---

Client examples:

* Interactions
* Animations
* Browser APIs

---

# 24. Environment Configuration

Keep:

```text id="a6m9qx"

.env

.env.local

.env.production

```

---

Never commit secrets.

---

# 25. Cursor Development Rule

Before creating a file:

Cursor must ask:

1. Which feature owns this?
2. Is this reusable?
3. Does this belong in shared code?

---

# 26. Architecture Rule

If Atlas grows, the folder structure should still make sense with:

* 100 developers
* 1000 features
* Multiple applications

---

# 27. Final Principle

A clean structure today prevents expensive rewrites tomorrow.

---

# Document Status

This folder architecture defines how Atlas code should be organized throughout development.
