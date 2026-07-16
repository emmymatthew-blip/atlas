# Atlas Platform

# 48-api-architecture.md

> **Project Codename:** Atlas
> **Version:** 1.0.0
> **Status:** Development Specification
> **Category:** Backend API Architecture

---

# 1. Purpose

This document defines the Atlas API architecture.

It covers:

* API structure
* Authentication
* Endpoints
* Data flow
* Validation
* Error handling
* Security

---

# 2. API Philosophy

The API layer exists to:

* Protect data
* Apply business rules
* Provide consistent access
* Enable future applications

---

# 3. API Architecture

Atlas uses:

```text id="q7m3vx"

Frontend

↓

API Layer

↓

Service Layer

↓

Supabase / Database

```

---

# 4. API Technology

Initial:

```text id="x5m8qa"

Next.js Route Handlers

+

Server Actions

```

---

Future:

Dedicated backend services if required.

---

# 5. API Structure

Routes:

```text id="m8q2px"

app/api/

├── auth

├── users

├── discoveries

├── businesses

├── products

├── events

├── jobs

├── properties

├── search

├── notifications

└── analytics

```

---

# 6. API Versioning

Use versioning from the beginning.

Example:

```text id="v4m7qx"

api/v1/discoveries

```

---

Future:

```text id="p6m8qa"

api/v2/discoveries

```

---

# 7. Authentication Flow

Atlas uses:

```text id="x9m3kv"

Supabase Auth

```

Flow:

```text id="k5m8qx"

User Login

↓

Supabase Auth

↓

Session Token

↓

API Request

↓

Permission Check

```

---

# 8. Authorization

Every protected action checks:

* User identity
* User role
* Ownership

---

Example:

User edits business:

```text id="q8m4px"

Is logged in?

↓

Owns business?

↓

Allow update

```

---

# 9. API Response Format

Standard format:

Success:

```json
{
  "success": true,
  "data": {}
}
```

---

Error:

```json
{
  "success": false,
  "error": {
    "message": "",
    "code": ""
  }
}
```

---

# 10. Error Codes

Examples:

```text id="m7q3vx"

AUTH_REQUIRED

PERMISSION_DENIED

VALIDATION_ERROR

NOT_FOUND

SERVER_ERROR

```

---

# 11. Validation Layer

Every input must be validated.

Use:

```text id="x4m8qp"

Zod

```

---

Validate:

* Forms
* API payloads
* Query parameters

---

# 12. Service Layer

Business logic belongs here.

Example:

```text id="w6m9qx"

API Route

↓

Discovery Service

↓

Database

```

---

Avoid:

Putting complex logic inside routes.

---

# 13. User APIs

---

## Get Current User

```text id="p5m8qa"

GET /api/v1/users/me

```

---

## Update Profile

```text id="k8m3vx"

PATCH /api/v1/users/me

```

---

# 14. Discovery APIs

---

## Get Feed

```text id="m6q8px"

GET /api/v1/discoveries/feed

```

Query:

```text id="x7m2qa"

cursor

category

location

limit

```

---

## Create Discovery

```text id="q9m4vx"

POST /api/v1/discoveries

```

---

## Get Discovery

```text id="r5m8qx"

GET /api/v1/discoveries/:id

```

---

# 15. Business APIs

---

## Create Business

```text id="v8m3qa"

POST /api/v1/businesses

```

---

## Get Business

```text id="m4q7vx"

GET /api/v1/businesses/:id

```

---

## Update Business

```text id="x8m5qp"

PATCH /api/v1/businesses/:id

```

---

# 16. Product APIs

---

Create:

```text id="p7m2qx"

POST /api/v1/products

```

---

Get:

```text id="q6m8vx"

GET /api/v1/products/:id

```

---

# 17. Event APIs

Create:

```text id="m9q4vx"

POST /api/v1/events

```

---

List:

```text id="x3m8qa"

GET /api/v1/events

```

---

# 18. Search API

Endpoint:

```text id="v5m7qx"

GET /api/v1/search

```

Parameters:

```text id="k8m4qa"

query

category

location

type

```

---

# 19. Interaction APIs

Track:

* Views
* Saves
* Shares
* Contacts

---

Example:

```text id="m5q9vx"

POST /api/v1/interactions

```

---

# 20. Notification APIs

Get notifications:

```text id="q4m8px"

GET /api/v1/notifications

```

---

Mark read:

```text id="z7m3qx"

PATCH /api/v1/notifications/:id

```

---

# 21. Media APIs

Upload flow:

```text id="x6m8qa"

Request Upload

↓

Generate Secure URL

↓

Upload File

↓

Save Reference

```

---

# 22. Pagination Strategy

Use cursor pagination.

Example:

```text id="p8m4vx"

GET /feed?cursor=abc123

```

---

Avoid:

Large offset pagination.

---

# 23. Rate Limiting

Protect:

* Authentication
* Uploads
* Search
* Creation endpoints

---

# 24. API Security

Required:

* Authentication checks
* Input validation
* Permission checks
* Secure file handling

---

# 25. Logging

Track:

* Errors
* Slow requests
* Failed actions

---

# 26. API Testing

Required tests:

* Authentication
* Permissions
* Validation
* Business logic

---

# 27. Future API Expansion

Potential:

* Mobile apps
* Partner integrations
* Business APIs
* Developer platform

---

# 28. API Principle

APIs should represent Atlas capabilities, not database tables.

---

Bad:

```text id="r6m8qx"

GET /tables/businesses

```

---

Good:

```text id="m3q9vx"

GET /businesses/discover

```

---

# Document Status

This API architecture defines how Atlas services communicate securely and consistently.
