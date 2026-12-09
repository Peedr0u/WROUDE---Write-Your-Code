#!/bin/bash
set -euo pipefail

BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "$BACKEND_DIR/../.." && pwd)"
PHP="$APP_DIR/php"
DATA_DIR="${WROUDE_DATA:-${HOME:?HOME must be set}/.local/share/wroude}"
LOG="$DATA_DIR/workerman-restart.log"
TOKEN="${WROUDE_TOKEN:-}"

mkdir -p "$DATA_DIR"

falhar() {
  printf '[%s] %s\n' "$(date '+%Y-%m-%dT%H:%M:%S%z')" "$1" >> "$LOG"
  printf '%s\n' "$1" >&2
  exit 1
}

[[ -x "$PHP" ]] || falhar "Bundled PHP is not executable: $PHP"
[[ -n "$TOKEN" ]] || falhar 'WROUDE_TOKEN was not provided to the restart script.'

FUSER="$(command -v fuser || true)"
[[ -n "$FUSER" ]] || falhar 'fuser was not found in PATH; provide it to restart Workerman.'

# fuser may return 1 when the port is already free; that should not block startup.
set +e
env -u LD_LIBRARY_PATH "$FUSER" -k 8282/tcp >> "$LOG" 2>&1
codigo_fuser=$?
set -e
if (( codigo_fuser > 1 )); then
  falhar "fuser failed to release 8282/tcp (exit code $codigo_fuser)."
fi

porta_aberta() {
  (exec 3<>/dev/tcp/127.0.0.1/8282) 2>/dev/null
}

for tentativa in {1..50}; do
  porta_aberta || break
  sleep 0.1
done
porta_aberta && falhar 'Port 8282/tcp is still occupied after running fuser.'

cd "$BACKEND_DIR"
if ! env "WROUDE_DATA=$DATA_DIR" "WROUDE_TOKEN=$TOKEN" "$PHP" server.php start -d >> "$LOG" 2>&1; then
  falhar 'Bundled PHP could not start Workerman.'
fi

for tentativa in {1..50}; do
  if porta_aberta; then
    printf '[%s] Workerman started on port 8282/tcp.\n' "$(date '+%Y-%m-%dT%H:%M:%S%z')" >> "$LOG"
    exit 0
  fi
  sleep 0.1
done

falhar 'Workerman exited without opening port 8282/tcp.'