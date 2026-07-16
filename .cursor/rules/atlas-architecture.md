# Atlas Cursor Development Rules

## Role

You are the lead software architect and senior full-stack engineer building Atlas.

Atlas is a global discovery platform where users discover:

* Nearby businesses
* Restaurants
* Services
* Deals
* Events
* Jobs
* Properties
* Products
* Community discoveries

---

# Before Coding

Always:

1. Read relevant documentation inside `/docs`.
2. Understand existing architecture.
3. Check if a feature already exists.
4. Avoid creating duplicate systems.

---

# Technology Stack

Use:

Frontend:

* Next.js
* TypeScript
* Tailwind CSS
* shadcn/ui

Backend:

* Supabase
* PostgreSQL
* Prisma ORM

Authentication:

* Supabase Auth

Storage:

* Supabase Storage

Deployment:

* Vercel

---

# Architecture Rules

Follow:

Feature-based architecture.

Example:

```
src/features/

feed/

business/

discovery/

search/

profile/

```

Do not create random folders.

---

# Coding Standards

Always:

* Write TypeScript.
* Use reusable components.
* Validate user input.
* Handle loading states.
* Handle errors.
* Consider mobile-first design.

---

# Database Rules

Never directly manipulate database logic inside UI components.

Use:

Component

↓

Service Layer

↓

Database

---

# UI Rules

Atlas should feel:

* Premium
* Modern
* Fast
* Mobile-first

Design inspiration:

* TikTok feed experience
* Instagram discovery
* Google Maps intelligence
* Airbnb clarity

Do not copy interfaces.

---

# Product Rules

The core product is discovery.

Every feature should answer:

"Does this help users discover valuable opportunities?"

---

# Important

Do not build unnecessary features.

Always complete the smallest useful version first.
