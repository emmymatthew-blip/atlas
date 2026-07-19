# Atlas Platform

# 19-design-system.md

> **Project Codename:** Atlas
> **Document Version:** 1.0.0
> **Status:** Draft (superseded for implementation)
> **Category:** Product Design Architecture
>
> **Canonical guidelines:** [ATLAS-DESIGN-SYSTEM.md](./ATLAS-DESIGN-SYSTEM.md) (Atlas Pulse — dark-first)  
> **Status:** [IMPLEMENTATION-STATUS.md](./IMPLEMENTATION-STATUS.md)  
> **Audit:** [UI-UX-AUDIT.md](./UI-UX-AUDIT.md)

---

# 1. Purpose

This document defines the Atlas Design System.

The Design System provides:

* Visual identity
* UI standards
* Component rules
* Interaction patterns
* Accessibility requirements
* Responsive behavior

The goal is to create a consistent, premium, and scalable user experience.

---

# 2. Design Philosophy

Atlas should feel:

* Intelligent
* Modern
* Fast
* Trustworthy
* Premium
* Simple

---

The interface should not feel like:

* A classifieds website
* A directory
* A government portal
* A traditional marketplace

---

# 3. Core Design Principle

## Content First

The interface should support discovery.

UI elements should never compete with the content.

Priority:

```text id="v0x8pg"
Discovery Content

↓

Actions

↓

Navigation

↓

Secondary Information
```

---

# 4. Design Inspiration

Atlas combines:

## TikTok

For:

* Discovery feed
* Vertical consumption
* Personalization

---

## Instagram

For:

* Visual storytelling
* Profiles
* Social interactions

---

## Google Maps

For:

* Location intelligence

---

## Airbnb

For:

* Trust
* Listings
* Experiences

---

## LinkedIn

For:

* Professional opportunities

---

# 5. Brand Personality

Atlas should communicate:

## Intelligence

The platform understands context.

---

## Exploration

The world is discoverable.

---

## Trust

Information is reliable.

---

## Opportunity

Something valuable is always available.

---

# 6. Color System

The color system should support:

* Light mode
* Dark mode
* Brand recognition
* Accessibility

---

## Primary Brand Color

Used for:

* Main actions
* Highlights
* Brand identity

---

## Neutral Colors

Used for:

* Backgrounds
* Text
* Cards
* Borders

---

## Semantic Colors

Used for:

Success:

Completed actions.

Warning:

Important attention.

Error:

Problems.

Information:

Helpful guidance.

---

# 7. Typography

Typography should prioritize readability.

---

## Font Characteristics

Requirements:

* Modern
* Clean
* Highly readable
* Good mobile rendering

---

## Type Hierarchy

```text id="h6c5ph"
Display

Heading

Subheading

Body

Caption

Label
```

---

# 8. Spacing System

Use a consistent spacing scale.

Example:

```text id="ap6n9y"
4px

8px

12px

16px

24px

32px

48px

64px
```

---

# 9. Layout Principles

Atlas is mobile-first.

---

Primary rules:

* Comfortable spacing
* Large touch targets
* Minimal clutter
* Strong visual hierarchy

---

# 10. Mobile Navigation

Primary navigation:

```text id="4wq7u0"
Discover

Search

Create

Activity

Profile
```

---

Requirements:

* Thumb friendly
* Persistent
* Simple

---

# 11. Discovery Card Design

The Discovery Card is the main UI object.

---

Structure:

```text id="ukm9fk"
Media

↓

Context

↓

Title

↓

Description

↓

Actions
```

---

# 12. Media Rules

Media should dominate discovery.

Supported:

* Images
* Video

---

Requirements:

* Fast loading
* Responsive
* High quality
* Optimized sizes

---

# 13. Card Actions

Primary action:

Large and obvious.

Examples:

Restaurant:

"WhatsApp"

Job:

"Apply"

Property:

"Contact"

---

Secondary actions:

* Save
* Share
* More

---

# 14. Buttons

Button hierarchy:

---

## Primary Button

Main action.

Example:

Create Listing

---

## Secondary Button

Supporting action.

Example:

Save

---

## Ghost Button

Low emphasis.

Example:

Cancel

---

# 15. Forms

Forms should be:

* Short
* Adaptive
* Easy to complete

---

Rules:

Avoid:

Long forms.

Prefer:

Progressive information collection.

---

# 16. Search Design

Search should feel intelligent.

Components:

* Search bar
* Suggestions
* Filters
* Results
* Map toggle

---

# 17. Profile Design

Profiles should communicate trust quickly.

Priority:

```text id="a6d9vu"
Identity

↓

Trust

↓

Content

↓

Actions
```

---

# 18. Business Profile Design

Business pages emphasize:

* Brand identity
* Products
* Discoveries
* Contact

---

# 19. Map UI Design

Maps should enhance discovery.

Avoid:

Overloaded markers.

Prefer:

* Clustering
* Categories
* Clean information cards

---

# 20. Motion Design

Motion should communicate.

Use:

* Smooth transitions
* Loading feedback
* Card animations

Avoid:

* Excessive animation
* Distractions

---

# 21. Feed Interaction

Vertical feed:

Requirements:

* Smooth scrolling
* Gesture friendly
* Instant response

---

Video behavior:

* Auto play visible content
* Pause hidden content
* Respect user settings

---

# 22. Loading States

Never show blank screens.

Use:

* Skeleton loaders
* Progressive rendering
* Optimistic updates

---

# 23. Empty States

Empty states should guide users.

Bad:

"No results."

Better:

"No restaurants found here. Try expanding your location."

---

# 24. Error States

Errors should be:

* Clear
* Helpful
* Actionable

---

# 25. Accessibility

Atlas follows accessibility standards.

Requirements:

* Proper contrast
* Screen reader support
* Keyboard navigation
* Reduced motion option
* Large touch targets

---

# 26. Responsive Design

Primary:

Mobile.

Secondary:

Tablet.

Desktop:

Enhanced management experiences.

---

# 27. Component Library

Core components:

```text id="q0z3na"
Button

Input

Card

DiscoveryCard

MediaViewer

Avatar

Badge

Modal

Sheet

Filter

SearchBar

MapCard

ProfileHeader

Navigation
```

---

# 28. Component Rules

Components must be:

* Reusable
* Configurable
* Accessible
* Tested

---

# 29. Frontend Architecture Alignment

Design components should map to product concepts.

Example:

```text id="d7j1rf"
Discovery Card

↓

DiscoveryCard Component

↓

Reusable across:

Jobs

Products

Events

Properties

Services
```

---

# 30. Design Quality Standard

Every screen should pass:

## Clarity

Can users understand it immediately?

---

## Beauty

Does it feel premium?

---

## Speed

Does it feel instant?

---

## Trust

Does it feel reliable?

---

# 31. Design Principle

Atlas should feel like:

> "A window into everything worth discovering."

---

# Document Status

This Design System defines the visual foundation of Atlas.

All frontend development should follow these standards.
