# Atlas Platform

# 26-mvp-feature-specification.md

> **Project Codename:** Atlas
> **Version:** MVP 1.0
> **Status:** Development Specification
> **Purpose:** Define the first production release

---

# 1. MVP Purpose

The Atlas MVP exists to validate one core behavior:

> Users open Atlas and discover valuable opportunities they did not know existed.

The MVP is not designed to build every feature.

The MVP is designed to prove:

* Discovery works
* Businesses receive value
* Users return regularly

---

# 2. MVP Core Experience

The first version of Atlas consists of:

```text
User

↓

Personalized Discovery Feed

↓

Discover Opportunity

↓

View Details

↓

Contact / Save / Share
```

---

# 3. MVP Features

## Included

### User System

* Registration
* Login
* Profile
* Preferences

---

### Discovery Feed

* Vertical scrolling feed
* Discovery Cards
* Images
* Videos
* Categories
* Location context

---

### Search

* Keyword search
* Category search
* Location filtering

---

### Business Profiles

* Create business
* Edit business
* Business page
* Publish discoveries

---

### Marketplace

* Product listings
* Seller profiles
* WhatsApp contact

---

### Events

* Create events
* Discover events
* Save events

---

### Location

* User location
* Manual location selection
* Nearby discovery

---

# 4. Not Included In MVP

Do not build initially:

## Internal Messaging

Reason:

Use WhatsApp/contact methods.

---

## Payments

Reason:

Adds unnecessary complexity.

---

## Advanced AI

Reason:

Need user behavior data first.

---

## Complex Recommendation Models

Reason:

Start with intelligent rules.

---

## Native Mobile Apps

Initial:

Web application / PWA.

---

# 5. MVP User Roles

Atlas has three primary roles.

---

# 5.1 Visitor

Can:

* Browse public discoveries
* Search
* View profiles

Cannot:

* Create content
* Save items

---

# 5.2 User

Can:

* Personalize feed
* Save discoveries
* Follow entities
* Contact businesses

---

# 5.3 Business User

Can:

* Create business profile
* Publish content
* Manage listings
* View analytics

---

# 6. MVP User Flow

## New User

```text
Open Atlas

↓

Welcome

↓

Create Account

↓

Choose Interests

↓

Select Location

↓

Enter Feed
```

---

# 7. Home Screen

Purpose:

Primary discovery experience.

Contains:

```text
Header

↓

Feed

↓

Navigation
```

---

Header:

* Logo
* Search
* Location

---

Feed:

Discovery Cards.

---

Navigation:

```text
Discover

Search

Create

Activity

Profile
```

---

# 8. Discovery Card Specification

The Discovery Card is the primary content unit.

---

Structure:

```text
Media

↓

Category Badge

↓

Title

↓

Description

↓

Location

↓

Creator/Business

↓

Actions
```

---

Actions:

* Save
* Share
* Contact

---

# 9. Create Flow

Users can create:

* Product
* Business update
* Service
* Event

---

Flow:

```text
Create Button

↓

Choose Type

↓

Upload Media

↓

Add Information

↓

Add Location

↓

Publish
```

---

# 10. Business Creation Flow

```text
Create Business

↓

Business Name

↓

Category

↓

Description

↓

Location

↓

Contact

↓

Publish
```

---

# 11. Product Listing Flow

```text
Create Listing

↓

Photos

↓

Title

↓

Description

↓

Price

↓

Condition

↓

Location

↓

WhatsApp Contact

↓

Publish
```

---

# 12. Event Creation Flow

```text
Create Event

↓

Title

↓

Description

↓

Date

↓

Time

↓

Venue

↓

Contact

↓

Publish
```

---

# 13. Search Experience

Search supports:

Examples:

```
restaurants

laptops

events Abuja

jobs
```

---

Results display:

* Discovery Cards
* Businesses
* Products
* Events

---

# 14. MVP Database Models

Required:

```text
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

Follow

Collection

Notification
```

---

# 15. MVP API Requirements

Required APIs:

## Authentication

```
POST /auth/register

POST /auth/login
```

---

## Users

```
GET /users/me

PATCH /users/me
```

---

## Feed

```
GET /feed
```

---

## Discovery

```
GET /discoveries

POST /discoveries
```

---

## Businesses

```
POST /businesses

GET /businesses/:id
```

---

## Products

```
POST /products

GET /products
```

---

## Events

```
POST /events

GET /events
```

---

## Search

```
GET /search
```

---

# 16. MVP Frontend Screens

Required screens:

---

## Authentication

* Login
* Register

---

## Onboarding

* Welcome
* Interests
* Location

---

## Main App

* Discover Feed
* Search
* Create
* Activity
* Profile

---

## Business

* Create Business
* Business Profile
* Business Dashboard

---

## Marketplace

* Product Details
* Seller Profile

---

## Events

* Event Details
* Create Event

---

# 17. MVP Component List

Core components:

```
DiscoveryCard

Feed

MediaViewer

SearchBar

CategoryChip

LocationSelector

ProfileHeader

BusinessCard

ProductCard

EventCard

CreateWizard

UploadComponent

ActionButtons
```

---

# 18. MVP Recommendation Logic

Initial algorithm:

```text
Score =

Category Match

+

Location Match

+

Freshness

+

Engagement
```

---

# 19. MVP Analytics

Track:

User:

* Signups
* Sessions
* Saves
* Contacts

Content:

* Views
* Engagement

Business:

* Profile views
* Contact clicks

---

# 20. MVP Success Metrics

After launch measure:

## User

* Daily active users
* Return rate
* Saves per user

---

## Content

* Discoveries created
* Content engagement

---

## Business

* Businesses onboarded
* Customer contacts

---

# 21. MVP Development Order

Build sequence:

---

## Sprint 1

Foundation:

* Project setup
* Authentication
* Database
* Design system

---

## Sprint 2

Discovery:

* Discovery Card
* Feed
* Media

---

## Sprint 3

Creation:

* Create flow
* Business profiles
* Listings

---

## Sprint 4

Discovery Expansion:

* Search
* Location
* Events

---

## Sprint 5

Quality:

* Analytics
* Optimization
* Testing

---

# 22. MVP Definition Of Done

Atlas MVP is complete when:

A user can:

1. Register
2. Select interests
3. Discover content
4. Search
5. Save content
6. Contact businesses
7. Create discoveries

---

# 23. MVP Principle

Do not build a smaller Atlas.

Build the smallest version that proves Atlas works.

---

# Document Status

This document defines the first production version of Atlas.

All MVP development must follow this specification.
