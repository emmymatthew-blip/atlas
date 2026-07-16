# Atlas Platform

# 15-events.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft
> **Category:** Events Architecture

---

# 1. Purpose

This document defines the Atlas Events System.

The Events System enables users to discover, create, promote, and engage with events.

It supports:

* Entertainment events
* Business events
* Community events
* Educational events
* Religious events
* Professional events
* Local activities

---

# 2. Event Philosophy

Events are opportunities that exist within a specific time window.

The value of an event depends on:

* When it happens
* Where it happens
* Who it is for
* Why someone should attend

---

# 3. Event Definition

An Event is a specialized Discovery Card representing a scheduled activity.

Examples:

* Concert
* Conference
* Workshop
* Football match
* Festival
* Meetup
* Training
* Exhibition
* Community gathering

---

# 4. Event Types

## Entertainment

Examples:

* Concerts
* Shows
* Festivals
* Nightlife

---

## Business

Examples:

* Conferences
* Networking
* Product launches
* Trade shows

---

## Education

Examples:

* Workshops
* Classes
* Seminars
* Training

---

## Community

Examples:

* Local meetings
* Volunteer events
* Public programs

---

## Religious

Examples:

* Services
* Conferences
* Gatherings

---

## Sports

Examples:

* Matches
* Tournaments
* Fitness events

---

# 5. Event Card Structure

Event cards contain:

```text id="f2qg7n"
Title

Cover Media

Description

Category

Organizer

Date

Time

Location

Contact

Ticket Information

Status
```

---

# 6. Event Creation Flow

```text id="z6ow5r"
Create

↓

Create Event

↓

Event Information

↓

Date & Time

↓

Location

↓

Media

↓

Contact / Ticket Link

↓

Publish
```

---

# 7. Required Event Information

Every event requires:

```text id="q3g9cm"
Event Name

Description

Date

Time

Location

Organizer

Contact Method
```

---

# 8. Optional Information

Examples:

```text id="m1q0hz"
Ticket Price

Registration Link

Guest Speakers

Schedule

Sponsors

Age Restrictions

Capacity
```

---

# 9. Event Organizer

Events belong to organizers.

Organizer types:

```text id="5f5g6v"
Business

Organization

Creator

Community Group

Individual
```

---

# 10. Organizer Profile

Organizer profiles include:

```text id="1h4j7v"
Name

Description

Verification

Past Events

Followers

Contact Methods
```

---

# 11. Event Discovery

Events appear through:

* For You feed
* Nearby feed
* Search
* City pages
* Categories
* Following feed

---

# 12. Event Ranking

Events are ranked by:

```text id="t9x6fj"
User Interest

Location

Date Proximity

Popularity

Organizer Trust

Freshness
```

---

# 13. Time Intelligence

Events require special ranking logic.

Example:

An event happening tomorrow should become more visible.

An event happening six months later should not dominate.

---

Ranking considers:

```text id="7x5p3j"
Days Until Event

User Interest

Location

Engagement
```

---

# 14. Event Lifecycle

```text id="p1x8zk"
Draft

↓

Published

↓

Upcoming

↓

Live

↓

Completed

↓

Archived
```

---

# 15. Event Reminders

Users can save events.

Saved events create reminders.

Examples:

* One week before
* One day before
* One hour before

---

# 16. Calendar Integration

Future support:

* Google Calendar
* Apple Calendar
* Outlook Calendar

---

# 17. Event Location

Events require geographic context.

Information:

```text id="7x0f4c"
Venue

Address

Coordinates

Directions

Nearby Places
```

---

# 18. Event + Map Integration

Users can explore:

"Events happening here."

Map shows:

* Events today
* Events this weekend
* Popular venues

---

# 19. Event Sharing

Events should be easy to share.

Share targets:

* WhatsApp
* Social media
* Link sharing

---

# 20. Event Following

Users can follow:

* Organizers
* Venues
* Event categories

---

# 21. Event Engagement

Users can:

* Save
* Share
* Follow organizer
* Contact organizer
* Register externally

---

# 22. Ticketing Strategy

Initial approach:

Atlas does not process tickets.

Events use:

* External ticket links
* WhatsApp registration
* Organizer contact

---

Future:

Possible features:

* Ticket sales
* QR codes
* Check-in
* Attendance management

---

# 23. Event Promotion

Organizers can promote events.

Promotion options:

```text id="c0h6k7"
Featured Event

Location Boost

Category Boost

Audience Targeting
```

---

# 24. Event Analytics

Organizers see:

```text id="j8o6mw"
Views

Saves

Shares

Clicks

Registrations

Traffic Sources
```

---

# 25. Event Safety

Systems:

* Organizer verification
* Fraud prevention
* Reporting
* Content moderation

---

# 26. Event Growth Loop

```text id="2d1j8s"
Organizer Creates Event

↓

People Discover Event

↓

People Save / Share

↓

Attendance Increases

↓

More Organizers Join
```

---

# 27. Daily Engagement Role

Events create recurring reasons to open Atlas.

Examples:

"What's happening today?"

"What is happening this weekend?"

"What's new in my city?"

---

# 28. Future Event Intelligence

AI features:

"Find something fun tonight."

"Plan my weekend."

"Events matching my interests."

"Create an itinerary."

---

# 29. Event Success Metrics

Measure:

* Events created
* Event views
* Saves
* Shares
* Registrations
* Organizer retention

---

# 30. Event Principle

Atlas Events should answer:

> "What meaningful experiences can I discover and participate in?"

---

# Document Status

The Events System provides Atlas with time-sensitive discovery and creates strong recurring engagement opportunities.
