# Locked decisions — Altru Scheduler

**Status:** Pilot  
**Last updated:** 2026-12-28  

Change **D1–D24** only deliberately: edit this file, bump **Last updated**, and note reason in [BUILD-PLAN.md](./BUILD-PLAN.md) progress or a git commit message.

## Locked (D1–D20)

| ID | Decision | Rationale |
|----|----------|-----------|
| **D1** | Internal product name: **Altru Scheduler** | Distinct from “Starter Hub” |
| **D2** | Not included in **$99 Starter** until separately priced and documented on pricing page | Matches current `starterNotIncluded` / sales honesty |
| **D3** | **Monorepo:** `altrudigitech-studio` | Reuse Wrangler/Resend/Turnstile patterns from lead Worker |
| **D4** | **Separate deploy surface:** second Worker + D1; not part of Pages Vite build | Avoid blank-SPA risk; independent release cadence ([DEPLOY.md](../../DEPLOY.md)) |
| **D5** | Pilot hostname: subdomain on existing zone (**`book.altrudigitech.com`** unless O1 changes) | No new registrar domain for pilot |
| **D6** | Display timezone: **`America/Toronto`**; store instants in **UTC** in D1 | Ontario-first clients |
| **D7** | Slot grid: **30 minutes** | Simple availability; owner may document change in BUILD-PLAN only if still 30-min aligned |
| **D8** | **Single implicit resource** per tenant in v0 (“one chair”) | No staff calendar UI in MVP |
| **D9** | **Multi-tenant data model:** `tenant_id` on all tenant-owned rows; public URLs use **slug** | One DB for pilot |
| **D10** | Pilot tenant slug: **`altrudigitech-pilot`** (was `velvet-chair-demo`; generic for studio pilot, not salon demo CTA) |
| **D11** | Admin auth v0: **`ADMIN_PILOT_PASSWORD`** env (HTTP basic or form gate) | Speed; magic link in ROADMAP P3 |
| **D12** | Public book POST: **Turnstile** + light rate limit | Reuse studio patterns |
| **D13** | Notifications v0: **Resend email** only (guest + owner); **no SMS** | Cost + scope |
| **D14** | **No payments** in v0 (no Stripe, no deposits) | Scope |
| **D15** | **No calendar sync** in v0 (Google/Outlook) | Scope |
| **D16** | Git: booking work on **`feature/booking-pilot`**; client delivery on **`main`**; merge `main` → feature often | [GIT-AND-DELIVERY.md](./GIT-AND-DELIVERY.md) |
| **D17** | **Do not touch** `clients/shanaya/`, `clients/pracheenart/` for scheduler work; avoid unrelated edits to `workers/lead-form/` | Live / active client paths |
| **D18** | Marketing + `/sites/*` deploy only from **`main`**; salon “Book” CTA to pilot merges when owner approves | Pages Git integration |
| **D19** | Appointment **PII** (name, email, phone): pilot testing with fake or own inboxes; public launch needs privacy/terms update | PIPEDA awareness |
| **D20** | BUILD-PLAN tasks may flex; changing D1–D24 requires updating **this file** | Prevent silent drift |
| **D21** | **P0 = private pilot** (`noindex`, unlinked). **Salon-studio-demo keeps mock book UI** — no live CTA on `main`/demo until owner approves merge ([D18]) | Limit misuse; Reels use mock |
| **D22** | **P0 live URL:** `https://altrudigitech-booking-pilot.shiva-bhalla.workers.dev` (Worker + D1 on personal CF account). **`book.altrudigitech.com` deferred** until first real client: move Worker + D1 to studio account, enable route ([BUILD-PLAN.md](./BUILD-PLAN.md) deferred section) | Zone + `*.altrudigitech.com` live on studio account; workers.dev sufficient for private pilot |
| **D23** | **Guest book-ahead:** per-tenant `booking_horizon_days` in D1 (default **90**); enforce on book UI `max`, `GET /slots`, and `POST /appointments`. Admin edit of horizon deferred until first paying client | Salons need a finite window; pilot uses 90 for `altrudigitech-pilot` |
| **D24** | **One chair / one guest per local day:** at most one `confirmed` appointment per tenant per **local calendar day** (tenant TZ) per normalized **email**; if the new booking includes **phone**, also block when another confirmed that day shares the same normalized phone. **409** `guest_already_booked_today` | Reduces double-book abuse; cancel frees the day |

## Guest rules backlog (order — do not skip multi-login)

Single-chair v0; **no** staff logins or employer accounts in Scheduler ([ROADMAP.md](./ROADMAP.md) P3+).

| Step | Item | Status |
|------|------|--------|
| 1 | **D23** — `booking_horizon_days` (default 90) + server + UI | Done |
| 2 | **D24** — one **confirmed** per local day per email (phone when provided) → **409** | Done |
| 3 | BUILD-PLAN: 5 phone tests + double-book **409** | Open |
| 4 | Guest **cancel** via signed link in email (no account) | P1 / first beta |
| 5 | Guest **reschedule** (cancel + rebook or slot picker) | After cancel link |
| 6 | Admin UI for horizon + rules | When client needs ≠ 90 |
| 7 | Plan-tier feature flags | **After** priced Scheduler / P2 |

## Open items — resolved (defaults kept, 2026-12-28)

| ID | Decision |
|----|----------|
| **O1** | Target hostname `book.altrudigitech.com` (production branding; **not** P0 — use workers.dev per D22) |
| **O2** | Static HTML + vanilla JS served by booking Worker |
| **O3** | Worker `altrudigitech-booking-pilot` |
| **O4** | Route `book.altrudigitech.com/*` |

## Resolved elsewhere

- **Lead API** remains on existing Worker (`altrudigitech-studio-worker`); Scheduler does not move `/api/lead`.  
- **Client subdomains** (`*.altrudigitech.com`) unchanged for static sites.