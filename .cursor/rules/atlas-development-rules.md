# Atlas Platform

# Cursor Development Rules

> **File:** `.cursor/rules/atlas-development-rules.md`
> **Version:** 1.0.0
> **Purpose:** AI Coding Guidelines
> **Audience:** Cursor AI + Engineering Team

---

# 1. Purpose

This document defines the engineering rules Cursor must follow when developing Atlas.

The goal is to ensure generated code is:

* Scalable
* Maintainable
* Secure
* Consistent
* Production-ready

Cursor must treat Atlas as a serious production platform, not a prototype.

---

# 2. Core Development Principle

Before writing code:

Understand:

1. The product requirement
2. The existing architecture
3. The data model
4. The user flow
5. The design system

Do not create isolated features.

---

# 3. Architecture Rule

Atlas uses a modular architecture.

Features must be organized by domain.

Preferred:

```text
src/

features/

├── feed

├── discoveries

├── businesses

├── marketplace

├── jobs

├── events

├── properties

├── search

├── notifications

└── profile
```

---

Avoid:

```text
components/

all-components-here

utils/

random-functions
```

---

# 4. Feature Ownership Rule

Every feature owns its:

* Components
* Hooks
* Types
* API functions
* Validation
* Tests

Example:

```text
features/feed/

├── components

├── hooks

├── services

├── types

├── utils
```

---

# 5. TypeScript Rules

Atlas uses TypeScript strictly.

Rules:

* Never use `any` unless absolutely necessary.
* Create proper interfaces/types.
* Reuse shared types.
* Keep types close to the feature that owns them.

---

Bad:

```ts
const data:any = response
```

---

Good:

```ts
const discovery: DiscoveryCard = response
```

---

# 6. Component Rules

Components must be:

* Small
* Reusable
* Predictable

---

Avoid:

Large components containing:

* API calls
* Business logic
* Complex state

---

Preferred:

```text
Component

↓

Hook

↓

Service

↓

API
```

---

# 7. Discovery Card Rule

DiscoveryCard is the core UI component.

All content types must support:

```text
DiscoveryCard

├── Media

├── Context

├── Title

├── Metadata

├── Actions

└── Trust Signals
```

---

Do not create separate feed systems for:

* Jobs
* Products
* Events
* Properties

They use the same discovery architecture.

---

# 8. Database Rules

Database design must follow:

```text
Discovery Card First
```

---

Do not create:

```text
RestaurantTable

JobTable

EventTable
```

as completely independent systems.

---

Preferred:

```text
DiscoveryCard

+

Specialized Extension Tables
```

---

Example:

```text
DiscoveryCard

        |

        ↓

JobDetails
```

---

# 9. API Rules

Frontend must never directly access the database.

Flow:

```text
Frontend

↓

API

↓

Service Layer

↓

Database
```

---

API logic belongs in backend services.

---

# 10. Validation Rules

All external data must be validated.

Validate:

* Forms
* API requests
* Uploads
* User input

---

Use schema validation.

Example:

* Zod
* Joi
* Yup

---

# 11. State Management Rules

Use the correct state type.

---

Server state:

Use:

* React Query
* Server Components
* API caching

---

Local UI state:

Use:

* React state
* Context
* Lightweight stores

---

Avoid storing server data unnecessarily.

---

# 12. Styling Rules

Follow the Atlas Design System.

Rules:

* Use reusable components
* Avoid random CSS values
* Maintain spacing consistency
* Support dark/light themes

---

Avoid:

```css
margin:17px;
```

without design reason.

---

# 13. Responsive Rules

Mobile first.

Every feature must work on:

1. Mobile
2. Tablet
3. Desktop

---

Do not design desktop first.

---

# 14. Performance Rules

Performance is a feature.

Always consider:

* Loading speed
* Image optimization
* Bundle size
* Database queries

---

Required:

* Lazy loading
* Pagination
* Optimized media
* Cached requests

---

# 15. Feed Development Rules

Feed must support:

* Cursor pagination
* Infinite scrolling
* Prefetching
* Loading states
* Error recovery

---

Never load:

All content at once.

---

# 16. Media Rules

Media handling must include:

* Compression
* Optimization
* Thumbnails
* Responsive sizes

---

Never store large unprocessed files directly for delivery.

---

# 17. Security Rules

Never trust client input.

Always validate:

* Permissions
* Ownership
* Authentication

---

Example:

Do not allow:

```text
User A edits User B's business
```

---

# 18. Error Handling Rules

Every feature requires:

* Loading state
* Empty state
* Error state
* Success state

---

Never leave users with:

Blank screens.

---

# 19. Testing Rules

Every important feature requires tests.

Minimum:

* Business logic tests
* API tests
* Critical user flow tests

---

Critical Atlas flows:

* Registration
* Feed
* Search
* Create content
* Contact actions

---

# 20. Naming Rules

Use clear names.

Good:

```text
DiscoveryCard

BusinessProfile

FeedRankingService
```

---

Bad:

```text
Card2

Helper

DataManager
```

---

# 21. Git Rules

Commit messages:

Good:

```text
feat: add discovery card creation flow

fix: resolve feed pagination issue

refactor: improve search service
```

---

# 22. Before Adding Dependencies

Ask:

* Is this necessary?
* Can existing tools solve it?
* Does it increase complexity?

---

Avoid unnecessary libraries.

---

# 23. AI Coding Behavior

Cursor must:

Before implementation:

1. Read relevant documentation.
2. Understand existing code.
3. Propose approach.
4. Implement incrementally.
5. Review changes.

---

Do not:

* Rewrite working systems unnecessarily.
* Create duplicate components.
* Ignore existing architecture.

---

# 24. Code Review Checklist

Before completing a task:

Check:

## Architecture

Does this fit Atlas?

---

## Performance

Will this scale?

---

## Security

Are permissions correct?

---

## UX

Does this match the design system?

---

## Maintainability

Can another developer understand it?

---

# 25. Golden Rule

When uncertain:

Choose the solution that:

* keeps architecture clean,
* improves user experience,
* scales better,
* creates less technical debt.

---

# Final Instruction To Cursor

Atlas is not a collection of pages.

Atlas is a global discovery platform.

Every line of code should contribute toward:

> Helping people discover valuable opportunities around the world.
