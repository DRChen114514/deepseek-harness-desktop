#!/usr/bin/env bash
# DeepSeek Harness desktop launcher.
#
# Builds the pieces the Electron wrapper needs (web dist, CLI lib, desktop lib)
# on first run, then launches the Electron shell, which itself spawns `dsh web`
# and embeds the UI. The kernel (apps/cli + packages/*) is untouched: this is a
# thin wrapper that just makes sure the build artifacts exist and starts the app.
set -euo pipefail

# Resolve the repository root (this file lives at apps/desktop/launch.sh).
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
cd "$ROOT"

# --- Locate Electron ---------------------------------------------------------
# Preferred: the workspace-installed binary. Fall back to a global one.
ELECTRON=""
if [ -x "$SCRIPT_DIR/node_modules/.bin/electron" ]; then
  ELECTRON="$SCRIPT_DIR/node_modules/.bin/electron"
elif command -v electron >/dev/null 2>&1; then
  ELECTRON="$(command -v electron)"
fi

if [ -z "$ELECTRON" ]; then
  echo "error: electron not found." >&2
  echo "Run: pnpm install" >&2
  exit 1
fi

# --- Ensure build artifacts exist --------------------------------------------
need_build=0

if [ ! -f apps/web/dist/index.html ]; then
  echo "[dsh-desktop] building web UI ..."
  pnpm run build:web
  need_build=1
fi

if [ ! -f apps/cli/lib/bin.js ]; then
  echo "[dsh-desktop] building CLI lib ..."
  pnpm run build:lib
  need_build=1
fi

if [ ! -f "$SCRIPT_DIR/lib/main.js" ]; then
  echo "[dsh-desktop] compiling desktop wrapper ..."
  (cd "$SCRIPT_DIR" && pnpm exec tsc)
  need_build=1
fi

if [ "$need_build" -eq 1 ]; then
  echo "[dsh-desktop] build done."
fi

# --- Launch -------------------------------------------------------------------
# --no-sandbox keeps Electron working on distros where the setuid chrome-sandbox
# helper is not configured (e.g. npm-installed Electron). The UI only talks to
# the loopback server, and the renderer sandbox stays enabled in webPreferences.
exec "$ELECTRON" --no-sandbox "$SCRIPT_DIR/lib/main.js"
