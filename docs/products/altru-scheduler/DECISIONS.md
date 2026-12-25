# Locked decisions — Altru Scheduler

**Status:** Pilot  
**Last updated:** 2026-12-25  

Change **D1–D20** only deliberately: edit this file, bump **Last updated**, and note reason in [BUILD-PLAN.md](./BUILD-PLAN.md) progress or a git commit message.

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
| **D10** | Pilot tenant slug: **`velvet-chair-demo`** | Pairs with salon-studio-demo |
| **D11** | Admin auth v0: **`ADMIN_PILOT_PASSWORD`** env (HTTP basic or form gate) | Speed; magic link in ROADMAP P3 |
| **D12** | Public book POST: **Turnstile** + light rate limit | Reuse studio patterns |
| **D13** | Notifications v0: **Resend email** only (guest + owner); **no SMS** | Cost + scope |
| **D14** | **No payments** in v0 (no Stripe, no deposits) | Scope |
| **D15** | **No calendar sync** in v0 (Google/Outlook) | Scope |
| **D16** | Git: booking work on **`feature/booking-pilot`**; client delivery on **`main`**; merge `main` → feature often | [GIT-AND-DELIVERY.md](./GIT-AND-DELIVERY.md) |
| **D17** | **Do not touch** `clients/shanaya/`, `clients/pracheenart/` for scheduler work; avoid unrelated edits to `workers/lead-form/` | Live / active client paths |
| **D18** | Marketing + `/sites/*` deploy only from **`main`**; salon “Book” CTA to pilot merges when owner approves | Pages Git integration |
| **D19** | Appointment **PII** (name, email, phone): pilot testing with fake or own inboxes; public launch needs privacy/terms update | PIPEDA awareness |
| **D20** | BUILD-PLAN tasks may flex; changing D1–D19 requires updating **this file** | Prevent silent drift |

## Open (not locked — resolve during build)

| ID | Question | Default if no decision |
|----|----------|------------------------|
| **O1** | Subdomain: `book` vs `scheduler` | `book.altrudigitech.com` |
| **O2** | Public UI: static HTML served by Worker vs small bundled app | Static HTML + vanilla JS first |
| **O3** | Worker service name in Wrangler | `altrudigitech-booking-pilot` |
| **O4** | Route pattern | `book.altrudigitech.com/*` dedicated route |

## Resolved elsewhere

- **Lead API** remains on existing Worker (`altrudigitech-studio-worker`); Scheduler does not move `/api/lead`.  
- **Client subdomains** (`*.altrudigitech.com`) unchanged for static sites.