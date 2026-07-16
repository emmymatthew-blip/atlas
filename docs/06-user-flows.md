# Atlas Platform

# 06-user-flows.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** User Experience Architecture

---

# 1. Purpose

This document defines the major user journeys inside Atlas.

It describes:

* How users enter the platform
* How users discover content
* How users create content
* How users interact with businesses
* How users build trust
* How businesses grow on Atlas

---

# 2. Flow Philosophy

Atlas should minimize friction.

The ideal journey:

```text
Open

↓

Discover

↓

Understand

↓

Act

↓

Return
```

The platform should avoid forcing users through unnecessary setup before they experience value.

---

# 3. First Launch Experience

## Goal

Deliver value quickly while collecting enough information for personalization.

---

## New User Flow

```text
Install App

↓

Open App

↓

Welcome Screen

↓

Choose Discovery Preferences

↓

Select Location Context

↓

Create Account (Optional initially)

↓

Personalized Feed
```

---

# 4. Welcome Experience

The first screen communicates:

> Discover everything happening around you and anywhere you care about.

---

Primary actions:

```text
Continue

Explore First
```

---

# 5. Guest Exploration

Users should be able to experience Atlas before creating an account.

Reason:

A user cannot understand the value of a discovery platform without seeing discoveries.

---

Guest abilities:

Allowed:

* Browse feed
* Search
* View profiles

Restricted:

* Save
* Follow
* Create
* Contact tracking

---

# 6. Interest Selection

Optional onboarding step.

Purpose:

Improve initial recommendations.

---

Example:

"What are you interested in?"

Options:

```text
Food

Shopping

Jobs

Technology

Events

Travel

Properties

Fashion

Cars

Services

Business
```

---

Users can modify interests later.

---

# 7. Location Experience

Location is a major context signal.

---

## Permission Flow

```text
Request Location

↓

User Accepts

↓

Detect Current Area

↓

Create Location Context

↓

Show Relevant Discoveries
```

---

## If User Rejects Location

The app should still work.

Alternative:

* Search location manually
* Select city
* Use saved locations

---

# 8. Home Discovery Flow

Primary daily journey.

```text
Open Atlas

↓

Load Personalized Feed

↓

Scroll Discovery Cards

↓

Open Interesting Card

↓

Review Details

↓

Take Action

↓

Save / Share / Contact

```

---

# 9. Discovery Card Interaction Flow

Every card follows:

```text
Discovery Card

↓

Quick Understanding

↓

Detail View

↓

Action
```

---

Actions depend on content.

Examples:

Restaurant:

```
View Menu
WhatsApp
Directions
Save
```

Job:

```
Apply
Save
Share
```

Property:

```
Contact Agent
View Gallery
Save
```

---

# 10. Search Flow

Users with a specific goal use search.

```text
Open Search

↓

Enter Query

↓

AI Understands Intent

↓

Show Results

↓

Filter

↓

Open Discovery

↓

Take Action
```

---

Example:

User searches:

"Affordable apartments in London"

System understands:

Category:
Property

Location:
London

Intent:
Rent

---

# 11. Explore Location Flow

Users can discover anywhere.

```text
Change Location

↓

Select City

↓

Load Location Feed

↓

Explore Discoveries

↓

Save For Later
```

---

Examples:

Planning travel:

Dubai

Preparing relocation:

Toronto

Business research:

Lagos

---

# 12. Saving Flow

Saving creates future engagement.

```text
Discover Card

↓

Save

↓

Choose Collection

↓

Return Later
```

---

Example collections:

* Restaurants
* Jobs
* Houses
* Travel Plans
* Shopping

---

# 13. Following Flow

Users can follow:

* Businesses
* Places
* Categories
* Creators
* Organizations

---

Flow:

```text
View Profile

↓

Follow

↓

Receive Updates

↓

View In Following Feed
```

---

# 14. Contact Flow

Atlas does not provide internal messaging initially.

---

Flow:

```text
Discovery Card

↓

Click Contact

↓

Select Channel

↓

WhatsApp / Phone / Website

↓

External Conversation
```

---

Supported channels:

* WhatsApp
* Phone
* Email
* Website
* Booking system

---

# 15. Content Creation Flow

Creation begins with intent.

---

```text
Click Create

↓

"What do you want to share?"

↓

Select Type

↓

Complete Adaptive Form

↓

Preview

↓

Publish

```

---

# 16. Business Creation Flow

```text
Create Business

↓

Business Information

↓

Category Selection

↓

Location

↓

Contact Methods

↓

Media Upload

↓

Verification Option

↓

Publish Profile
```

---

# 17. Business Content Flow

Businesses create opportunities.

Example:

```text
Business Profile

↓

Create Post

↓

Select Purpose

↓

Offer

Announcement

Product

Event

Promotion

↓

Publish
```

---

# 18. Seller Listing Flow

```text
Create

↓

Sell Something

↓

Upload Images

↓

Add Description

↓

Price

↓

Location

↓

Contact Method

↓

Publish
```

---

# 19. Event Creation Flow

```text
Create Event

↓

Event Details

↓

Date & Time

↓

Location

↓

Media

↓

Ticket / Contact

↓

Publish
```

---

# 20. Trust Building Flow

Users and businesses gain reputation.

```text
Create Account

↓

Use Platform

↓

Receive Interactions

↓

Build History

↓

Unlock Features

```

---

# 21. Notification Flow

Notifications should be meaningful.

Examples:

```text
Flash Sale Ending

New Job Matching You

Business You Follow Posted

Price Changed

Event Starting Soon

Saved Search Updated
```

---

# 22. Returning User Flow

The daily habit loop:

```text
Morning

↓

Open Atlas

↓

See Fresh Discoveries

↓

Save / Act

↓

Share

↓

Return Later
```

---

# 23. Business Growth Loop

```text
Business Joins

↓

Creates Profile

↓

Posts Discovery Cards

↓

Users Discover

↓

Users Contact

↓

Business Gains Value

↓

Creates More Content
```

---

# 24. Marketplace Growth Loop

```text
Seller Lists Item

↓

Buyer Discovers

↓

Buyer Contacts Seller

↓

Transaction Happens

↓

More Sellers Join

↓

More Buyers Return
```

---

# 25. Critical UX Rules

Atlas must:

* Never show an empty feed when avoidable
* Always provide a next action
* Keep creation simple
* Make discovery fast
* Reduce unnecessary forms
* Preserve user context
* Remember preferences

---

# Document Status

This document defines the primary user journeys within Atlas.

All UI screens and application logic should be derived from these flows.
