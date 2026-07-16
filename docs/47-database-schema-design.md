# Atlas Platform

# 47-database-schema-design.md

> **Project Codename:** Atlas
> **Version:** 1.0.0
> **Status:** Development Specification
> **Category:** Database Architecture

---

# 1. Purpose

This document defines the Atlas database architecture.

It describes:

* Core entities
* Relationships
* Database principles
* Prisma structure
* Index strategy
* Future scalability

---

# 2. Database Philosophy

Atlas is not a collection of separate marketplaces.

It is a connected discovery ecosystem.

The database must represent relationships between:

```text id="q8m3vx"

People

↓

Discoveries

↓

Businesses

↓

Places

↓

Opportunities

```

---

# 3. Database Technology

Atlas uses:

```text id="m7x4pq"

Supabase PostgreSQL

+

Prisma ORM

+

PostGIS

```

---

# 4. Core Entity Model

The MVP database contains:

```text id="x5m8qa"

User

Profile

Discovery

Media

Category

Location

Business

Product

Event

Job

Property

Interaction

Collection

Notification

```

---

# 5. User Model

Purpose:

Represents Atlas users.

---

Fields:

```text id="v8m2kp"

id

email

phone

username

avatar

role

status

created_at

updated_at

```

---

Roles:

```text id="p4m9qx"

USER

BUSINESS

ADMIN

CREATOR

```

---

# 6. Profile Model

Purpose:

Additional user information.

---

Fields:

```text id="m3q7vz"

id

user_id

name

bio

location_id

interests

created_at

updated_at

```

---

Relationship:

```text id="k8m5qx"

User

↓

Profile

```

---

# 7. Discovery Model

The most important Atlas entity.

Everything discoverable connects here.

---

Fields:

```text id="z6m3qa"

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

created_at

updated_at

```

---

Discovery Types:

```text id="w5m8kp"

PRODUCT

SERVICE

BUSINESS

EVENT

JOB

PROPERTY

DEAL

POST

```

---

# 8. Media Model

Stores images and videos.

---

Fields:

```text id="q9m4vx"

id

discovery_id

url

type

thumbnail_url

order

created_at

```

---

Media Types:

```text id="r7m2qa"

IMAGE

VIDEO

```

---

# 9. Category Model

Defines classification.

---

Fields:

```text id="x8m5pq"

id

name

slug

parent_id

icon

created_at

```

---

Supports:

Category hierarchy.

Example:

```text id="h4m8qx"

Food

↓

Restaurants

↓

Fast Food

```

---

# 10. Location Model

Core to Atlas.

---

Fields:

```text id="m6q9vx"

id

country

region

city

district

address

latitude

longitude

created_at

```

---

Future:

PostGIS geography column.

---

# 11. Business Model

Represents organizations.

---

Fields:

```text id="n5m8qx"

id

owner_id

name

description

category_id

location_id

phone

whatsapp

website

verified

created_at

updated_at

```

---

Relationship:

```text id="z7m3qa"

Business

↓

Creates

↓

Discoveries

```

---

# 12. Product Model

Represents marketplace items.

---

Fields:

```text id="q6m8vx"

id

business_id

discovery_id

price

currency

condition

availability

created_at

```

---

# 13. Event Model

Represents activities.

---

Fields:

```text id="p8m4qx"

id

discovery_id

start_time

end_time

venue

organizer_id

created_at

```

---

# 14. Job Model

Represents opportunities.

---

Fields:

```text id="v6m2qa"

id

discovery_id

company_id

employment_type

salary_range

deadline

created_at

```

---

# 15. Property Model

Represents real estate.

---

Fields:

```text id="m9q3vx"

id

discovery_id

property_type

price

currency

bedrooms

bathrooms

size

created_at

```

---

# 16. Interaction Model

Tracks user behavior.

---

Fields:

```text id="x7m5qp"

id

user_id

discovery_id

type

created_at

```

---

Interaction Types:

```text id="k4m8qx"

VIEW

SAVE

SHARE

CONTACT

FOLLOW

CLICK

```

---

# 17. Collection Model

User saved groups.

Example:

"My restaurants to try."

---

Fields:

```text id="q5m8vz"

id

user_id

name

created_at

```

---

# 18. Collection Item Model

Connects saved content.

---

Fields:

```text id="r8m3qa"

collection_id

discovery_id

created_at

```

---

# 19. Follow Model

Users follow:

* Businesses
* Creators
* Categories
* Locations

---

Fields:

```text id="m7q4vx"

id

user_id

target_type

target_id

created_at

```

---

# 20. Notification Model

Stores user alerts.

---

Fields:

```text id="p6m8qx"

id

user_id

type

title

message

read

created_at

```

---

# 21. Recommendation Data

Future model:

```text id="x9m3qa"

UserPreference

UserEmbedding

ContentEmbedding

```

---

Purpose:

AI personalization.

---

# 22. Database Relationships

Core relationship:

```text id="w8m4px"

User

↓

creates

↓

Discovery

↓

belongs to

↓

Category + Location

```

---

Business relationship:

```text id="z5m7qx"

Business

↓

owns

↓

Products

Events

Services

```

---

# 23. Database Index Strategy

Important indexes:

---

Discovery:

```text id="m4q8vx"

category_id

location_id

created_at

type

status

```

---

Business:

```text id="p7m2qa"

name

category_id

location_id

verified

```

---

Interaction:

```text id="k6m8qx"

user_id

discovery_id

created_at

```

---

# 24. Row Level Security

Supabase RLS is required.

Examples:

Users can:

* Edit own profile
* Delete own content

Users cannot:

* Modify other users' data

---

# 25. Soft Delete Strategy

Do not immediately remove important data.

Use:

```text id="q3m9vx"

deleted_at

```

---

Benefits:

* Recovery
* Audit history
* Analytics

---

# 26. Audit Fields

Important tables include:

```text id="v7m3qx"

created_at

updated_at

deleted_at

```

---

# 27. Future Evolution

As Atlas grows:

Add:

* Discovery Graph tables
* Vector embeddings
* Analytics warehouse
* Recommendation models

---

# 28. Database Principle

The database should represent the real world:

People.

Places.

Businesses.

Opportunities.

Connections.

---

# Document Status

This schema defines the foundation of Atlas' discovery ecosystem.
