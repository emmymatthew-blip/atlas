# Sync MCP secrets from .env.local → Windows User environment
#
# Why: Cursor remote MCP (GitHub HTTP) does NOT read .env.local.
# It only expands ${env:VAR} from the OS environment visible to the Cursor GUI process.
#
# Usage (Git Bash):
#   bash scripts/sync-mcp-env-from-dotenv.sh
#
# Then FULLY quit and restart Cursor (not just reload window).
# Never prints secret values.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="${1:-$ROOT/.env.local}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE"
  exit 1
fi

sync_var() {
  local name="$1"
  local line value
  line="$(grep -E "^${name}=" "$ENV_FILE" | tail -n1 || true)"
  if [[ -z "$line" ]]; then
    echo "SKIP  $name (not in $(basename "$ENV_FILE"))"
    return 0
  fi
  value="${line#*=}"
  value="${value%$'\r'}"
  value="${value%\"}"
  value="${value#\"}"
  value="${value%\'}"
  value="${value#\'}"
  if [[ -z "$value" ]]; then
    echo "SKIP  $name (empty)"
    return 0
  fi

  if command -v powershell.exe >/dev/null 2>&1; then
    # Pass value via env to avoid shell-escaping the token in the command line log
    MCP_SYNC_NAME="$name" MCP_SYNC_VALUE="$value" powershell.exe -NoProfile -Command \
      "[Environment]::SetEnvironmentVariable(\$env:MCP_SYNC_NAME, \$env:MCP_SYNC_VALUE, 'User')"
    echo "SET   $name (Windows User environment)"
  else
    echo "WARN  powershell.exe not found; set User env manually for $name"
  fi
}

echo "Syncing MCP vars from $(basename "$ENV_FILE") → Windows User env"
echo "(values are not printed)"
echo

sync_var GITHUB_PERSONAL_ACCESS_TOKEN
sync_var CONTEXT7_API_KEY

echo
echo "Done. Fully quit Cursor and reopen so it picks up User env vars."
echo "Then refresh the github MCP server (Settings → MCP)."
