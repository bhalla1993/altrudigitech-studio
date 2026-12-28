# Data model — v0

**Storage:** Cloudflare D1 (SQLite). **Tenancy:** `tenant_id` on all business tables.

## Tables (initial migration)

### `tenants`

| Column | Type | Notes |
|--------|------|--------|
| `id` | TEXT PK | UUID |
| `slug` | TEXT UNIQUE | e.g. `altrudigitech-pilot` |
| `display_name` | TEXT | Velvet Chair Studio |
| `owner_email` | TEXT | Resend “owner notification” |
| `timezone` | TEXT | Default `America/Toronto` |
| `booking_horizon_days` | INTEGER | Guest may book local dates from today through today+N inclusive (**D23**; default **90**) |
| `created_at` | TEXT | ISO UTC |

### `services`

| Column | Type | Notes |
|--------|------|--------|
| `id` | TEXT PK | UUID |
| `tenant_id` | TEXT FK | |
| `name` | TEXT | Gel manicure |
| `duration_minutes` | INTEGER | Drives `end_at` |
| `price_label` | TEXT | Optional display: `from $52` |
| `sort_order` | INTEGER | |
| `active` | INTEGER | 1/0 |

### `business_hours`

Weekly template (v0 simple model).

| Column | Type | Notes |
|--------|------|--------|
| `id` | TEXT PK | |
| `tenant_id` | TEXT FK | |
| `weekday` | INTEGER | 0=Sun … 6=Sat (document in code) |
| `open_time` | TEXT | `HH:MM` local |
| `close_time` | TEXT | `HH:MM` local |
| `is_closed` | INTEGER | 1 = closed all day |

### `appointments`

| Column | Type | Notes |
|--------|------|--------|
| `id` | TEXT PK | UUID |
| `tenant_id` | TEXT FK | |
| `service_id` | TEXT FK | |
| `start_at` | TEXT | ISO UTC |
| `end_at` | TEXT | ISO UTC |
| `guest_name` | TEXT | |
| `guest_email` | TEXT | |
| `guest_phone` | TEXT | Nullable |
| `status` | TEXT | `confirmed`, `cancelled` |
| `created_at` | TEXT | ISO UTC |
| `cancelled_at` | TEXT | Nullable |

**Indexes (recommended):**

- `(tenant_id, start_at)` where status = confirmed — overlap queries  
- UNIQUE constraint optional: prevent exact duplicate `start_at` per tenant via app logic + transaction

## Availability algorithm (v0)

For `date` (local) + `service.duration_minutes`:

1. Load `business_hours` for weekday; if closed → `[]`.  
2. Generate 30-min slot **starts** from open→close such that `start + duration ≤ close`.  
3. Remove slots overlapping any `confirmed` appointment (`start < appt.end && end > appt.start`).  
4. Exclude past times on “today” in tenant TZ.  
5. Reject dates after `max_booking_date` derived from `booking_horizon_days` (**D23**).  
6. On **POST** appointment: reject if guest already has `confirmed` row with `start_at` on that local day (email; phone if provided) — **D24**.

## Seed data (pilot)

Tenant `altrudigitech-pilot` — pilot seed services (salon-style menu for demos):

- Gel manicure — 50 min  
- Cut and finish — 75 min  
- Brow shape and tint — 30 min  

Hours: Tue–Sat per salon template; Sun–Mon closed.

## Migrations

- Location: `workers/booking/migrations/` (convention TBD Day 1).  
- Apply: `wrangler d1 migrations apply` local + remote.

## Not in v0 schema

- `staff`, `resources`, `appointment_reminders`, `payments`, `audit_log` (add in later phases).