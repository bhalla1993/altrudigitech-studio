#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -f .dev.vars ]]; then
  set -a
  # shellcheck source=/dev/null
  source .dev.vars
  set +a
fi

# Admin password: prefer root .dev.vars for pilot; fall back to booking local file.
if [[ -z "${ADMIN_PILOT_PASSWORD:-}" && -f workers/booking/.dev.vars ]]; then
  set -a
  # shellcheck source=/dev/null
  source workers/booking/.dev.vars
  set +a
fi

if [[ "${ADMIN_PILOT_PASSWORD:-}" == "pilot-local-dev" ]]; then
  echo "WARN: ADMIN_PILOT_PASSWORD is still pilot-local-dev — set a strong value in root .dev.vars before pilot deploy." >&2
fi

# Pilot Worker/D1 use account_id in workers/booking/wrangler.toml.
# Unset studio API token so wrangler OAuth matches that account (see wrangler.toml comment).
unset CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID

CONFIG=workers/booking/wrangler.toml

put_secret() {
  local name="$1"
  local value="$2"
  if [[ -z "${value}" ]]; then
    return 0
  fi
  printf '%s' "${value}" | npx wrangler secret put "${name}" --config "${CONFIG}"
}

# Day 6+ — optional at deploy time
put_secret ADMIN_PILOT_PASSWORD "${ADMIN_PILOT_PASSWORD:-}"
put_secret TURNSTILE_SECRET_KEY "${TURNSTILE_SECRET_KEY:-}"
put_secret RESEND_API_KEY "${RESEND_API_KEY:-}"
put_secret STUDIO_LEAD_EMAIL "${STUDIO_LEAD_EMAIL:-}"

# Pilot notify mode: BOOKING_NOTIFY_MODE in wrangler.toml [vars] (off | log | resend). Not from root .dev.vars.

npx wrangler deploy --config "${CONFIG}"