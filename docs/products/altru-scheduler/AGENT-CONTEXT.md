# Agent context — resume Altru Scheduler work

**Product docs index:** [README.md](./README.md)

## Paste into a new Cursor chat

```text
Read docs/products/altru-scheduler/README.md, DECISIONS.md, and BUILD-PLAN.md (update Progress).
We build Altru Scheduler on branch feature/booking-pilot.
Code goes in workers/booking/ — not built yet beyond README until BUILD-PLAN Day 1.
Do not modify clients/shanaya or clients/pracheenart unless the user asks for a client fix (then use main).
Follow the next unchecked item in BUILD-PLAN.md.
Respect DEPLOY.md: one deploy path per marketing release; booking uses deploy:booking.
```

## Repository map

| Path | Role |
|------|------|
| `docs/products/altru-scheduler/` | **Source of truth** for product |
| `workers/booking/` | Booking Worker + migrations (Day 1+) |
| `workers/lead-form/` | Existing lead + subdomain proxy — avoid unrelated edits |
| `clients/salon-studio-demo/` | Demo; wire book URL when owner approves |
| `clients/shanaya/`, `clients/pracheenart/` | **Hands off** for scheduler sprint |
| `config/hosts.json` | Live subdomain → slug; not for booking pilot host |
| `config/turnstile-site-key.mjs` | Public Turnstile key |

## Commands (studio — see [START_HERE.md](../../START_HERE.md))

| Command | Purpose |
|---------|---------|
| `npm run dev` | Marketing Vite :5173 |
| `npm run dev:worker` | Lead Worker :8787 |
| `npm run deploy:worker` | Production lead Worker |

## Commands (booking — add on Day 1)

| Command | Purpose |
|---------|---------|
| `npm run dev:booking` | Local booking Worker |
| `npm run deploy:booking` | Pilot deploy only |

## Git

```bash
git checkout feature/booking-pilot
git merge main   # when main had client fixes
```

Client urgent fix:

```bash
git checkout main
# fix clients/...
git push origin main
git checkout feature/booking-pilot && git merge main
```

## Locked decisions quick reference

- Toronto timezone; UTC in DB · 30-min slots · one chair · no Stripe/SMS/GCal v0  
- Pilot tenant: `altrudigitech-pilot`  
- P0 host: workers.dev (`altrudigitech-booking-pilot.shiva-bhalla.workers.dev`, D22); target `book.altrudigitech.com` when real client (O1)  
- Guest rules: **D23** 90-day horizon; **D24** one confirmed booking per local day per email (phone when provided) — see DECISIONS backlog for cancel link next

## Scope creep

If user asks for payments, SMS, staff calendars, timesheets → point to [MVP-SCOPE.md](./MVP-SCOPE.md) OUT list and [ROADMAP.md](./ROADMAP.md); update [DECISIONS.md](./DECISIONS.md) before implementing.

## Day 1 first tasks

See [BUILD-PLAN.md](./BUILD-PLAN.md) Day 1 checkboxes.

## Owner

Solo developer; scope tweaks OK in BUILD-PLAN; vision changes require DECISIONS update.