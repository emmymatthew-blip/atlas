# Atlas Platform

# 31-analytics-and-data-platform.md

> **Project Codename:** Atlas
> **Version:** 1.0.0
> **Status:** Draft
> **Category:** Data Architecture

---

# 1. Purpose

This document defines the Atlas analytics architecture.

It covers:

* Event tracking
* User behavior analytics
* Business analytics
* Product metrics
* Data pipelines
* Reporting systems

---

# 2. Analytics Philosophy

Analytics should answer:

> "What creates value for users and the ecosystem?"

Not:

> "How do we maximize clicks?"

---

# 3. Analytics Goals

Atlas analytics helps understand:

## Users

* What they discover
* What they like
* What brings them back

---

## Businesses

* Whether customers find them
* What content works

---

## Platform

* Growth
* Health
* Performance

---

# 4. Analytics Architecture

High-level flow:

```text id="z6q2bf"

User Action

↓

Event Tracking

↓

Event Pipeline

↓

Analytics Storage

↓

Dashboards

↓

Product Decisions

```

---

# 5. Analytics Events

Every important action creates an event.

Example:

```json id="m9x4qa"
{
 "event": "discovery_viewed",
 "user_id": "123",
 "card_id": "456",
 "timestamp": "date"
}
```

---

# 6. User Events

Track:

## Account

```text id="x8k2vn"
signup_completed

login_completed

profile_updated
```

---

## Discovery

```text id="b4p8mz"
feed_opened

card_viewed

card_saved

card_shared

card_contacted
```

---

## Search

```text id="q7n3kp"
search_started

search_completed

result_clicked
```

---

# 7. Business Events

Track:

```text id="r6m1qx"
business_created

business_updated

discovery_created

customer_contacted

profile_viewed
```

---

# 8. Marketplace Events

Track:

```text id="w8p5zy"
product_created

product_viewed

seller_contacted

item_saved
```

---

# 9. Job Events

Track:

```text id="t9k4mv"
job_viewed

job_saved

application_started
```

---

# 10. Event Events

Track:

```text id="a6x8qm"
event_viewed

event_saved

event_shared
```

---

# 11. Property Events

Track:

```text id="c7m2pz"
property_viewed

property_saved

owner_contacted
```

---

# 12. User Behavior Model

Atlas creates a behavioral understanding.

Example:

```text id="p4x8mq"

User frequently:

Views restaurants

Saves events

Searches jobs

Explores Abuja

```

---

This improves:

* Feed
* Search
* Recommendations

---

# 13. Product Analytics

Core questions:

## Activation

Did users understand Atlas?

Metrics:

* Completed onboarding
* First discovery viewed
* First save

---

## Engagement

Do users return?

Metrics:

* Daily active users
* Sessions
* Discovery views

---

## Retention

Do users find ongoing value?

Metrics:

* Day 1 retention
* Day 7 retention
* Day 30 retention

---

# 14. Discovery Quality Metrics

Important metrics:

## Discovery Success

Measured by:

```text id="f3q9zw"

Views

↓

Saves

↓

Shares

↓

Contacts

↓

Real-world actions

```

---

# 15. Business Analytics

Businesses need value visibility.

Dashboard metrics:

```text id="g6m8qx"

Profile Views

Discovery Views

Saves

Shares

WhatsApp Clicks

Phone Clicks

Audience Location

```

---

# 16. Creator Analytics

Creators see:

```text id="j5n9mv"

Content Views

Followers

Saves

Shares

Discovery Impact
```

---

# 17. Growth Dashboard

Tracks:

## User Growth

* New users
* Active users
* Retention

---

## Supply Growth

* Businesses
* Creators
* Content

---

## Engagement

* Searches
* Saves
* Contacts

---

# 18. Data Warehouse

As Atlas grows:

Operational database:

```text id="k2m8qw"
PostgreSQL
```

---

Analytics storage:

Separate system.

Examples:

* BigQuery
* Snowflake
* ClickHouse

---

# 19. Data Pipeline

Future architecture:

```text id="m8q4xp"

Application

↓

Event Stream

↓

Processing

↓

Warehouse

↓

Analytics

```

---

# 20. Real-Time Analytics

Needed for:

* Trending
* Notifications
* Recommendations

Examples:

"Restaurants trending today."

---

# 21. Data Quality

Analytics must be:

* Accurate
* Consistent
* Documented

---

Every event requires:

* Name
* Purpose
* Properties
* Owner

---

# 22. Privacy Requirements

Analytics must respect:

* User consent
* Data minimization
* Privacy controls

---

Avoid unnecessary personal tracking.

---

# 23. AI Data Preparation

Analytics creates training signals.

Examples:

User:

Views restaurants.

↓

Model learns preference.

---

Business:

Successful post.

↓

System learns content quality.

---

# 24. Experimentation System

Future support:

A/B testing.

Examples:

* Feed ranking changes
* UI improvements
* Notification strategies

---

# 25. Analytics Tools

Possible stack:

Initial:

* PostHog
* Google Analytics
* Custom events

Future:

* Data warehouse
* BI dashboards

---

# 26. Key Company Metrics

North Star Metric:

> Successful discoveries created.

---

Examples:

* Contacts made
* Applications started
* Visits generated
* Events attended

---

# 27. Analytics Principle

Measure outcomes, not vanity numbers.

A million views with no useful actions is not success.

---

# 28. Final Data Principle

Atlas should continuously learn:

> What discovery creates real value for real people?

---

# Document Status

This analytics architecture enables Atlas to improve through evidence instead of assumptions.
