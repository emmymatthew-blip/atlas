# Atlas Platform

# 03-domain-model.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Core Architecture

---

# 1. Purpose

This document defines the core entities and relationships that make up the Atlas platform.

The domain model establishes:

* What exists inside Atlas
* How different objects relate to each other
* How future features can be added without rebuilding the platform
* The foundation for database architecture and APIs

The central design decision:

> Everything discoverable in Atlas is represented as a Discovery Card.

---

# 2. Domain Philosophy

Traditional platforms separate information into different systems.

Examples:

```
Jobs Platform
Marketplace
Events Platform
Restaurant Directory
Property Website
Business Directory
```

Atlas takes a unified approach.

Everything represents an opportunity for discovery.

Therefore:

```
Restaurant Promotion
        |
        |
Apartment Listing
        |
        |
Job Opportunity
        |
        |
Event Announcement
        |
        |
Service Provider
        |
        |
Product Listing

        ↓

Discovery Card
```

---

# 3. Core Domain Entities

Atlas consists of the following primary entities:

```
User

Identity

Organization

Business

Place

Discovery Card

Category

Media

Contact Action

Interaction

Collection

Review

Notification

Verification

Promotion
```

---

# 4. User

## Definition

A User represents a person using Atlas.

A user can consume content, create content, manage businesses, or represent organizations.

---

## User Types

A single user account can have multiple roles.

Examples:

```
Consumer

Business Owner

Seller

Employer

Service Provider

Creator

Event Organizer

Property Agent

Organization Manager
```

---

## User Capabilities

A user can:

* Browse discoveries
* Create discovery cards
* Save content
* Follow entities
* Share content
* Review businesses
* Manage profiles
* Manage businesses
* Receive recommendations

---

# 5. Identity

## Definition

Identity represents authentication and account security.

Identity is separate from User information.

This allows future support for:

* Email login
* Phone login
* Google login
* Apple login
* Passkeys

---

## Identity Data

Examples:

```
Email

Phone Number

Authentication Provider

Password Hash

Verification Status

Last Login

Security Settings
```

---

# 6. Organization

## Definition

An Organization represents a formal entity operating on Atlas.

Examples:

* Company
* NGO
* Government Agency
* School
* Employer
* Brand

---

## Relationship

```
User

↓

Organization Member

↓

Organization
```

Multiple users can manage one organization.

---

# 7. Business

## Definition

A Business is a customer-facing organization profile.

Examples:

* Restaurant
* Shop
* Hotel
* Salon
* Pharmacy
* Freelancer
* Service Provider

---

## Business Profile Contains

```
Name

Description

Logo

Cover Image

Category

Location

Opening Hours

Contact Methods

Social Links

Verification Status

Reviews

Followers

Analytics
```

---

# 8. Place

## Definition

A Place represents a geographic location.

Places provide context for discovery.

---

## Place Hierarchy

```
World

 ↓

Country

 ↓

State / Province

 ↓

City

 ↓

District

 ↓

Neighborhood

 ↓

Street

 ↓

Building
```

---

## Place Uses

Places power:

* Location search
* Nearby discovery
* Trending locations
* Travel exploration
* City feeds

---

# 9. Discovery Card

## Definition

The Discovery Card is the primary content object in Atlas.

Everything users see in the feed is a Discovery Card.

---

## Examples

```
Restaurant Deal

Apartment Listing

Job Opening

Concert Event

Used Product

Business Announcement

Service Offer

Community Update
```

---

# Discovery Card Structure

Every card contains:

```
ID

Title

Description

Content Type

Category

Creator

Owner

Location

Media

Contact Actions

Tags

Price

Availability

Expiry

Status

Visibility

Created Date

Updated Date
```

---

# Discovery Card Lifecycle

```
Created

↓

Published

↓

Discovered

↓

Interacted With

↓

Expired / Archived
```

---

# 10. Content Type

Content Type defines what a Discovery Card represents.

Examples:

```
Business

Product

Service

Job

Event

Property

Deal

Announcement

Community

Experience
```

---

# 11. Category

## Definition

Categories organize discovery.

Categories are dynamic and managed through administration.

---

## Example Structure

```
Food

 ├── Restaurants

 ├── Cafes

 ├── Fast Food


Jobs

 ├── Technology

 ├── Healthcare

 ├── Finance


Property

 ├── Rent

 ├── Sale

 ├── Short Stay
```

---

# 12. Media

## Definition

Media represents visual content attached to Atlas objects.

---

## Supported Media

Initial:

```
Images

Videos
```

Future:

```
360 Images

Documents

Audio

Live Video
```

---

## Media Contains

```
URL

Type

Size

Dimensions

Duration

Thumbnail

Processing Status
```

---

# 13. Contact Action

## Definition

Contact Action defines how users interact with owners.

Atlas does not provide internal messaging initially.

---

## Supported Actions

```
WhatsApp

Phone

Email

Website

Booking Link

Directions

Application Link

External Platform
```

---

# 14. Interaction

## Definition

Interaction represents user activity.

---

## Examples

```
View

Like

Save

Share

Follow

Contact Click

Apply

Book

Purchase Intent
```

---

## Why Interactions Matter

Interactions power:

* Recommendations
* Analytics
* Ranking
* Personalization

---

# 15. Collection

## Definition

Collections allow users to organize discoveries.

Examples:

```
Restaurants To Try

Places To Visit

Jobs To Apply

Apartment Search

Business Ideas
```

---

# 16. Review

## Definition

Reviews represent trust signals.

Reviews can apply to:

* Businesses
* Services
* Products
* Experiences

---

## Review Contains

```
Rating

Comment

Author

Date

Verification Status
```

---

# 17. Verification

## Definition

Verification establishes trust.

---

## Verification Types

```
Identity Verified

Business Verified

Organization Verified

Location Verified
```

---

# 18. Promotion

## Definition

Promotion allows businesses and organizations to increase visibility.

---

## Promotion Types

```
Featured Discovery

Sponsored Card

Location Boost

Category Boost

Search Boost
```

All promotions must remain clearly identified.

---

# 19. Entity Relationship Overview

```
User

 |
 |
 +---- manages ---- Business

 |
 |
 +---- creates ---- Discovery Card

 |
 |
 +---- interacts ---- Discovery Card

 |
 |
 +---- follows ---- Business / Place / Category


Business

 |
 |
 +---- creates ---- Discovery Cards


Discovery Card

 |
 |
 +---- belongs to ---- Category

 |
 |
 +---- located at ---- Place

 |
 |
 +---- contains ---- Media

 |
 |
 +---- contains ---- Contact Actions
```

---

# 20. Extensibility Principle

New features should not create completely separate systems.

Example:

Future:

```
Scholarships

Investment Opportunities

Government Services

Travel Packages
```

should become new Discovery Card types.

The platform should grow through new capabilities, not new foundations.

---

# 21. Architectural Decision

## Decision

Discovery Card is the central domain object.

## Reason

A unified content model allows:

* One feed system
* One recommendation engine
* One search system
* One analytics system
* Faster feature expansion

---

# Document Status

This domain model defines the foundation of Atlas.

All future database schemas, APIs, and features must align with this model.
