# Atlas Platform

# 04-information-architecture.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Product Architecture / UX Architecture

---

# 1. Purpose

This document defines the information architecture of Atlas.

It describes:

* Application structure
* Navigation model
* Core user experiences
* Screen hierarchy
* Content discovery flows
* User interaction patterns

The goal is to create a platform that supports many discovery categories while remaining simple for users.

---

# 2. Architecture Philosophy

Atlas is a discovery-first platform.

The user should not think:

> "Which section should I visit?"

The user should think:

> "Show me what matters."

Therefore:

The feed is the primary experience.

Categories, search, and filters support discovery.

---

# 3. Application Structure

Atlas consists of five primary areas:

```text
Atlas

├── Discover
│
├── Search
│
├── Create
│
├── Activity
│
└── Profile
```

These five areas form the primary navigation.

---

# 4. Primary Navigation

## Mobile Navigation

The primary mobile navigation contains five destinations.

```text
┌───────────────┐
│   Discover    │
├───────────────┤
│   Search      │
├───────────────┤
│   Create  +   │
├───────────────┤
│   Activity    │
├───────────────┤
│   Profile     │
└───────────────┘
```

---

# 5. Discover

## Purpose

The Discover section is the home experience.

It presents personalized opportunities.

---

## Discover Structure

```text
Discover

├── Location Selector

├── Feed Controls

│   ├── For You
│   ├── Nearby
│   ├── Following
│   ├── Trending
│   └── Latest

└── Discovery Feed
```

---

# 6. Discovery Feed

The feed contains Discovery Cards.

The feed does not separate content types.

Examples:

A user may see:

```text
Restaurant Discount

↓

Software Job

↓

Apartment Listing

↓

Music Event

↓

Used Laptop

↓

Photography Service
```

The recommendation system decides the order.

---

# 7. Location Experience

Location is a context layer.

It does not restrict users.

---

## Location Selector

Users can switch between:

```text
Current Location

Saved Places

Cities

Countries

Search Location
```

---

Example:

A user in Abuja can explore:

* Abuja
* Lagos
* London
* Toronto
* Dubai

---

# 8. Search Architecture

Search is a universal discovery engine.

Users search across the entire Atlas ecosystem.

---

## Search Targets

```text
Businesses

Products

Services

Jobs

Events

Properties

Places

Users

Categories

Discovery Cards
```

---

# 9. Search Experience

## Search Entry

Accessible globally.

Users can search naturally.

Examples:

"coffee near me"

"software jobs in London"

"apartments in Toronto"

"restaurants open now"

"Canon camera"

---

# 10. Search Results

Search supports multiple views.

## Feed View

Recommended discovery cards.

---

## List View

Structured results.

---

## Map View

Geographical discovery.

---

## Category View

Filtered results.

---

# 11. Create Experience

Creation is unified.

Users start with intent, not technical categories.

---

## Create Entry

User selects:

"What would you like to share?"

---

Options:

```text
Sell Something

Promote Business

Create Deal

Post Event

Offer Service

List Property

Post Job

Share Announcement
```

---

# 12. Adaptive Creation Flow

Atlas uses an adaptive form system.

Example:

A restaurant promotion requires:

```text
Business Name

Offer

Images

Location

Expiry

Contact Method
```

A job requires:

```text
Company

Role

Requirements

Salary

Application Method

Deadline
```

The system only displays relevant fields.

---

# 13. Activity Section

Activity combines user history and important updates.

---

Structure:

```text
Activity

├── Notifications

├── Saved

├── Collections

├── Following

├── Recently Viewed

└── Interactions
```

---

# 14. Profile Section

The profile represents the user's identity within Atlas.

---

Structure:

```text
Profile

├── Personal Information

├── Created Content

├── Saved Content

├── Businesses Managed

├── Reviews

├── Verification

├── Settings

└── Analytics
```

---

# 15. Business Experience

Businesses have an enhanced profile.

---

Business Profile:

```text
Business Header

↓

About

↓

Products / Services

↓

Discovery Posts

↓

Reviews

↓

Contact Actions

↓

Location
```

---

# 16. Business Dashboard

Businesses manage Atlas presence.

---

Dashboard:

```text
Overview

Content

Analytics

Customers

Promotions

Reviews

Settings
```

---

# 17. Discovery Card Experience

Every card follows a consistent interaction model.

---

Card Structure:

```text
Media

↓

Title

↓

Context

↓

Description

↓

Action

↓

Engagement
```

---

Example:

```text
New Coffee Shop

★★★★★

Opened today

2km away

[Visit]

[WhatsApp]

[Save]

[Share]
```

---

# 18. User Journey: Discovery

```text
Open App

↓

See Personalized Feed

↓

Open Discovery Card

↓

Understand Opportunity

↓

Take Action

↓

Save / Share / Contact
```

---

# 19. User Journey: Business

```text
Create Account

↓

Create Business Profile

↓

Publish Discovery Card

↓

Users Discover Business

↓

Users Contact Business

↓

Business Tracks Results
```

---

# 20. User Journey: Exploration

```text
Search Location

↓

Explore City Feed

↓

Discover Places

↓

Save Opportunities

↓

Return Later
```

---

# 21. Information Hierarchy

The hierarchy is:

```text
Atlas

↓

Discovery

↓

Discovery Card

↓

Details

↓

Action
```

Everything else supports this journey.

---

# 22. Design Constraint

Atlas must avoid becoming a collection of separate applications.

Bad:

```text
Jobs App

Events App

Marketplace App

Restaurant App
```

Good:

```text
One Discovery Platform

with different opportunity types
```

---

# 23. Future Extensions

The architecture supports:

* AI Assistant
* Live Maps
* Bookings
* Payments
* Delivery
* Reservations
* Creator Economy
* Business Intelligence

without changing the core navigation.

---

# Document Status

This document defines the structural organization of Atlas.

All screens, components, and user flows should follow this architecture.
