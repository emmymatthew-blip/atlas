# Atlas Platform

# 22-database-design.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Database Architecture

---

# 1. Purpose

This document defines the Atlas database architecture.

It establishes:

* Core entities
* Relationships
* Data ownership
* Indexing strategy
* Storage decisions
* Scalability considerations

---

# 2. Database Philosophy

Atlas is built around structured discovery.

The database must support:

* Fast feeds
* Search
* Recommendations
* Location queries
* Business profiles
* User interactions
* Analytics

---

# 3. Database Technology

Primary database:

```text id="9a0m4n"
PostgreSQL
```

---

Required extensions:

## PostGIS

For:

* Geographic coordinates
* Distance queries
* Nearby discovery

---

## Full Text Search

For:

* Basic text search

---

Future:

Dedicated search engine synchronization.

---

# 4. Core Entity Relationship

High-level:

```text id="h2z4xj"
User

 |

 +---- Business

 |

 +---- Discovery Cards

 |

 +---- Interactions

 |

 +---- Collections


Discovery Card

 |

 +---- Media

 |

 +---- Location

 |

 +---- Category

 |

 +---- Actions

```

---

# 5. User Table

Represents all Atlas users.

```sql id="j6q9lq"
User
```

Fields:

```text id="7d5v9u"
id

email

phone

username

name

avatar

bio

status

created_at

updated_at
```

---

# 6. User Preferences

Stores personalization information.

```sql id="w8m4jz"
UserPreference
```

Fields:

```text id="2f2n9s"
user_id

interests

preferred_locations

notification_settings

privacy_settings
```

---

# 7. Identity Table

Authentication data separated from user profile.

```sql id="o7m1tx"
Identity
```

Fields:

```text id="01zqxy"
id

user_id

provider

provider_id

password_hash

verified

created_at
```

---

# 8. Business Table

Represents businesses.

```sql id="v7q8wy"
Business
```

Fields:

```text id="w6h8mb"
id

owner_id

name

description

logo

cover_image

category_id

verification_status

created_at

updated_at
```

---

# 9. Organization Table

Represents formal organizations.

```sql id="a3j5s8"
Organization
```

Fields:

```text id="9x2z8v"
id

name

description

logo

verification_status
```

---

# 10. Organization Members

Allows multiple managers.

```sql id="x4q1nd"
OrganizationMember
```

Fields:

```text id="k3m9rw"
organization_id

user_id

role
```

---

# 11. Discovery Card Table

The central Atlas entity.

```sql id="s5g7mh"
DiscoveryCard
```

Fields:

```text id="3p9v0k"
id

creator_id

business_id

type

title

description

category_id

location_id

status

visibility

expires_at

created_at

updated_at
```

---

# 12. Discovery Types

Examples:

```text id="q5v8td"
BUSINESS

PRODUCT

SERVICE

JOB

EVENT

PROPERTY

DEAL

COMMUNITY
```

---

# 13. Category Table

Dynamic classification.

```sql id="p8r2kw"
Category
```

Fields:

```text id="4v8kqm"
id

name

slug

parent_id

icon
```

---

Supports:

Nested categories.

Example:

```text id="m7f9pk"
Food

 └── Restaurants

     └── Fast Food
```

---

# 14. Media Table

Stores uploaded content.

```sql id="z3m6qy"
Media
```

Fields:

```text id="2k8w1p"
id

owner_type

owner_id

url

type

thumbnail

width

height

duration

created_at
```

---

# 15. Location Table

Stores geographic information.

```sql id="u5q2jd"
Location
```

Fields:

```text id="n8v2rm"
id

name

type

latitude

longitude

parent_id

boundary
```

---

Uses PostGIS geography.

---

# 16. Contact Action Table

Stores communication methods.

```sql id="m4k8pz"
ContactAction
```

Fields:

```text id="h9x1qw"
id

owner_id

type

value

priority
```

---

Examples:

```text id="q1x7mz"
WHATSAPP

PHONE

EMAIL

WEBSITE
```

---

# 17. Product Extension Table

Product-specific data.

```sql id="f6m9yp"
Product
```

Fields:

```text id="y8q3mw"
discovery_card_id

price

condition

quantity

brand
```

---

# 18. Job Extension Table

```sql id="r7k2nc"
Job
```

Fields:

```text id="m3v8qh"
discovery_card_id

company_id

employment_type

salary_range

application_method

deadline
```

---

# 19. Event Extension Table

```sql id="c8w4mz"
Event
```

Fields:

```text id="j9p3kd"
discovery_card_id

start_time

end_time

organizer_id

ticket_url
```

---

# 20. Property Extension Table

```sql id="x9m2qw"
Property
```

Fields:

```text id="q4v7pn"
discovery_card_id

property_type

price

bedrooms

bathrooms

size
```

---

# 21. Interaction Table

Tracks user behavior.

```sql id="n5j8wk"
Interaction
```

Fields:

```text id="r2p7mz"
id

user_id

card_id

type

created_at
```

---

Types:

```text id="s9w2kp"
VIEW

SAVE

SHARE

CONTACT

FOLLOW

HIDE

REPORT
```

---

# 22. Collection Table

User saved groups.

```sql id="d8m5vy"
Collection
```

Fields:

```text id="w3q9nx"
id

user_id

name

created_at
```

---

# 23. Collection Items

```sql id="e6p4kw"
CollectionItem
```

Fields:

```text id="z7m2qc"
collection_id

card_id
```

---

# 24. Follow Table

Users follow entities.

```sql id="g4v8nt"
Follow
```

Fields:

```text id="p3x9mk"
user_id

target_type

target_id
```

---

Targets:

* Business
* Creator
* Place
* Category

---

# 25. Review Table

Trust system.

```sql id="k7m4qx"
Review
```

Fields:

```text id="c9v2pw"
user_id

target_type

target_id

rating

comment

created_at
```

---

# 26. Notification Table

```sql id="q8m3vz"
Notification
```

Fields:

```text id="n2w7pk"
user_id

type

title

message

read_at

created_at
```

---

# 27. Analytics Event Table

Tracks product usage.

```sql id="b6x9qm"
AnalyticsEvent
```

Fields:

```text id="v4m8kp"
user_id

event_type

metadata

created_at
```

---

# 28. Indexing Strategy

Important indexes:

## Discovery Cards

```text id="z9p3qw"
category

location

created_at

type

status
```

---

## Search

Index:

```text id="m8x4nv"
title

description

tags
```

---

## Location

Spatial indexes:

```text id="r6q2wy"
coordinates
```

---

# 29. Data Growth Strategy

High-growth tables:

* Interactions
* Analytics
* Media references

May eventually move to:

* Separate analytics storage
* Data warehouse
* Event streaming system

---

# 30. Database Rules

Never:

* Duplicate business logic in tables
* Store unnecessary calculated data
* Create isolated systems for each category

---

Always:

* Reuse Discovery Card model
* Keep relationships clear
* Optimize for discovery

---

# 31. Future Database Expansion

Possible additions:

* Recommendation embeddings
* AI vectors
* Search indexes
* User behavior models
* Knowledge graph

---

# 32. Database Principle

The Atlas database should answer:

> "What exists, where it exists, who created it, and who cares about it?"

---

# Document Status

This database architecture provides the foundation for Atlas data systems, APIs, recommendations, and future AI capabilities.
