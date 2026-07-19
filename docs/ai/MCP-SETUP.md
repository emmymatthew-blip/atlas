# Atlas MCP Setup Guide

> Phase 1 — AI Development Platform  
> Audience: founders, engineers, and Cursor agents setting up MCP for Atlas  
> Last updated: July 19, 2026

---

## What MCP is

**MCP (Model Context Protocol)** is a standard way for AI assistants (like Cursor) to connect to external tools securely:

- GitHub (repos, PRs, issues)
- Filesystems
- Browsers / Playwright
- Documentation providers (Context7)
- Future Atlas-specific tools

Instead of pasting secrets into prompts, MCP servers run locally (or via Cursor) and read **environment variables**.

---

## Why Atlas uses MCP

Atlas is a large discovery platform (Next.js, Prisma, Geo, Quotes, Search, Business…).

MCP helps AI agents:

1. Work with GitHub without manual copy/paste
2. Read current library docs (Context7)
3. Automate browser verification (Playwright)
4. Stay consistent across features and milestones
5. Avoid inventing APIs that already exist in the codebase

Atlas still owns product logic. MCP only assists **development**.

---

## Prerequisites

### 1. Install Node.js

Atlas and most MCP servers need **Node.js 20+** (18+ minimum).

1. Download from https://nodejs.org/ (LTS recommended)
2. Install for your OS
3. Verify:

```bash
node -v
npm -v
npx -v
```

You should see versions printed (for example `v20.x` / `10.x`).

### 2. Install / open Cursor

1. Install Cursor from https://cursor.com
2. Open this repository folder (`atlas`)
3. Open **Settings → MCP** (or Features → MCP)

### 3. Environment variables (no secrets in git)

Never commit tokens to shared env files, and never put tokens inside `.cursor/mcp.json`.

Set variables in:

- Your OS user environment, **or**
- Cursor MCP server env fields, **or**
- A local secrets manager

Required placeholders are listed per server below and in `.cursor/mcp.catalog.json`.

---

## Configuration files

| File | Role |
| --- | --- |
| `.cursor/mcp.json` | Cursor runtime MCP server commands (uses `${env:VAR}` placeholders) |
| `.cursor/mcp.catalog.json` | Atlas catalog: purpose, env vars, setup steps, enabled flags |
| `docs/ai/MCP-SETUP.md` | This guide |
| `docs/ai/MCP-ENVIRONMENT.md` | **Canonical env/auth audit** (variables, verification, troubleshooting) |
| `docs/ai/MCP-AUDIT.md` | Latest audit matrix (installed / missing vars / ready) |
| `.env.example` | Placeholders only (includes MCP section) |

By default, treat catalog entries as **disabled until you enable them** in Cursor after setting env vars.

---

## Install each MCP server

MCP packages are typically started with `npx` (no global install required), except **github**, which uses the **official hosted HTTP MCP**.

### GitHub

**Purpose:** Repos, PRs, issues, collaboration.

**Env (required):**

- `GITHUB_PERSONAL_ACCESS_TOKEN` — **not** `GITHUB_TOKEN`

**Setup:**

1. GitHub → Settings → Developer settings → Personal access tokens
2. Create a token with least privilege needed (usually `repo` for private work)
3. Set `GITHUB_PERSONAL_ACCESS_TOKEN` in your OS or Cursor MCP env
4. Enable **github** in Cursor MCP
5. Ask Cursor: “Who am I on GitHub?” / list repositories

**Note:** `@modelcontextprotocol/server-github` is deprecated. Atlas `mcp.json` uses `https://api.githubcopilot.com/mcp/`. See `MCP-ENVIRONMENT.md` for Docker fallback.

### Filesystem

**Purpose:** Scoped file access for audits and bulk reads.

**Env:** **none required** (no API key). Allowlist is the `.` directory argument in `mcp.json`.

**Setup:**

