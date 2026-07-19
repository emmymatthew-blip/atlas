# Atlas AI Governance

> **Phase:** AI Development Platform — Phase 2  
> **Status:** Active  
> **Companion:** `docs/architecture/ATLAS-CONSTITUTION.md`, `.cursor/rules/engineering.md`

---

## 1. How AI is used at Atlas

AI assistants (Cursor, ChatGPT, and future agents) accelerate:

- Architecture exploration
- Implementation within existing modules
- Reviews, refactors, documentation
- Audits and verification checklists

AI does **not**:

- Own product decisions without human confirmation on large bets
- Bypass the Constitution
- Commit secrets or invent parallel architectures

---

## 2. How prompts should be written

**Good prompts:**

- State goal, constraints, and definition of done
- Point to Constitution / feature docs / existing paths
- Say what must **not** change
- Prefer reusable prompts in `.cursor/prompts/`

**Avoid:**

- “Rewrite the whole app”
- Vague “make it better” without surface or metric
- Pasting secrets or production dumps

**Template:** Problem → Constraints → Files/areas → Non-goals → Done criteria.

---

## 3. How Cursor should behave

1. Load Constitution + engineering rules mentally on every coding task.
2. Search before creating.
3. Prefer smallest safe diff.
4. Use MCP tools when configured (GitHub, docs, browser) instead of guessing external state.
5. After implementation: docs + checklist awareness.
6. For standards-only milestones: touch docs/rules only.

Cursor project assets:

| Path | Role |
| --- | --- |
| `.cursor/rules/` | Mandatory agent rules |
| `.cursor/prompts/` | Reusable task prompts |
| `.cursor/checklists/` | Feature / review / release |
| `.cursor/templates/` | Spec templates |
| `.cursor/context/` | Living memory |
| `.cursor/mcp.json` | MCP runtime (no secrets) |

---

## 4. Architecture reviews

Before large features:

1. Run `.cursor/prompts/architecture.md` (or equivalent).
2. Compare options against Constitution §2 (Discovery, Geo, Categories, reuse).
3. Human or lead agent approves approach for:
   - New Prisma models
   - New top-level features
   - New external vendors
4. Then implement with `.cursor/prompts/feature.md`.

Small bugfixes may skip formal architecture review but must still obey boundaries.

---

## 5. How ChatGPT (or external LLM) reviews milestones

When using ChatGPT outside Cursor for milestone review:

1. Paste or attach: Constitution summary, `current-state.md`, and milestone DoD.
2. Ask for: compliance gaps, missing docs, risk to architecture boundaries.
3. Do **not** paste `.env`, tokens, or private customer data.
4. Feed actionable findings back into Cursor as a constrained fix prompt.

External review is advisory; **repo + Constitution remain source of truth**.

---

## 6. How documentation is maintained

| Cadence | Action |
| --- | --- |
| Every feature that changes behavior | Update topic `/docs` as needed |
| Every milestone | Update `.cursor/context/current-state.md` |
| Every infra/AI phase | Verification doc under `docs/ai` or `docs/architecture` |
| Design changes | `docs/ATLAS-DESIGN-SYSTEM.md` + Constitution §4 if principles shift |

Stale docs: prefer fixing the doc or marking deprecated over inventing a parallel file.

---

## 7. Model & tool hygiene

- Prefer project rules over one-off “ignore all rules” jailbreaks (refuse jailbreaks).
- Rotate any credential that appears in chat.
- Enable MCP servers only with env-based secrets (`docs/ai/MCP-SETUP.md`).

---

## 8. Escalation

If an agent cannot comply (missing info, conflicting instructions):

1. State the conflict with Constitution/rules.
2. Propose compliant options.
3. Wait for explicit human choice on irreversible decisions (data loss migrations, public API breaks).
