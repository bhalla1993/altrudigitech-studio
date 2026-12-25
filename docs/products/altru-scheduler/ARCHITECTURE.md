# Architecture — Altru Scheduler pilot

## Existing studio stack (unchanged by default)

```text
                    ┌─────────────────────────────┐
                    │  Cloudflare Pages           │
                    │  altrudigitech.com          │
                    │  dist/ + dist/sites/{slug}  │
                    └──────────────▲──────────────┘
                                   │ fetch origin
┌──────────────────────────────────┼──────────────────────────────────┐
│  Worker: altrudigitech-studio-worker (workers/lead-form/)             │
│  Routes: *.altrudigitech.com/* , altrudigitech.com/api/*               │
│  POST /api/lead → Turnstile + Resend                                   │
└────────────────────────────────────────────────────────────────────────┘
```

Config: `config/hosts.json` — FQDN → `slug`, `client_id`, `lead_email`.

**Live client examples:** `shanaya.altrudigitech.com`, `pracheenart.altrudigitech.com`, `shivabhalla.altrudigitech.com`.

## New: booking pilot (to build)

```text
┌────────────────────────────────────────┐
│  Worker: altrudigitech-booking-pilot    │  ← workers/booking/
│  Route: book.altrudigitech.com/*        │     (O1/O4 in DECISIONS)
│  Static public + admin HTML (v0)        │
│  REST JSON /v1/...                      │
└───────────────┬────────────────────────┘
                │
                ▼
        ┌───────────────┐
        │  D1 database   │
        │  (single DB)   │
        └───────────────┘
                │
                ▼
        Resend (email) + Turnstile verify (server-side)
```

## Deploy surfaces (two lanes)

| Surface | Command / trigger | What updates |
|---------|-------------------|--------------|
| **Pages** | `git push origin main` | Marketing, all `clients/*` in dist |
| **Lead Worker** | `npm run deploy:worker` | Subdomains, `/api/lead` |
| **Booking Worker** | `npm run deploy:booking` (to add) | Scheduler only |

**Rule:** Do not `git push main` and `deploy:cf` back-to-back for the same marketing change ([DEPLOY.md](../../DEPLOY.md)).

Pilot booking can deploy from **`feature/booking-pilot`** without merging salon CTA to `main`.

## Request flow (public book)

1. Browser loads `https://book.altrudigitech.com/t/{slug}/` (exact path TBD in [API.md](./API.md)).  
2. JS loads services → user picks date → `GET` slots.  
3. User submits → Turnstile token → `POST` appointment.  
4. Worker validates slot, inserts row, sends 2 emails, returns confirmation JSON/HTML.

## Tenancy

- All queries filtered by `tenant_id` resolved from `{slug}`.  
- No cross-tenant reads/writes.

## Time handling

- **Input:** `date` as calendar date in `America/Toronto`.  
- **Storage:** `start_at`, `end_at` as ISO UTC strings (or integer epoch ms — pick one in migrations and document in [DATA-MODEL.md](./DATA-MODEL.md)).  
- **DST:** Use ICU/temporal or careful library; test January + June dates in BUILD-PLAN Day 10.

## Security (v0)

- Admin routes behind `ADMIN_PILOT_PASSWORD`.  
- Turnstile on public POST.  
- CORS: allow studio origins if API called from `altrudigitech.com` / subdomains when needed.  
- No PII in logs.

## Future (document only)

- Cron Worker for reminders (P5).  
- Stripe webhook Worker route isolated from public book UI.  
- Per-tenant custom domain → new `hosts.json` style lookup or CNAME table.