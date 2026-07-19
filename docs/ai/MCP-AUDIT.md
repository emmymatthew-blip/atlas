# Atlas MCP Audit Report

> Generated: July 19, 2026  
> Scope: AI development environment only (`.cursor/mcp*`, env templates, docs)  
> Secrets: **not** inspected or printed — only variable **presence** by name

---

## Summary matrix

| Server | Installed | Configured | Working* | Needs attention | Missing variables | Ready |
| --- | --- | --- | --- | --- | --- | --- |
| github | ✓ (hosted HTTP) | ✓ | Unknown until PAT set + enabled in Cursor | PAT missing locally; old npm package removed from config | `GITHUB_PERSONAL_ACCESS_TOKEN` | **No** — set token + enable |
| filesystem | ✓ | ✓ (allowlist `.`) | Likely once enabled | None for secrets | none required | **Yes** (enable in Cursor) |
| context7 | ✓ (`@upstash/context7-mcp`) | ✓ | Unknown until key set + enabled | API key missing locally | `CONTEXT7_API_KEY` | **No** — set key + enable |
| playwright | ✓ | ✓ | Likely once enabled | Optional browser path only | none required | **Yes** (enable in Cursor) |
| browser | ✓ (deprecated pkg) | ✓ | At risk | **Deprecated** npm package | none | **Caution** — prefer Playwright |
| supabase | ✗ | ✗ | N/A | Placeholder | N/A | Future |
| posthog | ✗ | ✗ | N/A | Placeholder | N/A | Future |
| atlas-internal | ✗ | ✗ | N/A | Placeholder | N/A | Future |

\*“Working” cannot be fully confirmed from static audit without enabling servers inside Cursor UI.

---

## Per-server findings

### github

| Item | Result |
| --- | --- |
| Prior config | `npx @modelcontextprotocol/server-github` + `GITHUB_PERSONAL_ACCESS_TOKEN` |
| Issue | npm package **deprecated / unsupported** |
| Standardization | Switched to official hosted MCP `https://api.githubcopilot.com/mcp/` with Bearer `${env:GITHUB_PERSONAL_ACCESS_TOKEN}` |
| Auth | PAT required |
| `GITHUB_TOKEN` | **Not** used by this MCP — document only `GITHUB_PERSONAL_ACCESS_TOKEN` |
| Docker fallback | Documented; Docker **not** available on this audit machine |
| Local env | **Missing** `GITHUB_PERSONAL_ACCESS_TOKEN` in `.env.local` / `.env` / process env |

### filesystem

| Item | Result |
| --- | --- |
| Prior config | Required `ATLAS_MCP_FS_ROOT` as CLI arg |
| Issue | Implied a required env var; filesystem MCP needs **no secrets** |
| Standardization | Allowlist arg is `.` — **no required environment variables** |
| Optional | `ATLAS_MCP_FS_ROOT` only if customizing absolute path in `mcp.json` |
| Why no env | Auth = path allowlist via args, not API keys |

### context7

| Item | Result |
| --- | --- |
| Implementation | `@upstash/context7-mcp` |
| Auth | `CONTEXT7_API_KEY` (recommended / Atlas-required); optional base URL overrides |
| Config | Present in `mcp.json` via `${env:CONTEXT7_API_KEY}` |
| Local env | **Missing** `CONTEXT7_API_KEY`, `CONTEXT7_API_BASE_URL`, `CONTEXT7_BASE_URL` |
| Clarity | Documented in `MCP-ENVIRONMENT.md` |

### playwright

| Item | Result |
| --- | --- |
| Config | `npx @playwright/mcp@latest` — no env in `mcp.json` |
| Required env | None |
| Optional | `PLAYWRIGHT_BROWSER_PATH`, `PLAYWRIGHT_BROWSERS_PATH` |
| Process env | `PLAYWRIGHT_BROWSERS_PATH` **present** on this machine (optional; OK) |

### browser

| Item | Result |
| --- | --- |
| Package | `@modelcontextprotocol/server-puppeteer` — **deprecated** on npm |
| Required env | None |
| Recommendation | Prefer **playwright**; disable browser if start fails |

---

## Environment variables

### Required (for full MCP usefulness)

| Variable | Used by | In `.env.example` | In `.env.local` (audit) |
| --- | --- | --- | --- |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | github | ✓ placeholder | **Missing** |
| `CONTEXT7_API_KEY` | context7 | ✓ placeholder | **Missing** |

### Optional

| Variable | Used by | Notes |
| --- | --- | --- |
| `CONTEXT7_API_BASE_URL` | context7 | API base override |
| `CONTEXT7_BASE_URL` | context7 | Atlas placeholder/alias |
| `ATLAS_MCP_FS_ROOT` | filesystem | Only if customizing absolute allowlist |
| `PLAYWRIGHT_BROWSER_PATH` | playwright | Custom browser binary |
| `PLAYWRIGHT_BROWSERS_PATH` | playwright | Browser cache path (present in OS env here) |

### Missing locally (action for the developer)

Do **not** invent values. Add real secrets only on your machine:

1. `GITHUB_PERSONAL_ACCESS_TOKEN`
2. `CONTEXT7_API_KEY`
3. (Optional) `CONTEXT7_API_BASE_URL` / `CONTEXT7_BASE_URL`
4. (Optional) `PLAYWRIGHT_BROWSER_PATH`

Prefer OS user environment or Cursor MCP env so `${env:…}` resolves for MCP processes.

---

## Configuration issues (resolved or open)

| Issue | Severity | Status |
| --- | --- | --- |
| GitHub npm MCP deprecated | High | **Fixed** — hosted HTTP MCP in `mcp.json` |
| Context7 env unclear | Medium | **Fixed** — documented + `.env.example` |
| Filesystem required `ATLAS_MCP_FS_ROOT` | Medium | **Fixed** — no required env; allowlist `.` |
| Puppeteer MCP deprecated | Medium | **Open** — documented; prefer Playwright |
| MCP secrets absent locally | High | **Open** — user must set tokens |
| Docker unavailable for GitHub Docker image | Low | Documented fallback only |
| Cursor enable flags | Info | Servers still need manual enable in Cursor UI |

---

## Security recommendations

1. Set PATs/keys outside git; rotate if ever pasted into chat  
2. Keep using `${env:VAR}` only in `mcp.json`  
3. Least-privilege GitHub scopes  
4. Do not expand filesystem allowlist beyond the repo  
5. Disable deprecated **browser** MCP if unused  

---

## Artifacts updated this audit

| File | Change |
| --- | --- |
| `.cursor/mcp.json` | GitHub → hosted HTTP; filesystem → `.`; Context7/Playwright/browser retained |
| `.cursor/mcp.catalog.json` | v2 audit fields, env lists, deprecation notes |
| `.env.example` | MCP placeholder section (no secrets) |
| `docs/ai/MCP-ENVIRONMENT.md` | Full env & auth guide |
| `docs/ai/MCP-AUDIT.md` | This report |
| `docs/ai/MCP-SETUP.md` | Pointer to environment guide |

---

## Verification status

| Check | Status |
| --- | --- |
| Every configured MCP audited | ✓ |
| Env vars documented | ✓ |
| `.env.example` updated | ✓ |
| Missing local variables identified | ✓ |
| Documentation generated | ✓ |
| No application / DB / route / UI code modified | ✓ |
| Secrets not exposed in docs | ✓ |

**Overall:** Configuration **standardized**. Runtime readiness depends on setting **GitHub** + **Context7** secrets and enabling servers in Cursor.