1. Enable **filesystem** in Cursor MCP
2. Confirm tools can list files under the project root only

### Context7

**Purpose:** Fresh documentation for libraries Atlas uses (Next.js, Prisma, Tailwind, Zod, etc.).

**Implementation:** `@upstash/context7-mcp`

**Env:**

- `CONTEXT7_API_KEY` — **required for reliable Atlas use**
- `CONTEXT7_API_BASE_URL` / `CONTEXT7_BASE_URL` — optional

**Setup:**

1. Obtain a key at https://context7.com/dashboard
2. Set `CONTEXT7_API_KEY`
3. Enable **context7**
4. Ask for current docs for a dependency (e.g. Prisma 7 client)

### Playwright

**Purpose:** End-to-end UI checks, screenshots, mobile viewport verification.

**Env:** none required for basic use (`PLAYWRIGHT_BROWSER_PATH` optional)

**Setup:**

1. Enable **playwright** MCP
2. Allow browser downloads on first run if asked
3. Point tests at `http://localhost:3000` while `npm run dev` is running

### Browser (Puppeteer)

**Purpose:** Lightweight page inspection.

**Env:** none required

**Setup:**

1. Prefer **Playwright** — the Puppeteer MCP npm package is deprecated
2. Enable **browser** only if you still need it

### Future providers (placeholders)

Documented in `.cursor/mcp.catalog.json`, not yet wired in `mcp.json`:

- **supabase** — project / Auth helpers
- **posthog** — analytics inspection
- **atlas-internal** — custom Atlas MCP

Do not invent packages for these until an official server is chosen.

---

## GitHub authentication checklist

- [ ] Token created with minimal scopes
- [ ] Token stored outside git as `GITHUB_PERSONAL_ACCESS_TOKEN`
- [ ] Cursor MCP github server shows Connected / Ready
- [ ] Agent can identify the authenticated user
- [ ] Agent can list or search repositories you own

---

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| MCP server “error” / won’t start | Node/npx missing | Install Node LTS; restart Cursor |
| Auth failures for GitHub | Missing/invalid token **or** token only in `.env.local` | Set **Windows User** env `GITHUB_PERSONAL_ACCESS_TOKEN`, or run `bash scripts/sync-mcp-env-from-dotenv.sh`, then fully restart Cursor |
| GitHub SSE 400 / `auth=unknown` | Empty/unresolved Bearer header | Same as above — remote MCP does not load `.env.local` |
| Context7 rate limits / auth errors | Missing key | Set `CONTEXT7_API_KEY` (stdio can use `envFile: .env.local`) |
| Filesystem empty / wrong root | Workspace not atlas root | Open the `atlas` folder in Cursor |
| `npx` hangs | Network / first download | Wait; check npm registry access |
| Duplicate GitHub tools | User-level + project MCP | Disable one |
| Browser MCP fails | Deprecated Puppeteer package | Use Playwright instead |
| Secrets leaked in chat | Pasted token | Revoke token immediately; rotate |

Full detail: [MCP-ENVIRONMENT.md](./MCP-ENVIRONMENT.md)

---

## Verification steps

1. Folders exist: `.cursor/`, `docs/ai/`, `docs/architecture/`, `docs/workflows/`
2. `.cursor/mcp.json` and `.cursor/mcp.catalog.json` exist
3. MCP placeholders exist in `.env.example` (no real secrets)
4. At least one MCP server can be enabled without embedding secrets in the repo
5. `docs/ai/MCP-AUDIT.md` reviewed for missing local vars
6. No application code changed for MCP-only milestones

Also see: [VERIFICATION.md](./VERIFICATION.md) · [MCP-AUDIT.md](./MCP-AUDIT.md)

---

## Security rules

1. Never commit tokens, service roles, or database passwords
2. Never put secrets in prompts, rules, or MCP JSON values
3. Prefer `${env:VAR}` placeholders only
4. Rotate any credential that appears in chat or screenshots
