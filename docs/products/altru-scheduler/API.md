# HTTP API — v0 sketch

**Base (P0 pilot):** `https://altrudigitech-booking-pilot.shiva-bhalla.workers.dev` (D22). **Production target:** `https://book.altrudigitech.com` (O1, deferred).  
**Prefix:** `/v1`

All public routes resolve tenant by **`slug`** in path. Admin routes under `/admin` with auth.

## Public

### `GET /health`

- **200** `{ "ok": true, "service": "altrudigitech-booking-pilot" }`

### `GET /v1/t/{slug}/services`

- **200** `{ "services": [...], "timezone", "closed_weekdays", "display_name", "contact_email", "booking_horizon_days", "max_booking_date" }` — active services only; empty `services` when none are bookable (public UI shows contact message using `display_name` / `contact_email`). Horizon per **D23** (default 90 days).
- **404** unknown slug

### `GET /v1/t/{slug}/slots?date=YYYY-MM-DD&service_id=...`

- **200** `{ "date", "timezone": "America/Toronto", "slots": [ { "start_at", "end_at" } ] }` (UTC ISO or local+offset — pick one and keep consistent)
- **400** invalid date, service, or `date_beyond_horizon` (date after tenant `max_booking_date`)

### `POST /v1/t/{slug}/appointments`

**Body (JSON):**

```json
{
  "service_id": "uuid",
  "start_at": "ISO-8601 UTC",
  "guest_name": "string",
  "guest_email": "string",
  "guest_phone": "optional",
  "turnstile_token": "string"
}
```

- **201** `{ "id", "confirmation": { ... } }`
- **409** `slot_taken` / `slot_unavailable` — time no longer available; `guest_already_booked_today` — same email (or same phone when provided) already has a **confirmed** booking that local day (**D24**)
- **400** validation / Turnstile fail
- **429** rate limited

## Admin (v0)

Auth: `Authorization: Bearer <pilot-password>` **or** session cookie after POST `/admin/login` — implement simplest in Day 6.

### `GET /admin/appointments?from=YYYY-MM-DD&to=YYYY-MM-DD&tenant_slug=...`

- List appointments (confirmed + cancelled optional filter)

### `POST /admin/appointments/{id}/cancel`

- **200** `{ "status": "cancelled" }`

### `PUT /admin/tenants/{slug}/hours` (optional Day 7)

- Replace weekly hours rows

### `PUT /admin/tenants/{slug}/services` (optional Day 7)

- Upsert services list

## Static assets

- `GET /t/{slug}/` → public book UI (HTML)  
- `GET /admin/` → admin UI (HTML, gated)

## CORS

If salon page on `altrudigitech.com` calls API cross-origin, Worker returns appropriate `Access-Control-Allow-Origin` for known origins only.

## Versioning

Breaking changes increment `/v2`. Pilot stays on v1 until beta customers exist.