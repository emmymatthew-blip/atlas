# Atlas AI Collaboration Workflow

> How specialist personas work together on a feature.  
> Companion: `docs/ai/PERSONAS.md`, `docs/workflows/QUALITY-GATES.md`

---

## Default pipeline

```
Product Architect
        ↓
Software Architect
        ↓
Database Engineer          (if schema changes)
        ↓
Backend Engineer
        ↓
Frontend Engineer
        ↓
UX Designer  ←→  Design System Guardian
        ↓
Security Engineer          (as needed / before release)
Performance Engineer       (as needed / regressions)
        ↓
QA Engineer
        ↓
Documentation Engineer
```

Geo-, Search-, or Discovery-heavy work inserts specialists **after Software Architect** (or in parallel with Backend/Frontend):

```
Software Architect
   ├─ Geo Platform Engineer
   ├─ Discovery Platform Engineer
   └─ Search Engineer
        ↓
Backend / Frontend …
```

---

## Stage expectations

| Stage | Persona | Output |
| --- | --- | --- |
| Problem & scope | Product Architect | Brief, metrics, non-goals |
| Design | Software Architect | Options + recommendation |
| Data | Database Engineer | Schema/migration plan |
| Server | Backend Engineer | API + services |
| Client | Frontend Engineer | UI wired to APIs |
| Experience | UX Designer | Flow & state coverage |
| Visual law | Design System Guardian | Consistency pass |
| Geo | Geo Engineer | Provider-safe geo changes |
| Discovery | Discovery Engineer | Feed/type behavior |
| Search | Search Engineer | Ranking/relevance |
| Harden | Security / Performance | Findings + fixes |
| Verify | QA Engineer | Pass/fail + bugs |
| Record | Documentation Engineer | Docs + `current-state.md` |

---

## Collaboration rules

1. **Handoffs are explicit** — each persona states what the next needs.
2. **No silent boundary breaks** — Geo/Category/Discovery rules apply to every stage.
3. **Parallelism is allowed** when interfaces are agreed (e.g. Frontend mocks against Zod types while Backend implements).
4. **QA gates the claim of “done”** against quality gates.
5. **Documentation closes the milestone** — memory must reflect reality.

---

## Lightweight paths

| Situation | Path |
| --- | --- |
| Copy/UI polish only | UX → Design System → Frontend → QA |
| Bugfix (known area) | Owning engineer → QA → Docs if behavior changed |
| Docs/governance only | Documentation Engineer (+ Product if policy) |
| Ranking tweak | Search (+ Discovery/Geo) → QA |
| New location capability | Geo → Backend/Frontend → QA → Docs |

---

## Anti-patterns

- Skipping Software Architect on cross-module features
- Frontend calling Google directly “just this once”
- Shipping without QA on trust/money flows (quotes, jobs, properties)
- Multiple personas rewriting the same file without a single owner

---

## Invoking in Cursor

1. Open `.cursor/prompts/personas/<role>.md`  
2. Paste into chat and append the task  
3. Or: “Act as the Atlas \<Role\> per `.cursor/personas/…`”

For multi-step work, start a new turn per persona with the previous deliverable attached.
