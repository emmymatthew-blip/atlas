# Atlas Platform

# 07-discovery-card-system.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Core Product Architecture

---

# 1. Purpose

This document defines the Discovery Card system.

The Discovery Card is the fundamental content unit of Atlas.

Every piece of discoverable information inside Atlas must be represented as a Discovery Card.

Examples:

* Restaurant promotion
* Job opening
* Apartment listing
* Event announcement
* Product listing
* Service offering
* Business update
* Community announcement

---

# 2. Core Principle

## Everything is Discoverable

Traditional platforms separate content:

```text
Job Platform

Marketplace

Event Platform

Restaurant Directory

Property Platform
```

Atlas uses one universal model:

```text
Any Opportunity

↓

Discovery Card

↓

Feed

↓

Search

↓

Recommendation Engine
```

---

# 3. Discovery Card Definition

A Discovery Card is a structured piece of information that represents something valuable for a user to discover.

A card answers:

* What is it?
* Who created it?
* Where is it?
* Why does it matter?
* What action can the user take?

---

# 4. Discovery Card Anatomy

Every card contains:

```text
Discovery Card

├── Identity
│
├── Content
│
├── Context
│
├── Media
│
├── Actions
│
├── Trust
│
├── Engagement
│
└── Lifecycle
```

---

# 5. Identity Layer

Defines what the card is.

Fields:

```text
ID

Title

Content Type

Category

Creator

Owner

Created Date

Updated Date
```

---

Example:

```
Title:
50% Off Pizza Today

Type:
Deal

Category:
Food

Owner:
Pizza Restaurant
```

---

# 6. Content Layer

The information users need to understand the discovery.

Fields:

```text
Headline

Description

Highlights

Specifications

Price

Tags
```

---

Examples:

Restaurant:

```
Fresh Italian Pizza

Lunch Special

Available 12PM - 3PM
```

Job:

```
Frontend Developer

React + TypeScript

Remote
```

---

# 7. Context Layer

Context makes information relevant.

Includes:

```text
Location

Distance

Time

Availability

Audience

Restrictions
```

---

Example:

A deal:

```
Available:

Today only

Within 5km

Until 8PM
```

---

# 8. Media Layer

Atlas is visual-first.

Supported media:

## Initial

* Images
* Videos

## Future

* Live streams
* 360 images
* Documents
* Audio

---

Media priority:

```text
Video

↓

Images

↓

Text
```

---

# 9. Card Content Types

Discovery Cards have different specialized types.

---

## Business Card

Represents a business.

Examples:

* Restaurant
* Hotel
* Shop

Additional fields:

```text
Opening Hours

Services

Address

Contact

Reviews
```

---

## Product Card

Represents something for sale.

Additional fields:

```text
Price

Condition

Quantity

Delivery

Seller
```

---

## Service Card

Represents expertise.

Examples:

* Photographer
* Mechanic
* Designer

Additional fields:

```text
Experience

Portfolio

Availability

Pricing
```

---

## Job Card

Represents employment opportunities.

Additional fields:

```text
Company

Role

Requirements

Salary

Employment Type

Deadline

Application Method
```

---

## Event Card

Represents activities.

Additional fields:

```text
Date

Time

Venue

Organizer

Ticket Information
```

---

## Property Card

Represents real estate.

Additional fields:

```text
Property Type

Price

Bedrooms

Bathrooms

Size

Availability
```

---

## Deal Card

Represents promotions.

Additional fields:

```text
Discount

Start Date

Expiry Date

Terms
```

---

## Community Card

Represents local information.

Examples:

* Announcement
* Lost and found
* Public notice

Additional fields:

```text
Urgency

Area

Contact
```

---

# 10. Universal Card Actions

Every card supports common actions.

---

## Primary Action

The main action depends on the card type.

Examples:

Restaurant:

```
WhatsApp

```

Job:

```
Apply
```

Property:

```
Contact Agent
```

Event:

```
Book
```

---

## Secondary Actions

Every card can have:

```text
Save

Share

Follow

Report

Hide
```

---

# 11. Card Detail Page

A card expands into a full experience.

Structure:

```text
Media Gallery

↓

Title

↓

Creator / Owner

↓

Description

↓

Important Information

↓

Actions

↓

Reviews

↓

Related Discoveries
```

---

# 12. Card Lifecycle

Every card follows a lifecycle.

```text
Draft

↓

Published

↓

Active

↓

Expired

↓

Archived
```

---

# 13. Expiration System

Some discoveries lose value over time.

Examples:

Flash sale:

Expires after hours.

Event:

Expires after event date.

Job:

Expires after deadline.

Rental:

Expires when unavailable.

---

Cards must support:

```text
Expiry Date

Auto Archive

Status Changes

Renewal
```

---

# 14. Card Visibility

Cards can have visibility rules.

Examples:

```text
Public

Followers Only

Location Restricted

Private

Scheduled
```

---

# 15. Card Quality Score

Every card receives a quality score.

Factors:

```text
Completeness

Media Quality

Trust Level

Engagement

Freshness

Accuracy

User Feedback
```

---

# 16. Card Trust Signals

Users should understand reliability.

Signals:

```text
Verified Business

Verified Owner

Reviews

Account Age

Response Rate

Previous Activity
```

---

# 17. Card Relationships

Cards connect to:

```text
Creator

Business

Place

Category

Media

Users

Collections

Reviews
```

---

# 18. Related Discoveries

Atlas should continuously connect opportunities.

Example:

User views:

```
Coffee Shop
```

Related:

```
Nearby Cafes

Coffee Deals

Coffee Events

Coffee Equipment
```

---

# 19. Card Creation Rules

Creation should be adaptive.

Users should never see unnecessary fields.

Example:

Restaurant deal:

Required:

```
Title

Images

Offer

Location

Contact
```

Optional:

```
Expiry

Menu

Website
```

---

# 20. Card Design Requirements

Discovery Cards must be:

* Fast to understand
* Visually attractive
* Mobile optimized
* Action oriented
* Trust focused

---

# 21. Feed Compatibility

Every card must support:

* Vertical scrolling
* Media preview
* Quick actions
* Personalization
* Ranking

---

# 22. Why This Architecture Matters

A unified Discovery Card system enables:

* One feed engine
* One search system
* One recommendation engine
* One analytics system
* Faster expansion

Adding a new category does not require creating a new product.

It requires creating a new card type.

---

# 23. Future Card Types

The architecture should support:

```text
Scholarships

Investments

Travel Packages

Government Services

Courses

Communities

Subscriptions

Digital Products
```

---

# Document Status

The Discovery Card system is the central content architecture of Atlas.

All feed, search, recommendation, analytics, and creation systems depend on this model.
