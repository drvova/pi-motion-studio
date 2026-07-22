#!/bin/bash
# Motion Studio MCP launcher
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENTRY="$SCRIPT_DIR/../mcp/es/index.mjs"

if [ ! -f "$ENTRY" ]; then
  echo "Motion Studio MCP not installed. Run: node $SCRIPT_DIR/../scripts/update.mjs" >&2
  exit 1
fi

exec node "$ENTRY"
