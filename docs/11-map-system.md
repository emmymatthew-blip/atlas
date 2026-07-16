# Atlas Platform

# 11-map-system.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Location Architecture

---

# 1. Purpose

This document defines the Atlas Map System.

The Map System provides geographical context for discovery.

It enables users to:

* Discover opportunities by location
* Explore cities and places
* Understand what is happening in an area
* Find nearby businesses and services
* Plan future visits
* Switch between locations

---

# 2. Map Philosophy

Atlas is not a navigation application.

Maps are not the destination.

Maps are a discovery interface.

---

Traditional map:

```text
Find Place

↓

Get Directions
```

Atlas:

```text
Explore Location

↓

Discover Opportunities

↓

Take Action
```

---

# 3. Location Principle

## Location Aware, Not Location Limited

Location improves relevance but should never restrict discovery.

A user can explore:

* Current location
* Another city
* Another country
* Future travel destinations
* Saved locations

---

# 4. Location Hierarchy

Atlas uses a geographic hierarchy.

```text
World

↓

Country

↓

Region / State

↓

City

↓

District

↓

Neighborhood

↓

Street

↓

Place
```

---

# 5. Location Entity

A Location contains:

```text
Location ID

Name

Type

Coordinates

Parent Location

Boundary

Timezone

Metadata
```

---

# 6. User Location Context

Every user has a location context.

This is not necessarily their permanent location.

Examples:

Current:

Abuja

Exploring:

London

Planning:

Dubai

---

# 7. Location Sources

Atlas receives location from:

## Device Location

GPS.

Used when permission is granted.

---

## User Selection

Manual location selection.

---

## Search Intent

Example:

"Restaurants in Paris"

---

## Saved Locations

Places users frequently explore.

---

# 8. Location Permission Flow

```text
User Opens App

↓

Request Location Permission

↓

Accept

↓

Determine Area

↓

Create Location Context

↓

Personalize Discovery
```

---

# 9. Location Privacy

Atlas must respect user control.

Users can:

* Disable location
* Change location manually
* Delete location history
* Control precision

---

# 10. Map Views

Atlas supports different map experiences.

---

# 10.1 Discovery Map

Shows opportunities around a location.

Example:

```text
Restaurant Deals

Jobs

Events

Services

Businesses
```

---

# 10.2 Business Map

Shows businesses and places.

---

# 10.3 Event Map

Shows activities happening geographically.

---

# 10.4 Travel Map

Exploration mode.

Example:

A user planning a trip.

---

# 11. Map + Feed Relationship

The map and feed are connected.

Users can switch:

```text
Feed View

⇄

Map View
```

---

Example:

Feed:

"New restaurant opened."

Tap:

"View on Map."

---

Map:

"Show me everything around this area."

Switch:

"View Feed."

---

# 12. Map Discovery Cards

Map markers represent Discovery Cards.

Examples:

Restaurant:

🍔

Event:

🎵

Property:

🏠

Job:

💼

Service:

🔧

---

# 13. Marker Clustering

Large cities may contain thousands of discoveries.

The map must support clustering.

Example:

Zoomed out:

```text
Food 200

Jobs 500

Events 80
```

Zoom in:

Individual cards appear.

---

# 14. Geospatial Search

Users can search:

"Within 5km"

"Near this area"

"Closest restaurants"

"Businesses in this neighborhood"

---

# 15. Nearby Calculation

Nearby ranking considers:

* Distance
* Travel time
* Relevance
* Availability

Distance alone is insufficient.

---

Example:

A restaurant 2km away may be less relevant than one 5km away with better availability.

---

# 16. Moving User Intelligence

Atlas should handle users changing locations.

Example:

User travels:

```text
Morning:

Wuse


Afternoon:

Garki


Evening:

Maitama
```

The system updates discovery context.

---

# 17. Location Change Detection

Location updates should not happen every second.

Use intelligent thresholds.

Signals:

* Significant movement
* Time elapsed
* Activity change
* App usage

---

Example:

Moving 500 meters:

No major update.

Moving 20km:

Update location context.

---

# 18. Place Pages

Every important location can have a discovery page.

Examples:

```text
London

↓

Events

Restaurants

Businesses

Jobs

Properties

Trending
```

---

# 19. City Feed

Every major place has its own feed.

Example:

"Abuja Today"

Contains:

* New businesses
* Events
* Deals
* Jobs
* Community updates

---

# 20. Location Following

Users can follow places.

Examples:

Follow:

* Lagos
* Toronto
* London

Receive:

* Updates
* Trends
* Opportunities

---

# 21. Geospatial Technology

Recommended foundation:

Database:

PostgreSQL + PostGIS

Purpose:

* Coordinates
* Distance calculations
* Geographic queries

---

Search layer:

OpenSearch / Elasticsearch

Purpose:

* Location-aware search
* Ranking

---

Maps:

Initial:

Google Maps Platform

Future:

Support multiple providers.

---

# 22. Location-Based Recommendations

Location influences:

* Feed
* Search
* Notifications
* Trending
* Recommendations

---

Example:

A user interested in restaurants:

Current:

Abuja

Shows:

Abuja restaurants.

Exploring:

Lagos

Shows:

Lagos restaurants.

---

# 23. Map Performance Requirements

Requirements:

* Fast loading
* Marker optimization
* Lazy loading
* Offline-friendly caching where possible
* Battery awareness

---

# 24. Map Success Metrics

Measure:

* Map views
* Location searches
* Discovery from map
* Directions clicks
* Business visits
* Saved places

---

# 25. Map Principle

The Atlas Map should answer:

> "What opportunities exist here?"

Not only:

> "Where is this?"

---

# Document Status

The Map System provides geographical intelligence for Atlas.

It connects places, people, businesses, and opportunities into a location-aware discovery ecosystem.
