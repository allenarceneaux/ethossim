#!/usr/bin/env bash
set -euo pipefail

SITE_DIR="/Users/arceneah/projects/ethosSim/site/ethos.studio1247.com"
PORT="8000"

EXISTING_PID="$(lsof -n -iTCP:"$PORT" -sTCP:LISTEN -t 2>/dev/null || true)"
if [[ -n "$EXISTING_PID" ]]; then
	kill "$EXISTING_PID"
fi

python3 /Users/arceneah/projects/ethosSim/serve.py --dir "$SITE_DIR" --port "$PORT"
