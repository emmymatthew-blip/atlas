# Atlas MCP Environment Guide

> AI development environment only · Last audited: July 19, 2026  
> Runtime config: `.cursor/mcp.json` · Catalog: `.cursor/mcp.catalog.json`  
> **Never commit secrets. Never paste tokens into chat or docs.**

Related: [MCP-SETUP.md](./MCP-SETUP.md) · [MCP-AUDIT.md](./MCP-AUDIT.md)

---

## Overview

| Server | Purpose | Auth | Required env | Optional env |
| --- | --- | --- | --- | --- |
| **github** | Repos, PRs, issues | Bearer PAT | `GITHUB_PERSONAL_ACCESS_TOKEN` | — |
| **filesystem** | Scoped file access | Allowlisted dirs (CLI) | **none** | `ATLAS_MCP_FS_ROOT` (if you customize args) |
| **context7** | Library docs | API key (recommended) | `CONTEXT7_API_KEY` | `CONTEXT7_API_BASE_URL`, `CONTEXT7_BASE_URL` |
| **playwright** | E2E / browser automation | None | **none** | `PLAYWRIGHT_BROWSER_PATH`, `PLAYWRIGHT_BROWSERS_PATH` |
| **browser** | Puppeteer inspection | None | **none** | — |

Placeholders (not in `mcp.json`): **supabase**, **posthog**, **atlas-internal**.

---

## Where to put secrets

| Location | OK for MCP secrets? | Notes |
| --- | --- | --- |
| OS user environment | ✓ | **Required** for remote GitHub MCP `${env:VAR}` (Cursor GUI must see it) |
| Cursor Settings → MCP → server env / header edit | ✓ | Fastest smoke test; paste Bearer PAT via pencil UI |
| `.env.local` (gitignored) | ✓ for Next.js; **not auto-loaded by remote MCP** | Run `scripts/sync-mcp-env-from-dotenv.sh` to copy into Windows User env |
| `envFile` in mcp.json | ✓ for **stdio** servers only (e.g. context7) | Remote HTTP/SSE (**github**) cannot use `envFile` |
| `.env.example` | placeholders only | Never real values |
| `.cursor/mcp.json` | **placeholders only** (`${env:VAR}`) | Never hardcode tokens |
| Git commits / chat | **Never** | Rotate immediately if leaked |

---

## github

| Field | Detail |
| --- | --- |
| **Name** | `github` |
| **Purpose** | GitHub repositories, issues, PRs, collaboration |
| **Where configured** | **User-level:** `%USERPROFILE%\.cursor\mcp.json` — **not** in the Atlas project `mcp.json` |
| **Installed** | Yes (hosted HTTP MCP) |
| **Auth method** | Literal `Authorization: Bearer <PAT>` |
| **Why not `${env:…}`** | In Cursor, remote MCP header interpolation is unreliable. Literal Bearer works; `${env:GITHUB_PERSONAL_ACCESS_TOKEN}` often yields SSE 400 / `auth=unknown`. |
| **Project policy** | Atlas project `.cursor/mcp.json` intentionally **omits** `github` so a working user config is not overridden. |

### Working setup (recommended)

1. Keep your token **out of the repo**.
2. Configure GitHub only in **`%USERPROFILE%\.cursor\mcp.json`** (template: `.cursor/templates/user-mcp-github.example.json`):

```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer YOUR_GITHUB_PAT"
      }
    }
  }
}
```

3. Or: Settings → Tools & MCP → **github** → pencil → paste the literal Bearer token.
4. Refresh MCP / restart Cursor if needed.

Project-level `github` **overrides** user-level. A project entry with `${env:…}` will break GitHub even when the user file is correct.

### Verification

- MCP panel shows Connected / Ready  
- Agent can identify the authenticated GitHub user  
- Agent can list repositories  

### Troubleshooting

| Issue | Fix |
| --- | --- |
| Literal token works, `${env:…}` does not | Expected — use literal Bearer in **user** mcp.json only |
| SSE 400 / `auth=unknown` | Remove `github` from project `.cursor/mcp.json`; use user config |
| Auth / 401 | Expired/wrong scopes — rotate PAT |
| Duplicate github servers | Prefer a single user-level github entry |

### Docker fallback (if HTTP MCP unavailable)

Requires Docker Desktop. STDIO `env` interpolation is more reliable than remote headers:

```json
"github": {
  "command": "docker",
  "args": [
    "run", "-i", "--rm",
    "-e", "GITHUB_PERSONAL_ACCESS_TOKEN",
    "ghcr.io/github/github-mcp-server"
  ],
  "env": {
    "GITHUB_PERSONAL_ACCESS_TOKEN": "${env:GITHUB_PERSONAL_ACCESS_TOKEN}"
  }
}
```

**Do not** use deprecated `@modelcontextprotocol/server-github`.

---

## filesystem

| Field | Detail |
| --- | --- |
| **Name** | `filesystem` |
| **Purpose** | Read/write within an allowlisted project root for audits and bulk ops |
| **Status** | Configured |
| **Installed** | Yes (`npx @modelcontextprotocol/server-filesystem`) |
| **Configured** | Yes — allowlist arg: `.` |
| **Auth method** | **None** — no API key |
| **Required env** | **None** |
| **Optional env** | `ATLAS_MCP_FS_ROOT` only if you change `mcp.json` to pass an absolute path |

