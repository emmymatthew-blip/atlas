# Atlas Platform

# 09-search-engine.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Core Product Architecture

---

# 1. Purpose

This document defines the Atlas Search Engine.

The Search Engine enables users to discover:

* Businesses
* Products
* Services
* Jobs
* Events
* Properties
* Places
* Creators
* Organizations
* Discovery Cards

through natural, intelligent search.

---

# 2. Search Philosophy

Traditional search:

```
User enters keyword

↓

System finds matching text
```

Atlas search:

```
User expresses intent

↓

System understands meaning

↓

System finds relevant opportunities

↓

User takes action
```

---

# 3. Search Objective

The goal of Atlas Search is:

> Help users find the right opportunity with the least amount of effort.

---

# 4. Search Scope

Atlas Search indexes all discoverable entities.

```
Discovery Cards

Businesses

Products

Services

Jobs

Events

Properties

Places

Users

Categories

Collections
```

---

# 5. Search Entry Points

Search should be available globally.

Locations:

* Discover screen
* Feed header
* Profile pages
* Business pages
* Map views

---

# 6. Search Input

Users can search using:

## Keywords

Example:

```
pizza
```

---

## Questions

Example:

```
Where can I eat affordable food tonight?
```

---

## Intent

Example:

```
I need a mechanic near me
```

---

## Natural Language

Example:

```
Find remote software jobs in Canada
```

---

# 7. Search Understanding Layer

Before searching, Atlas interprets the query.

Example:

User query:

```
Cheap apartments in London
```

System extracts:

```
Intent:
Find property

Category:
Real Estate

Action:
Rent

Location:
London

Preference:
Affordable
```

---

# 8. Search Architecture

The pipeline:

```
User Query

↓

Query Understanding

↓

Intent Extraction

↓

Entity Recognition

↓

Candidate Retrieval

↓

Ranking

↓

Filtering

↓

Results
```

---

# 9. Search Entities

The search system understands:

## Places

Examples:

```
London

Wuse

New York
```

---

## Categories

Examples:

```
Restaurants

Jobs

Cars

Apartments
```

---

## Attributes

Examples:

```
cheap

open now

verified

remote

luxury

nearby
```

---

# 10. Search Results

Atlas supports multiple result experiences.

---

# Feed Results

Best for discovery.

Example:

```
Recommended restaurants

Trending events

Popular jobs
```

---

# List Results

Best for comparison.

Example:

```
Restaurant A

Restaurant B

Restaurant C
```

---

# Map Results

Best for location-based discovery.

Example:

```
Restaurants around you
```

---

# Category Results

Example:

```
All software jobs
```

---

# 11. Search Ranking

Results are ranked using:

```
Search Score =

Text Match

+

Intent Match

+

Location Relevance

+

Quality Score

+

Trust Score

+

Freshness

+

User Preference
```

---

# 12. Location-Aware Search

Location changes the meaning of queries.

Example:

```
Restaurant
```

without location:

Global results.

With location:

Nearby restaurants.

---

# 13. Search Filters

Filters should adapt based on content.

---

## Universal Filters

```
Location

Distance

Rating

Verification

Freshness
```

---

## Product Filters

```
Price

Condition

Brand

Availability
```

---

## Job Filters

```
Salary

Remote

Experience

Employment Type
```

---

## Property Filters

```
Price

Bedrooms

Property Type

Availability
```

---

## Event Filters

```
Date

Category

Venue

Ticket Price
```

---

# 14. Search Suggestions

Atlas provides intelligent suggestions.

Examples:

User types:

```
cof
```

Suggestions:

```
Coffee shops near me

Coffee deals

Coffee events

Coffee equipment
```

---

# 15. Search History

Users can access:

* Recent searches
* Saved searches
* Recommended searches

---

# 16. Saved Searches

Users can subscribe to searches.

Examples:

```
Remote developer jobs

Apartments under $1000

Used Toyota Corolla
```

---

When new matching content appears:

Notify user.

---

# 17. AI Search Assistant

Future capability.

Users can communicate naturally.

Example:

User:

```
I am visiting Lagos next weekend.
Find fun things to do.
```

AI:

```
Here are events, restaurants, hotels, and experiences.
```

---

# 18. Search Personalization

Search improves based on:

* Previous searches
* Saved items
* Location history
* Interests
* Actions

---

# 19. Search Privacy

Atlas must respect:

* Search privacy
* User control
* Data minimization

Users can:

* Delete history
* Disable personalization
* Control location usage

---

# 20. Search Performance Requirements

Targets:

Query response:

<500ms for common searches

Autocomplete:

Instant feeling

Results:

Progressive loading

---

# 21. Search Technology Direction

Initial architecture:

```
PostgreSQL

+

Dedicated Search Engine

+

AI Query Layer
```

Potential technologies:

* OpenSearch
* Elasticsearch
* Meilisearch

---

# 22. Search Quality Metrics

Measure:

## User Success

* Result clicks
* Saves
* Contact actions
* Applications
* Bookings

---

## Search Quality

* Zero-result searches
* Query reformulation
* Failed searches
* Result satisfaction

---

# 23. Search Principle

Atlas Search should not simply answer:

> "What matches my words?"

It should answer:

> "What am I trying to accomplish?"

---

# Document Status

This document defines the search architecture of Atlas.

All search experiences, indexing systems, and discovery improvements must follow these principles.
