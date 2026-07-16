# Atlas Platform

# 21-api-design.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Backend Architecture / API Specification

---

# 1. Purpose

This document defines the API architecture for Atlas.

The API layer connects:

* Web applications
* Mobile applications
* Backend services
* Third-party integrations
* AI systems

---

# 2. API Philosophy

The API should be:

* Predictable
* Secure
* Versioned
* Easy to consume
* Scalable
* Developer friendly

---

# 3. API Style

Initial architecture:

```text
REST API
```

Reason:

* Simple implementation
* Easy debugging
* Broad compatibility
* Strong tooling support

---

Future consideration:

```text
GraphQL

or

Hybrid API Architecture
```

for advanced discovery experiences.

---

# 4. API Base Structure

Example:

```text
/api/v1/
```

Versioning allows future changes without breaking clients.

---

# 5. API Domains

The API is organized by business capability.

```text
/api/v1

├── auth

├── users

├── discoveries

├── feed

├── search

├── businesses

├── marketplace

├── jobs

├── events

├── properties

├── locations

├── notifications

├── analytics
```

---

# 6. Authentication

Atlas uses token-based authentication.

Initial:

```text
Access Token

+

Refresh Token
```

---

Authentication supports:

* Email login
* Phone login
* Social login (future)

---

# 7. Authentication Endpoints

## Register User

```http
POST /api/v1/auth/register
```

Request:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Response:

```json
{
  "user": {},
  "tokens": {}
}
```

---

## Login

```http
POST /api/v1/auth/login
```

---

## Refresh Token

```http
POST /api/v1/auth/refresh
```

---

## Logout

```http
POST /api/v1/auth/logout
```

---

# 8. User API

## Get Current User

```http
GET /api/v1/users/me
```

---

## Update Profile

```http
PATCH /api/v1/users/me
```

---

## User Response Example

```json
{
  "id": "usr_123",
  "name": "John",
  "avatar": "image_url",
  "interests": [
    "food",
    "technology"
  ]
}
```

---

# 9. Discovery API

The Discovery API is the core Atlas API.

---

## Get Discoveries

```http
GET /api/v1/discoveries
```

Parameters:

```text
location

category

type

cursor

limit
```

---

Response:

```json
{
  "items": [
    {
      "id": "card_123",
      "type": "restaurant",
      "title": "New Coffee Shop",
      "media": [],
      "actions": []
    }
  ],
  "nextCursor": "abc123"
}
```

---

# 10. Feed API

## Get Personalized Feed

```http
GET /api/v1/feed
```

Parameters:

```text
feedType

location

cursor

limit
```

---

Example:

```text
/feed?type=for_you
```

---

Response:

```json
{
  "items": [],
  "nextCursor": ""
}
```

---

# 11. Feed Types

Supported:

```text
for_you

nearby

following

trending

latest
```

---

# 12. Search API

## Search Atlas

```http
GET /api/v1/search
```

Parameters:

```text
query

location

filters

type
```

---

Example:

```text
/search?q=restaurants+abuja
```

---

Response:

```json
{
  "results": [],
  "suggestions": []
}
```

---

# 13. Search Suggestions

```http
GET /api/v1/search/suggestions
```

Used for autocomplete.

---

# 14. Business API

## Create Business

```http
POST /api/v1/businesses
```

---

## Get Business

```http
GET /api/v1/businesses/:id
```

---

## Update Business

```http
PATCH /api/v1/businesses/:id
```

---

# 15. Business Content API

Businesses create Discovery Cards.

Example:

```http
POST /api/v1/businesses/:id/discoveries
```

---

# 16. Marketplace API

## Create Product Listing

```http
POST /api/v1/marketplace/products
```

---

## Get Products

```http
GET /api/v1/marketplace/products
```

---

Filters:

```text
category

price

condition

location
```

---

# 17. Jobs API

## Create Job

```http
POST /api/v1/jobs
```

---

## Search Jobs

```http
GET /api/v1/jobs
```

---

Filters:

```text
location

remote

salary

experience
```

---

# 18. Events API

## Create Event

```http
POST /api/v1/events
```

---

## Get Events

```http
GET /api/v1/events
```

---

Filters:

```text
date

location

category
```

---

# 19. Property API

## Create Property

```http
POST /api/v1/properties
```

---

## Search Properties

```http
GET /api/v1/properties
```

---

Filters:

```text
price

location

type

bedrooms
```

---

# 20. Location API

## Nearby Discoveries

```http
GET /api/v1/location/nearby
```

Parameters:

```text
latitude

longitude

radius
```

---

## Location Search

```http
GET /api/v1/location/search
```

---

# 21. Upload API

Media uploads should use direct storage uploads.

Flow:

```text
Client

↓

Request Upload URL

↓

Upload File

↓

Confirm Upload

↓

Process Media
```

---

Example:

```http
POST /api/v1/uploads/request
```

---

# 22. Pagination

All large collections use cursor pagination.

Avoid:

```text
?page=10
```

Preferred:

```text
?cursor=abc123
```

---

Reason:

Better for:

* Infinite feeds
* Real-time content
* Large datasets

---

# 23. Error Handling

Standard format:

```json
{
 "error": {
   "code": "INVALID_REQUEST",
   "message": "Location required"
 }
}
```

---

# 24. HTTP Status Codes

Use standard codes:

```text
200 Success

201 Created

400 Bad Request

401 Unauthorized

403 Forbidden

404 Not Found

409 Conflict

500 Server Error
```

---

# 25. API Security

Required:

* Authentication checks
* Permission validation
* Input validation
* Rate limiting
* Abuse prevention

---

# 26. API Logging

Track:

* Requests
* Errors
* Performance
* Security events

---

# 27. API Documentation

Use:

```text
OpenAPI / Swagger
```

Documentation must remain synchronized with implementation.

---

# 28. API Design Rule

The API should expose business capabilities, not database structures.

Bad:

```text
GET /tables/cards
```

Good:

```text
GET /discoveries
```

---

# 29. Future API Expansion

Possible:

* Partner APIs
* Business integrations
* AI agents
* Third-party discovery apps

---

# 30. API Principle

The Atlas API should make the platform easy to extend without rewriting the foundation.

---

# Document Status

This API design defines how all Atlas applications communicate with the platform.
