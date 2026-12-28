# MVP scope — pilot v0

**Aligns with:** [DECISIONS.md](./DECISIONS.md) · **Build checklist:** [BUILD-PLAN.md](./BUILD-PLAN.md)

## In scope (pilot complete)

| Area | Deliverable |
|------|-------------|
| **Tenancy** | Tenants by slug; seed `altrudigitech-pilot` |
| **Services** | Name, duration (minutes), optional price label |
| **Hours** | Weekly open hours per tenant; closed days = no slots |
| **Blackouts** | Optional: manual blocked dates (minimal v0: weekly hours only OK for Day 1–7) |
| **Availability** | `GET` slots for `date` + `service_id`; 30-min grid; conflict with existing appointments |
| **Booking** | `POST` create appointment; server-side re-check; reject double book |
| **Public UI** | Mobile-first flow: service → date → time → contact → confirmation |
| **Admin** | Password gate; list appointments; cancel appointment |
| **Admin config (minimal)** | Edit weekly hours + services OR seed-only if behind schedule ([BUILD-PLAN.md](./BUILD-PLAN.md) Day 7) |
| **Email** | Resend: guest confirmation + owner notification (plain text OK) |
| **Abuse** | Turnstile on book POST; basic rate limit |
| **Deploy** | D1 + Worker on **workers.dev** (P0); `noindex`; **private pilot** (unlinked). `book.altrudigitech.com` when real client — [D22](./DECISIONS.md) · [BUILD-PLAN.md](./BUILD-PLAN.md) |
| **Demo hook** | **Deferred (D21):** salon-studio-demo stays **mock** book UI; live CTA → pilot only after owner approves merge to `main` |

## Out of scope (v0 — do not build without DECISIONS update)

- Stripe, deposits, invoices  
- SMS (Twilio)  
- Google Calendar / Outlook two-way sync  
- Multi-staff / per-artist calendars  
- Buffer time between appointments, room resources  
- Recurring appointments, waitlists  
- Client self-serve signup (tenants created via seed / admin SQL)  
- iOS/Android native apps  
- Employee management, timesheets, payroll  
- Automatic reminders cron (email reminders = ROADMAP)  
- Full white-label custom domains per tenant  

## Pilot “definition of done”

All must pass:

- [ ] Book on **deployed pilot** URL (not only localhost)  
- [ ] Row visible in D1; emails received (guest + owner)  
- [ ] Admin shows booking; cancel frees slot  
- [ ] Second book at same slot **fails** with clear message  
- [ ] Five manual tests on phone (LTE if possible)  
- [ ] `clients/shanaya`, `clients/pracheenart` unchanged unless separate client request on `main`  

## Scope change process

1. Owner requests change during build.  
2. If it’s **task order** or **UI detail** → update [BUILD-PLAN.md](./BUILD-PLAN.md) only.  
3. If it adds **payments, SMS, staff calendars, etc.** → update [ROADMAP.md](./ROADMAP.md) phase + confirm not in v0; do **not** silently add to sprint.  
4. If it contradicts **D1–D20** → update [DECISIONS.md](./DECISIONS.md) first.