### Why no environment variables are required

The filesystem MCP does not use cloud authentication. Security is **path allowlisting**: directories passed as CLI arguments define what the server may touch. Atlas passes `.` so the allowlist is the Cursor workspace / project working directory when the server starts. That is configuration via args, not a secret env var.

### Permissions

- Scoped to the allowlisted root (not the entire home directory).
- Do not widen args to `C:\Users\...` or `/`.

### Verification

- List project files succeeds  
- Access outside the root fails  

### Troubleshooting

| Issue | Fix |
| --- | --- |
| Wrong root / empty listing | Ensure Cursor opened the `atlas` folder; or set absolute path in `mcp.json` args |
| Path with spaces | Prefer opening the workspace from Cursor; absolute path in args if customized |

---

## context7

| Field | Detail |
| --- | --- |
| **Name** | `context7` |
| **Purpose** | Current library documentation for Atlas dependencies |
| **Implementation** | `@upstash/context7-mcp` (Upstash Context7) |
| **Status** | Configured; needs `CONTEXT7_API_KEY` in environment for reliable use |
| **Installed** | Yes (via `npx`) |
| **Configured** | Yes — `CONTEXT7_API_KEY` → `${env:CONTEXT7_API_KEY}` |
| **Auth method** | API key (header/env). Anonymous/low-limit use may work without a key depending on version/tier |
| **Required (Atlas standard)** | `CONTEXT7_API_KEY` |
| **Optional** | `CONTEXT7_API_BASE_URL` (override API base, default typically `https://context7.com/api`), `CONTEXT7_BASE_URL` (Atlas placeholder/alias in `.env.example`) |

### Does Context7 require authentication?

- **For Atlas:** treat **`CONTEXT7_API_KEY` as required** so docs retrieval is reliable and rate limits are adequate.
- **Upstream:** the package documents the API key as optional for higher rate limits / private repos; without it you may hit anonymous limits or errors.
- Keys from https://context7.com/dashboard often look like `ctx7sk_…` — never commit them.

### Installation

1. Create key at Context7 dashboard  
2. Set `CONTEXT7_API_KEY` in OS / Cursor / `.env.local`  
3. Enable **context7** in Cursor MCP  
4. Ask for docs (e.g. “Prisma 7 client API”)  

### Verification

- Server Ready  
- Doc lookup succeeds without auth errors  

### Troubleshooting

| Issue | Fix |
| --- | --- |
| Rate limit / auth errors | Set a valid `CONTEXT7_API_KEY` |
| Stale package | `npx` uses latest with `-y`; restart Cursor |
| Custom endpoint | Set `CONTEXT7_API_BASE_URL` if your org uses a custom base |

---

## playwright

| Field | Detail |
| --- | --- |
| **Name** | `playwright` |
| **Purpose** | E2E checks, screenshots, viewport testing |
| **Package** | `@playwright/mcp` |
| **Auth** | None |
| **Required env** | **None** |
| **Optional** | `PLAYWRIGHT_BROWSER_PATH`, `PLAYWRIGHT_BROWSERS_PATH` (custom browser install locations) |

### Verification

- Enable server; first run may download browsers  
- Against `http://localhost:3000` with `npm run dev`  

---

## browser (Puppeteer)

| Field | Detail |
| --- | --- |
| **Name** | `browser` |
| **Purpose** | Lightweight page inspection |
| **Package** | `@modelcontextprotocol/server-puppeteer` |
| **Auth** | None |
| **Required env** | **None** |
| **Status** | **Needs attention** — npm package is **deprecated** |

Prefer **playwright** for new Atlas work. Disable **browser** if the deprecated package fails to start.

---

## Future providers (catalog only)

| Name | Required (when enabled) | Wired in mcp.json? |
| --- | --- | --- |
| supabase | `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF` | No |
| posthog | MCP-specific keys TBD (`POSTHOG_PERSONAL_API_KEY`, `POSTHOG_HOST`) | No |
| atlas-internal | None planned | No |

---

## Local environment checklist

Copy placeholders from `.env.example` into **gitignored** `.env.local` or set OS env:

```text
GITHUB_PERSONAL_ACCESS_TOKEN=
CONTEXT7_API_KEY=
CONTEXT7_API_BASE_URL=
CONTEXT7_BASE_URL=
PLAYWRIGHT_BROWSER_PATH=
```

Then fill real values **locally only**.

---

## Security recommendations

1. Least-privilege GitHub PAT; rotate on leak  
2. Never commit `.env`, `.env.local`, or tokens in `mcp.json`  
3. Prefer `${env:VAR}` indirection always  
4. Keep filesystem allowlist = project root only  
5. Prefer Playwright over deprecated Puppeteer MCP  
6. Do not paste secrets into agent chat  

---

## Quick verification (all servers)

1. Node.js available (`node -v`, `npx -v`) — Atlas audit saw Node 22+  
2. Env vars set for github + context7  
3. Cursor → Settings → MCP → enable needed servers  
4. Confirm Connected/Ready  
5. Smoke: GitHub identity, Context7 docs query, filesystem list, Playwright optional  

Full matrix: [MCP-AUDIT.md](./MCP-AUDIT.md)
