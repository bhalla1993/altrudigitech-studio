# Altru Scheduler — booking Worker (pilot)

**Status:** Day 7 — book UI + notifications + admin (appointments, hours, services).

## Product documentation

**[docs/products/altru-scheduler/README.md](../../docs/products/altru-scheduler/README.md)**

## Branch

`feature/booking-pilot`

## Commands

From repo root:

```bash
npm run booking:d1:migrate          # apply migrations to local D1
npm run dev:booking                 # default http://127.0.0.1:8788 (next free port if busy)
open http://127.0.0.1:8788/t/altrudigitech-pilot/
open http://127.0.0.1:8788/admin/    # password: ADMIN_PILOT_PASSWORD in .dev.vars
curl -s http://127.0.0.1:8788/health

# Day 2 — read APIs (pilot tenant)
curl -s http://127.0.0.1:8788/v1/t/altrudigitech-pilot/services | jq .
curl -s 'http://127.0.0.1:8788/v1/t/altrudigitech-pilot/slots?date=2026-12-30&service_id=svc-gel-manicure' | jq .
curl -s 'http://127.0.0.1:8788/v1/t/altrudigitech-pilot/slots?date=2026-12-27&service_id=svc-gel-manicure' | jq .   # Sun → []

# Day 3 — book (Turnstile skipped on localhost without secret; prod needs TURNSTILE_SECRET_KEY)
curl -s -X POST http://127.0.0.1:8788/v1/t/altrudigitech-pilot/appointments \
  -H 'Content-Type: application/json' \
  -d '{"service_id":"svc-brow-tint","start_at":"2026-12-31T17:00:00.000Z","guest_name":"Test","guest_email":"you@example.com"}' | jq .
```

Copy `workers/booking/.dev.vars.example` → `workers/booking/.dev.vars`.

**Notifications (Day 5)**

| Mode | Config | Behavior |
|------|--------|----------|
| `off` | No guest/owner email (load testing) |
| `log` | Guest + owner bodies print in the **wrangler** terminal |
| `resend` | Sends via Resend (`RESEND_API_KEY` secret) |

Set in `workers/booking/.dev.vars` locally; production Worker var `BOOKING_NOTIFY_MODE` in `wrangler.toml` or Cloudflare dashboard. **Lead form is unchanged** (no `BOOKING_*` vars).

After a test booking or admin cancel, watch the terminal running `npm run dev:booking` for the `========== Altru Scheduler · booking/cancellation email` block.

**Local E2E (Day 5):** `open …/altrudigitech-pilot/` → book flow; `GET /services` includes `closed_weekdays`; slots land on `:00`/`:30` UTC boundaries.

**Admin (Day 6)**

| Route | Auth | Purpose |
|-------|------|---------|
| `GET /admin/` | — | HTML UI (login + list/cancel) |
| `POST /admin/login` | body `{ "password" }` | Sets `HttpOnly` session cookie |
| `GET /admin/appointments` | cookie or `Authorization: Bearer <password>` | `?tenant_slug=&from=&to=&status=` |
| `POST /admin/appointments/{id}/cancel` | same | Marks cancelled; slot available again; **cancellation** guest + owner email (`log` / Resend) |
| `GET/PUT /admin/tenants/{slug}/hours` | same | Weekly open/close (7 rows) |
| `GET/PUT /admin/tenants/{slug}/services` | same | Edit name, duration, price, sort, active (no add/delete in pilot) |

Set `ADMIN_PILOT_PASSWORD` in `.dev.vars` locally; `deploy:booking` syncs it as a Worker secret on pilot.

**Pilot limits:** up to **12 services** per location (`pilot-limits.js`). Owner admin uses **Business location** (display name), not URL slug editing.

**Pilot limits:** up to **12 services** per location (`src/pilot-limits.js`). Admin shows **Business location** (display name); URL slug is dev-only.

**Pilot owner inbox:** `altrudigitech-pilot` tenant `owner_email` is `altrudigitech.studio@gmail.com` (migration `0004`). Owner booking/cancel emails go there; guest emails go to the address entered on the form. Optional fallback: Worker secret `STUDIO_LEAD_EMAIL` (synced from root `.dev.vars` on deploy).

**Private pilot (P0):** [BUILD-PLAN.md](../../docs/products/altru-scheduler/BUILD-PLAN.md) · [D22](../../docs/products/altru-scheduler/DECISIONS.md). Live URL:

**https://altrudigitech-booking-pilot.shiva-bhalla.workers.dev**

Book: `/t/altrudigitech-pilot` · Admin: `/admin/`. Turnstile must allow the workers.dev hostname. Share URL only for ad hoc testing; do not link from marketing (D21).

**`book.altrudigitech.com`:** deferred until first real client — checklist in BUILD-PLAN **Deferred** section. Requires Worker + D1 on **studio** CF account (zone owner); route stays commented in `wrangler.toml` until then.

**Cloudflare accounts:** Zone on studio (`b192fda0…`); P0 D1 + Worker on personal (`e27f072…`) via `account_id`. `deploy:booking` unsets `CLOUDFLARE_API_TOKEN` so OAuth matches personal account.

```bash
npm run booking:d1:migrate   # through 0006 booking_horizon_days (D23, default 90)
```

Remote D1 (once per account):

```bash
npx wrangler d1 create altrudigitech-booking-pilot --config workers/booking/wrangler.toml
# Copy database_id into workers/booking/wrangler.toml, then:
npm run booking:d1:migrate:remote
npm run deploy:booking
```

## Layout

| Path | Purpose |
|------|---------|
| `src/index.js` | Worker entry (`GET /health` in Day 1) |
| `migrations/` | D1 SQL (schema + `altrudigitech-pilot` seed) |
| `wrangler.toml` | Worker name, D1 binding, `DEFAULT_TIMEZONE` |

## Related

- Lead Worker: [workers/lead-form/README.md](../lead-form/README.md)