# Ops and costs — pilot phase

**Assumption:** Zero paying scheduler clients; self-test + pitch only. No SMS, no Stripe ([DECISIONS.md](./DECISIONS.md)).

## Expected cash cost (pilot)

| Item | Pilot cost | Notes |
|------|------------|--------|
| Cloudflare Pages (marketing) | **$0** | Already on free/paid plan you use |
| Workers (lead + booking) | **$0** typical | Free: **100k requests/day account-wide** |
| D1 | **$0** typical | Free: 5M rows read/day; 100k writes/day |
| Turnstile | **$0** | |
| Resend | **$0** tier | Watch daily send limits during testing |
| New domain | **$0** | P0 on workers.dev; `book.altrudigitech.com` subdomain when ready (no extra registrar) |
| Stripe / Twilio | **$0** | Off in v0 |
| **Workers Paid** | **$0 until you opt in** | **~$5 USD/mo** — not automatic |

Registrar renewal for `altrudigitech.com` (~$15–25 CAD/year) is **studio cost**, not scheduler-specific.

## When to expect $5/mo (Workers Paid)

- You **choose** upgrade in Cloudflare dashboard — no surprise invoice on Free.  
- Reasons to upgrade before revenue:  
  - Sustained traffic approaching **~100k Worker requests/day** (all Workers + subdomain proxy **combined**).  
  - Want headroom before first beta customer.  
  - Hit Free **CPU time** limits on heavy handlers (unlikely in v0).

Overage above Paid included usage: ~$0.30 per million requests — relevant only well past pilot.

## Request budget (mental model)

Each `*.altrudigitech.com` page load may invoke the **lead Worker** per asset — counts toward **100k/day**.

Booking adds:

- Few requests per book flow (slots + POST).  
- Negligible vs marketing/subdomain traffic until many users.

**Pilot tip:** `noindex` on book host; optional admin auth to reduce bot scans.

## D1 pilot

- One database, one tenant + test data → far below free caps.  
- **Idle database costs $0** on scale-to-zero pricing model.

## Deploy ops

| Action | Risk |
|--------|------|
| `git push main` | Redeploys **all** client sites in dist — test after push |
| `npm run deploy:worker` | Lead/subdomain router — only when lead code changes |
| `npm run deploy:booking` | Scheduler only — preferred for pilot iterations |
| `git push` + `deploy:cf` same minute | **Avoid** — [DEPLOY.md](../../DEPLOY.md) blank SPA playbook |

## Secrets (booking)

Add to `.dev.vars` (never commit):

- `ADMIN_PILOT_PASSWORD`  
- Reuse `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`  
- D1 binding IDs in `wrangler.toml` (not secret)

Production: `wrangler secret put` as for lead Worker.

## Monitoring (pilot-lite)

- Cloudflare Workers analytics → requests/day  
- Manual: book → check email + D1  
- Post-P1: consider simple uptime check on `GET /health`

## PIPEDA / data

Appointment rows contain PII. Pilot: use fake guests or your inboxes. Before public launch: privacy policy update ([DECISIONS.md](./DECISIONS.md) D19).