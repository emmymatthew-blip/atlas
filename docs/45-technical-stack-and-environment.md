# Atlas Platform

# 45-technical-stack-and-environment.md

> **Project Codename:** Atlas
> **Version:** 1.1.0
> **Status:** Development Specification
> **Category:** Technical Architecture

---

# 1. Purpose

This document defines the official technology stack for Atlas development.

The stack is selected to support:

* Fast MVP development
* Scalable architecture
* Secure data management
* AI-assisted development
* Future global expansion

---

# 2. Technology Philosophy

Atlas should move quickly without sacrificing long-term scalability.

The initial architecture should be:

> Simple enough for rapid development, strong enough for millions of users.

---

# 3. Core Architecture

Atlas uses a modern full-stack architecture:

```text
User

↓

Next.js Application

↓

Supabase Platform

↓

Database / Auth / Storage / Realtime

↓

External Services
```

---

# 4. Frontend Stack

## Framework

Use:

```text
Next.js
```

Purpose:

* React framework
* Server rendering
* SEO
* Routing
* Performance optimization

---

## Language

Use:

```text
TypeScript
```

Purpose:

* Type safety
* Maintainability
* Better AI-assisted development

---

## Styling

Use:

```text
Tailwind CSS
```

Purpose:

* Fast UI development
* Consistent design system

---

## Component Library

Use:

```text
shadcn/ui
```

Purpose:

* Accessible components
* Customizable UI foundation

---

# 5. Frontend Architecture

Structure:

```text
src/

app/

components/

features/

hooks/

lib/

styles/

types/

utils/

```

---

Feature-based organization:

```text
features/

├── feed

├── discovery

├── business

├── marketplace

├── events

├── jobs

├── properties

├── search

└── profile

```

---

# 6. Backend Platform

Atlas uses:

```text
Supabase
```

Supabase provides:

* PostgreSQL database
* Authentication
* Storage
* Realtime features
* Edge functions

---

# 7. Database

Primary database:

```text
Supabase PostgreSQL
```

Advantages:

* Production-ready PostgreSQL
* Built-in security features
* Scalable relational database
* Strong ecosystem

---

# 8. Database ORM

Use:

```text
Prisma ORM
```

Purpose:

* Type-safe database access
* Schema management
* Migrations

---

# 9. Supabase Database Features

Use:

## PostgreSQL

For:

* Users
* Businesses
* Discoveries
* Products
* Events
* Locations

---

## Row Level Security (RLS)

Required for:

* User data protection
* Permission control
* Multi-tenant security

---

## Database Functions

Used for:

* Complex queries
* Ranking logic
* Location operations

---

# 10. Authentication

Use:

```text
Supabase Auth
```

Supports:

* Email authentication
* Password login
* OAuth providers
* Session management

---

Future:

* Phone authentication
* Business verification authentication

---

# 11. File Storage

Use:

```text
Supabase Storage
```

Store:

* Images
* Videos
* Documents
* Business assets

---

Requirements:

* Access control
* File validation
* Optimization pipeline

---

# 12. Media Processing

Use:

```text
Sharp
```

For:

* Image resizing
* Compression
* Thumbnail generation

---

Future:

Dedicated media processing pipeline.

---

# 13. Location Architecture

Use:

```text
PostgreSQL + PostGIS
```

through Supabase.

Purpose:

* Geographic queries
* Nearby discovery
* Distance calculations
* Location intelligence

---

# 14. Search System

MVP:

Use PostgreSQL search.

Includes:

* Full-text search
* Category filtering
* Location filtering

---

Growth stage:

Add:

* Meilisearch
* OpenSearch
* Elasticsearch

---

# 15. Realtime Features

Use:

```text
Supabase Realtime
```

Possible uses:

* Notifications
* Live updates
* Business activity
* User interactions

---

# 16. Background Processing

For heavy tasks:

Use:

* Supabase Edge Functions
* Queue systems

Tasks:

* Notifications
* AI processing
* Media processing
* Analytics processing

---

# 17. AI Stack

AI capabilities:

* Semantic search
* Recommendations
* Content assistance
* Moderation

Components:

## Language Models

For:

* Understanding
* Generation

---

## Embeddings

For:

* Similar discoveries
* Intelligent search

---

## Vector Search

Future:

Use:

```text
pgvector
```

inside Supabase PostgreSQL.

---

# 18. Maps & Location Services

Possible:

* Google Maps Platform
* Mapbox
* OpenStreetMap

Used for:

* Maps
* Geocoding
* Directions
* Location discovery

---

# 19. Communication

Primary communication:

```text
WhatsApp
```

Atlas handles:

Discovery.

WhatsApp handles:

Communication.

---

# 20. Analytics

Initial:

* PostHog
* Custom event tracking

Future:

* Data warehouse
* BI dashboards

---

# 21. Deployment

Recommended:

Frontend:

```text
Vercel
```

Backend:

```text
Supabase
```

Storage:

```text
Supabase Storage
```

---

# 22. Development Tools

Editor:

```text
Cursor
```

Version control:

```text
Git + GitHub
```

Design:

```text
Figma
```

---

# 23. Environment Variables

Required:

```text
DATABASE_URL

SUPABASE_URL

SUPABASE_ANON_KEY

SUPABASE_SERVICE_ROLE_KEY

AUTH_SECRET

AI_KEYS

MAP_KEYS
```

---

# 24. Security Requirements

Must include:

* Supabase Row Level Security
* Secure API access
* Input validation
* Permission checks
* Secret management

---

# 25. MVP Stack Summary

```text
Frontend:
Next.js + TypeScript + Tailwind

UI:
shadcn/ui

Backend Platform:
Supabase

Database:
PostgreSQL

ORM:
Prisma

Authentication:
Supabase Auth

Storage:
Supabase Storage

Realtime:
Supabase Realtime

Location:
PostGIS

Search:
PostgreSQL Search

AI:
LLM + Embeddings + pgvector

Deployment:
Vercel + Supabase
```

---

# 26. Future Scale Evolution

When Atlas grows:

Add:

* Dedicated backend services
* Advanced search infrastructure
* Data warehouse
* AI infrastructure
* Regional deployments

---

# 27. Technical Principle

Supabase provides the fastest path from MVP to production while maintaining the ability to evolve into a global-scale architecture.

---

# Document Status

This technical stack defines the official engineering foundation for Atlas.
