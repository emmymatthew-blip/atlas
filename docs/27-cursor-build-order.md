# Atlas Platform

# 27-cursor-build-order.md

> **Project Codename:** Atlas
> **Version:** MVP 1.0
> **Purpose:** Step-by-step implementation order for Cursor

---

# 1. Purpose

This document defines the exact order Atlas should be built.

Cursor must follow this sequence.

Do not skip foundational steps.

---

# 2. Engineering Approach

Atlas will be built incrementally.

Each stage must produce a working system before moving forward.

---

# 3. Phase 0 — Project Initialization

## Objective

Create the technical foundation.

---

Tasks:

* Initialize project
* Configure TypeScript
* Configure linting
* Configure formatting
* Setup environment variables
* Setup Git workflow

---

Expected result:

A clean project that runs successfully.

---

# 4. Phase 1 — Frontend Foundation

## Objective

Create the Atlas interface foundation.

---

Build:

## Design System

Components:

* Button
* Input
* Card
* Avatar
* Badge
* Modal
* Navigation

---

## Theme System

Support:

* Light mode
* Dark mode

---

## Layout System

Create:

* Mobile layout
* Desktop layout
* Navigation structure

---

Expected result:

Atlas has a consistent visual foundation.

---

# 5. Phase 2 — Backend Foundation

## Objective

Create backend architecture.

---

Build:

* API structure
* Database connection
* Error handling
* Validation system
* Authentication foundation

---

Create:

```text id="7yq1fa"
backend/

auth

users

discoveries

businesses
```

---

Expected result:

Backend can receive and process requests.

---

# 6. Phase 3 — Database Implementation

## Objective

Create Atlas data model.

---

Implement:

Core tables:

```text id="z8t6pm"
User

UserPreference

DiscoveryCard

Media

Category

Location

Business

Product

Event

Interaction
```

---

Tasks:

* Create Prisma schema
* Create migrations
* Add relationships
* Add indexes

---

Expected result:

Database supports Atlas foundation.

---

# 7. Phase 4 — Authentication

## Objective

Allow users to enter Atlas.

---

Build:

* Register
* Login
* Logout
* Session management
* Profile creation

---

User flow:

```text id="q6j3xn"
Register

↓

Create User

↓

Create Profile

↓

Enter App
```

---

Expected result:

Users can securely access Atlas.

---

# 8. Phase 5 — Onboarding

## Objective

Personalize first experience.

---

Build:

Screens:

* Welcome
* Interests
* Location

---

Store:

* Categories
* Preferred locations

---

Expected result:

New users receive relevant content.

---

# 9. Phase 6 — Discovery Card System

## Objective

Build Atlas core content model.

---

Build:

Frontend:

* DiscoveryCard component

Backend:

* Create discovery API
* Fetch discoveries

---

Support:

* Images
* Titles
* Descriptions
* Categories
* Locations

---

Expected result:

Atlas can create and display discoveries.

---

# 10. Phase 7 — Feed System

## Objective

Create the main Atlas experience.

---

Build:

* Vertical feed
* Infinite scrolling
* Cursor pagination
* Loading states
* Empty states

---

Initial ranking:

```text id="h3g9df"
Interest

+

Location

+

Freshness
```

---

Expected result:

Users can discover content continuously.

---

# 11. Phase 8 — Media System

## Objective

Support rich content.

---

Build:

* Upload system
* Image processing
* Video support
* Thumbnails

---

Requirements:

* Compression
* Optimization
* Responsive delivery

---

Expected result:

Atlas supports visual discovery.

---

# 12. Phase 9 — Search

## Objective

Allow users to find opportunities.

---

Build:

* Search bar
* Search API
* Filters
* Results page

---

Initial search:

* Title
* Description
* Category
* Location

---

Expected result:

Users can find content.

---

# 13. Phase 10 — Business Platform

## Objective

Enable supply creation.

---

Build:

Business:

* Create profile
* Edit profile
* Business page

---

Content:

* Create posts
* Publish discoveries

---

Expected result:

Businesses can join Atlas.

---

# 14. Phase 11 — Marketplace

## Objective

Enable product discovery.

---

Build:

* Product listings
* Product details
* Seller profiles
* WhatsApp contact

---

Expected result:

Users can discover products.

---

# 15. Phase 12 — Events

## Objective

Add time-based discovery.

---

Build:

* Event creation
* Event cards
* Event details
* Save events

---

Expected result:

Users discover activities.

---

# 16. Phase 13 — User Actions

## Objective

Create engagement loops.

---

Build:

* Save
* Share
* Follow
* Collections

---

Track:

Interactions.

---

Expected result:

Atlas learns user preferences.

---

# 17. Phase 14 — Notifications

## Objective

Bring users back.

---

Build:

* Push notification foundation
* Saved item alerts
* Basic recommendations

---

Expected result:

Users receive valuable updates.

---

# 18. Phase 15 — Analytics

## Objective

Understand product usage.

---

Track:

Users:

* Signups
* Sessions

Content:

* Views
* Saves

Businesses:

* Profile views
* Contacts

---

Expected result:

Product decisions are data-driven.

---

# 19. Phase 16 — Optimization

## Objective

Prepare for launch.

---

Improve:

* Performance
* Security
* Accessibility
* SEO
* Error handling

---

# 20. Cursor Working Rules

For every task Cursor receives:

First:

1. Read relevant documentation.
2. Explain implementation approach.
3. Identify affected files.
4. Implement.
5. Review for architecture issues.

---

# 21. Cursor Must Avoid

Do not:

* Create duplicate systems
* Ignore existing components
* Change architecture without reason
* Add unnecessary dependencies
* Build future features prematurely

---

# 22. Development Checkpoint

After every major phase:

Verify:

* Feature works
* Database is correct
* UI matches design system
* Tests pass

---

# 23. Final Build Principle

Build Atlas like a company with:

* millions of users,
* thousands of businesses,
* global locations.

But execute it one reliable step at a time.

---

# Document Status

This document is the official implementation order for Atlas MVP development.
