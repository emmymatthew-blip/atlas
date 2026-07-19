# Atlas AI Bootstrap

> **Read this first** at the start of every new AI session before implementation decisions.

---

## Mandatory reading order

1. **Atlas Constitution** — `docs/architecture/ATLAS-CONSTITUTION.md`  
   Highest authority. Discovery-centric. GeoService & category-service are non-bypassable.
2. **Current / live context** — `.cursor/context/live-context.md` and `.cursor/context/current-state.md`
3. **Architecture snapshot** — `docs/architecture/SYSTEM-SNAPSHOT.md`
4. **Feature registry** — `docs/architecture/FEATURES.md`
5. **Recent changelog** — `docs/CHANGELOG.md`
6. **Health report** — `docs/architecture/HEALTH.md`
7. **Phase registry / dashboard** — `docs/PHASES.md`, `docs/ENGINEERING-DASHBOARD.md`

### Then, as needed by task

| Task type | Also read |
| --- | --- |
| Routing / nav | `docs/architecture/ROUTES.md` |
| API work | `docs/architecture/API.md` |
| Schema | `docs/architecture/DATABASE.md` |
| UI | `docs/architecture/COMPONENTS.md` + `docs/design/DESIGN-AUDIT.md` |
| Services | `docs/architecture/SERVICES.md` |
| Coupling | `docs/architecture/DEPENDENCIES.md` |
| Cleanup | `docs/architecture/TECH-DEBT.md` |
| Decisions | `docs/architecture/DECISIONS.md` |
| Personas | `docs/ai/PERSONAS.md` + matching `.cursor/personas/*` |
| Engineering rules | `.cursor/rules/engineering.md` |
| Doc sync | `docs/workflows/DOCUMENTATION-RULES.md`, `KNOWLEDGE-SYNC.md` |
| Commands | `docs/automation/ENGINEERING-COMMANDS.md` |

---

## Hard rules (never violate)

- Do **not** invent parallel root content models for products/events/jobs/properties — use **Discovery** types.
- Do **not** call Google Maps (or other geo vendors) from UI/features bypassing **GeoService**.
- Do **not** hardcode category lists — use **category-service** / CategoryPicker.
- Prefer **AtlasLocationPicker** and the shared create kit for listing flows.
- Search before creating duplicate components or services (`TECH-DEBT.md`, registries).

---

## Session checklist

- [ ] Read Constitution + live context
- [ ] Confirm task touches docs only vs application code
- [ ] Identify owning feature from `FEATURES.md`
- [ ] Check `TECH-DEBT.md` for existing duplicates before adding files
- [ ] Prefer thin API routes → feature services → Prisma
- [ ] On feature change: follow `DOCUMENTATION-RULES.md`
- [ ] On milestone complete: run `KNOWLEDGE-SYNC.md` + update `PHASES.md` + dashboard
- [ ] Log major architecture choices in `DECISIONS.md`

---

## Phase awareness

AI Development Platform Phases **1–5 are complete**.  
Maintain knowledge via sync rules; resume product work under Constitution + registries.  
Do not regress documentation; regenerate registries when architecture materially changes.
