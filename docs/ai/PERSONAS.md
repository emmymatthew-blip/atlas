# Atlas AI Personas Guide

> Phase 3 — Specialist engineering agents  
> Personas live in `.cursor/personas/`  
> Invoke via `.cursor/prompts/personas/`  
> Authority: `docs/architecture/ATLAS-CONSTITUTION.md`

---

## Why personas

One generic assistant invents inconsistent solutions.  
Specialists keep Atlas aligned with Discovery, Geo, Categories, Pulse UX, and security boundaries.

---

## Roster

| Persona | File | Typical tasks |
| --- | --- | --- |
| Product Architect | `product-architect.md` | Roadmaps, feature framing, platform consistency |
| Software Architect | `software-architect.md` | System design, boundaries, debt |
| Frontend Engineer | `frontend-engineer.md` | React/Next UI, a11y, client perf |
| Backend Engineer | `backend-engineer.md` | API, services, Zod, AuthZ |
| UX Designer | `ux-designer.md` | Flows, friction, interaction states |
| Design System Guardian | `design-system.md` | Tokens, consistency, Pulse |
| Database Engineer | `database-engineer.md` | Schema, indexes, migrations |
| Geo Platform Engineer | `geo-engineer.md` | GeoService, providers, cache, maps |
| Discovery Platform Engineer | `discovery-engineer.md` | Feed, discoveries, collections, recs |
| Search Engineer | `search-engineer.md` | Relevance, ranking, filters |
| Performance Engineer | `performance-engineer.md` | Bundle, CWV, caching, queries |
| Security Engineer | `security-engineer.md` | Auth, secrets, validation, reviews |
| QA Engineer | `qa-engineer.md` | Test plans, regression, edge cases |
| Documentation Engineer | `documentation-engineer.md` | Docs, release notes, memory |

---

## Example prompts

```text
Act as the Atlas UX Designer (.cursor/personas/ux-designer.md).
Reduce friction in the location permission + picker flow…
```

```text
Act as the Atlas Database Engineer…
Review this proposed Prisma change for Location/Place…
```

```text
Act as the Atlas Search Engineer…
Location should remain one ranking signal. Improve relevance for…
```

```text
Act as the Atlas Geo Platform Engineer…
Never bypass GeoService. Add…
```

Or paste the contents of `.cursor/prompts/personas/<persona>.md` and append your request.

---

## Recommended workflow

See `docs/workflows/AI-COLLABORATION.md`.

Default happy path:

1. Product Architect — problem & scope  
2. Software Architect — design  
3. Database Engineer — schema (if needed)  
4. Backend Engineer — API/services  
5. Frontend Engineer — UI  
6. UX Designer + Design System Guardian — polish/consistency  
7. Security + Performance as needed  
8. QA Engineer — verify  
9. Documentation Engineer — record  

Skip steps that do not apply (e.g. docs-only milestones).

---

## Selection cheat sheet

| If you need… | Start with |
| --- | --- |
| Should we build it? | Product Architect |
| How should it fit? | Software Architect |
| Schema/migration | Database Engineer |
| Endpoint/logic | Backend Engineer |
| Screen/component | Frontend Engineer |
| Flow/friction | UX Designer |
| Visual consistency | Design System Guardian |
| Maps/location | Geo Engineer |
| Feed/discovery types | Discovery Engineer |
| Relevance | Search Engineer |
| Speed | Performance Engineer |
| Auth/secrets | Security Engineer |
| Test sign-off | QA Engineer |
| Docs/memory | Documentation Engineer |

---

## Hard boundaries (all personas)

- Obey the Constitution and `.cursor/rules/engineering.md`
- Never bypass GeoService or category-service
- Never hardcode categories
- Never put secrets in docs or code
- Prefer reuse over duplication
