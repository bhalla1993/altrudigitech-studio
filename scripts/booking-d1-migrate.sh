#!/usr/bin/env bash
# Apply D1 migrations for Altru Scheduler (local or remote).
set -euo pipefail
cd "$(dirname "$0")/.."

CONFIG=workers/booking/wrangler.toml
TARGET="${1:-local}"

if [[ "${TARGET}" == "remote" ]]; then
  npx wrangler d1 migrations apply altrudigitech-booking-pilot --remote --config "${CONFIG}"
else
  npx wrangler d1 migrations apply altrudigitech-booking-pilot --local --config "${CONFIG}"
fi

echo "D1 migrations applied (${TARGET})."