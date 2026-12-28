#!/usr/bin/env bash
# Local Altru Scheduler Worker. Avoids opaque "address already in use" when 8788 is taken.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG="${ROOT}/workers/booking/wrangler.toml"
PORT="${BOOKING_DEV_PORT:-8788}"
MAX_PORT=8798

port_in_use() {
  lsof -ti:"${1}" >/dev/null 2>&1
}

if port_in_use "${PORT}"; then
  echo "Port ${PORT} is already in use."
  if [[ "${PORT}" == "8788" ]]; then
    echo "  (Stop the other session: lsof -ti:8788 | xargs kill — or set BOOKING_DEV_PORT)"
  fi
  found=""
  for ((p = PORT + 1; p <= MAX_PORT; p++)); do
    if ! port_in_use "${p}"; then
      found="${p}"
      break
    fi
  done
  if [[ -z "${found}" ]]; then
    echo "No free port in ${PORT}-${MAX_PORT}. Free a port and retry."
    exit 1
  fi
  echo "Using http://127.0.0.1:${found} instead."
  echo ""
  echo "  ⚠ Another process still owns port ${BOOKING_DEV_PORT:-8788} (often an old wrangler dev"
  echo "    without ADMIN_PILOT_PASSWORD). Admin login on that URL returns 503."
  echo "    Stop it: lsof -ti:${BOOKING_DEV_PORT:-8788} | xargs kill"
  echo "    Then restart dev:booking so book + admin share one port."
  echo ""
  PORT="${found}"
fi

echo "Booking dev: http://127.0.0.1:${PORT}  (health: /health)"
echo "Admin UI:   http://127.0.0.1:${PORT}/admin/"
cd "${ROOT}"
exec npx wrangler dev --config "${CONFIG}" --port "${PORT}"