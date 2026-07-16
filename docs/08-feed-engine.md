# Atlas Platform

# 08-feed-engine.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Core Product Architecture

---

# 1. Purpose

This document defines the Atlas Feed Engine.

The Feed Engine determines:

* What content users see
* The order content appears
* Why content is recommended
* How personalization works
* How fresh content is prioritized
* How discovery remains valuable over time

The feed is the primary discovery experience of Atlas.

---

# 2. Feed Philosophy

Atlas does not show users everything.

It shows users:

> **The most valuable discoveries available at this moment.**

The goal is not maximum scrolling.

The goal is successful discovery.

---

# 3. Feed Objective

The Feed Engine optimizes for:

```text
User Value

+

Content Quality

+

Business Value

+

Platform Health
```

---

# 4. Feed Types

Atlas supports multiple feed experiences.

All feeds use the same Discovery Card system.

---

# 4.1 For You Feed

Default home feed.

Purpose:

Personalized discovery.

Uses:

* User interests
* Previous behavior
* Location
* Following
* Trending content
* Time relevance

---

# 4.2 Nearby Feed

Location-focused discovery.

Purpose:

Show opportunities around the user's selected location.

Examples:

* Restaurants nearby
* Local deals
* Events
* Services
* Businesses

---

# 4.3 Following Feed

Content from entities the user follows.

Users can follow:

* Businesses
* Places
* Creators
* Categories

---

# 4.4 Trending Feed

Shows content gaining popularity.

Signals:

* Views
* Saves
* Shares
* Contact actions
* Growth velocity

---

# 4.5 Latest Feed

Chronological discovery.

Purpose:

Users who want the newest content.

---

# 5. Feed Architecture

The feed pipeline:

```text
Content Creation

↓

Content Processing

↓

Quality Evaluation

↓

Candidate Generation

↓

Ranking System

↓

Filtering

↓

Feed Delivery

↓

User Interaction

↓

Learning System
```

---

# 6. Candidate Generation

Before ranking, Atlas creates a pool of possible cards.

Sources:

```text
Following

Location

Interest Matching

Trending Content

Saved Searches

Similar Content

Business Promotions

New Content

AI Recommendations
```

---

Example:

A user in Abuja interested in food may receive candidates from:

* Abuja restaurants
* Food creators
* New openings
* Food deals
* Events

---

# 7. Ranking System

The ranking system decides order.

Each Discovery Card receives a ranking score.

Example:

```
Feed Score =
Interest Match
+
Freshness
+
Location Relevance
+
Quality Score
+
Engagement
+
Trust Score
+
Personal Preference
```

---

# 8. Ranking Signals

## User Interest Match

How relevant is this content to the user?

Signals:

* Categories viewed
* Searches
* Saves
* Follows
* Previous actions

---

## Freshness Score

New information is valuable.

Examples:

High freshness:

* Flash sale posted 10 minutes ago
* New restaurant opening today

Low freshness:

* Old announcement
* Expired event

---

## Location Relevance

Location matters differently depending on content.

Example:

Restaurant:

High location importance.

Remote job:

Low location importance.

Travel event:

Future destination importance.

---

## Quality Score

Based on:

* Complete information
* Good media
* Trust
* User feedback
* Engagement quality

---

## Trust Score

Based on:

* Verification
* Account history
* Reviews
* Reliability

---

# 9. Content Diversity

A common feed problem:

Showing too much of the same thing.

Atlas must prevent:

```text
Restaurant

Restaurant

Restaurant

Restaurant
```

---

The system should balance:

```text
Food

Jobs

Events

Services

Products

Places
```

when appropriate.

---

# 10. Exploration vs Personalization

A recommendation system must balance:

## Exploitation

Show things users already like.

Example:

More restaurants because user likes food.

---

## Exploration

Introduce new possibilities.

Example:

A new event category.

---

Formula:

```
Feed Value =
Known Interests
+
New Discoveries
```

---

# 11. Promotion System

Businesses can pay for visibility.

However:

Paid content must never destroy user experience.

Rules:

* Sponsored content clearly labeled
* Quality requirements still apply
* Poor content cannot dominate
* Frequency limits apply

---

# 12. Feed Freshness

Atlas prioritizes active information.

Examples:

A deal ending soon:

Higher priority.

A job deadline approaching:

Higher priority.

A business update:

Depends on relevance.

---

# 13. Feed Personalization

User profile signals:

## Explicit Signals

User tells us:

* Interests
* Preferred locations
* Categories

---

## Implicit Signals

System learns from:

* Viewing time
* Saves
* Shares
* Searches
* Contacts
* Skips

---

# 14. Negative Feedback

Users need control.

Actions:

* Not interested
* Hide this type
* Hide this creator
* Report

These improve recommendations.

---

# 15. Feed Interaction Model

Each card interaction creates learning data.

Examples:

```text
Viewed

Opened

Saved

Shared

Contacted

Ignored

Hidden
```

---

# 16. Infinite Scroll Architecture

Feed should feel instant.

Requirements:

* Cursor-based pagination
* Lazy loading
* Prefetching
* Media optimization
* Cached recommendations

---

Recommended approach:

```text
Load Initial Feed

↓

Prefetch Next Batch

↓

User Scrolls

↓

Instant Continue
```

---

# 17. Video Behavior

For video cards:

Rules:

* Only active visible video plays
* Previous videos pause automatically
* Bandwidth-aware loading
* User controls sound

---

# 18. Feed Performance Requirements

Targets:

Initial feed load:

< 2 seconds

Card transition:

Instant feeling

Image loading:

Progressive

Video loading:

Adaptive quality

---

# 19. Feed Safety

The feed must protect users.

Systems:

* Spam detection
* Fraud detection
* Content reporting
* Moderation
* Duplicate detection

---

# 20. AI Feed Assistant (Future)

Users can ask:

"Show me affordable restaurants."

"Find weekend activities."

"Show me jobs matching my skills."

The AI generates discovery views.

---

# 21. Feed Success Metrics

Measure:

## Engagement

* Daily opens
* Sessions
* Cards viewed

---

## Discovery Quality

* Saves
* Contacts
* Applications
* Bookings

---

## Retention

* Next-day return
* Weekly return

---

# 22. Feed Principle

The Feed Engine should answer:

> "What is the most valuable thing this user could discover right now?"

---

# Document Status

The Feed Engine is the primary recommendation and discovery system of Atlas.

All content ranking, personalization, and user discovery experiences must align with this architecture.
