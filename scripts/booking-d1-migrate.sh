#!/usr/bin/env bash
# Apply D1 migrations for Altru Scheduler (local or remote).
set -euo pipefail
cd "$(dirname "$0")/.."

CONFIG=workers/booking/wrangler.toml
TARGET="${1:-local}"

# Remote D1 lives on the account in workers/booking/wrangler.toml (personal pilot).
# Root .dev.vars often sets CLOUDFLARE_API_TOKEN for the studio zone account — that
# token cannot migrate this DB (API 7403). Unset only for this command (same as deploy-booking.sh).
# Alternative: a dedicated token scoped to the pilot account with D1 → Edit.
if [[ "${TARGET}" == "remote" ]]; then
  unset CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID
fi

if [[ "${TARGET}" == "remote" ]]; then
  npx wrangler d1 migrations apply altrudigitech-booking-pilot --remote --config "${CONFIG}"
else
  npx wrangler d1 migrations apply altrudigitech-booking-pilot --local --config "${CONFIG}"
fi

echo "D1 migrations applied (${TARGET})."