# Build plan — 10-day pilot sprint

**Capacity:** 10 days × **4–6 hours** focused work  
**Branch:** `feature/booking-pilot`  
**Owner:** Shiva (solo, agent-assisted)

## Progress (update every session)

| Field | Value |
|-------|--------|
| **Current day** | **8 → 9–10** |
| **Last completed** | Day 8: live pilot on **workers.dev**; book + admin + Resend (guest + owner) on phone; owner inbox `altrudigitech.studio@gmail.com` (migration `0004`) |
| **Blocked** | — |
| **Notes** | **`book.altrudigitech.com` deferred** until first real client — [Deferred: custom domain](#deferred-bookaltrudigitechcom-first-real-client). Pilot URL: `https://altrudigitech-booking-pilot.shiva-bhalla.workers.dev`. **D23** horizon (90d, `0006`) + **D24** one confirmed booking per local day per email/phone — [DECISIONS.md](./DECISIONS.md) backlog step 3 = phone tests. |

## Pilot mode (locked 2026-12-28)

**Private pilot** — not marketed, not linked from marketing or `salon-studio-demo`.

| Do | Do not (this sprint) |
|----|----------------------|
| Pilot on **workers.dev** for book + admin + email testing | Link live book URL from salon-studio-demo or `main` Pages |
| `noindex` + robots on book HTML; Turnstile + rate limits | Treat URL as “secret” — anyone with the link can book |
| Resend on pilot (guest + owner on book/cancel) | Expose as “live booking” on Reels/GBP |
| LTE / phone tests (you only; share workers.dev ad hoc if needed) | Merge salon CTA or `book.*` until real client ([D22](./DECISIONS.md)) |

See [DECISIONS.md](./DECISIONS.md) **D21**, **D22**, and Day 8 checklist below.

## North star (end of Day 10)

- [x] Deployed **private** pilot on **workers.dev**: service → date → time → submit → confirmation  
- [x] D1 row + Resend (guest + owner) on pilot  
- [x] Admin list + cancel on pilot  
- [ ] 5 phone tests + 1 failed double-book (on pilot)  
- [x] Salon **mock** book UI unchanged on demo (**post-pilot:** wire CTA when approved; **`book.*`** when real client — D22)  

**Not in 10 days:** Stripe, SMS, GCal, multi-staff, public salon hook.

---

## Before Day 1 (30–60 min)

- [x] Docs + `feature/booking-pilot` branch  
- [x] O1/O2 confirmed — defaults kept (`book.altrudigitech.com`, static HTML + JS); see [DECISIONS.md](./DECISIONS.md)  

---

## Day 1 — Skeleton + schema (4–6 h)

**Outcome:** `wrangler dev` health; D1 migration v1; seed.

- [x] `workers/booking/` scaffold (mirror lead-form layout)  
- [x] `wrangler.toml` + `GET /health`  
- [x] D1 create (local + remote pilot)  
- [x] Migration: tenants, services, business_hours, appointments  
- [x] Seed `altrudigitech-pilot`  
- [x] `workers/booking/README.md` — run + migrate commands  
- [x] `package.json` scripts: `dev:booking`, `deploy:booking` (names ok)

---

## Day 2 — Read APIs + slots (4–6 h)

**Outcome:** `curl` returns slots for a date.

- [x] `GET /v1/t/{slug}/services`  
- [x] `GET /v1/t/{slug}/slots?date=&service_id=`  
- [x] Slot generator (30 min, hours, overlaps)  
- [x] Manual tests: closed day; booked slot removed  
- [x] UTC storage + Toronto date input documented in code comments  

---

## Day 3 — POST + conflicts (4–6 h)

**Outcome:** Create appointment; reject double book.

- [x] `POST /v1/t/{slug}/appointments`  
- [x] Turnstile verify  
- [x] Rate limit (IP or email)  
- [x] 409 when slot taken  

---

## Day 4 — Public UI (4–6 h)

**Outcome:** Mobile HTML book flow end-to-end locally.

- [x] Pages: service → date → time → details → done  
- [x] Error UX for 409/400  
- [x] Match salon palette loosely (optional)  

---

## Day 5 — Email + local E2E (4–6 h)

**Outcome:** Emails on book; 3 manual bookings.

- [x] Resend guest + owner templates (text OK)  
- [x] Local `BOOKING_NOTIFY_MODE=log` → wrangler terminal; pilot `resend` + secrets  
- [x] Fix top 3 bugs from testing (as you find them in E2E)  

---

## Day 6 — Admin read/cancel (4–6 h)

**Outcome:** See and cancel appointments.

- [x] `ADMIN_PILOT_PASSWORD` gate  
- [x] List by date range  
- [x] Cancel → status + freed slot  
- [x] Cancel emails — same as book (`log` locally / Resend on pilot; guest + owner)  

---

## Day 7 — Admin config (4–6 h) — *cut if behind*

**Outcome:** Edit hours/services without SQL.

- [x] Minimal hours editor  
- [x] Minimal services editor  

---

## Day 7b — Pre-deploy readiness (optional, 1–2 h)

**Outcome:** No surprises on first `deploy:booking`.

- [x] `npm run booking:d1:migrate:remote` — remote D1 matches local migrations + seed  
- [x] Root `.dev.vars`: secrets + strong **`ADMIN_PILOT_PASSWORD`**  
- [x] Turnstile: **`altrudigitech-booking-pilot.shiva-bhalla.workers.dev`** (and optionally `book.*` later)  
- [x] `[[routes]]` for `book.*` **left commented** — workers.dev pilot ([D22](./DECISIONS.md))  

---

## Day 8 — Deploy private pilot CF (4–6 h)

**Outcome:** Live pilot for owner testing (`noindex`, unlinked). **P0 uses workers.dev**; `book.altrudigitech.com` is [deferred](#deferred-bookaltrudigitechcom-first-real-client).

- [x] Deploy Worker + D1 bindings (`npm run deploy:booking`)  
- [x] Production secrets on **booking** Worker: `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `ADMIN_PILOT_PASSWORD`, `STUDIO_LEAD_EMAIL`  
- [x] Worker var `BOOKING_NOTIFY_MODE=resend` on pilot (not `log`)  
- [x] Do **not** set `ALLOW_BOOKING_DEV_SKIP_TURNSTILE` in production  
- [x] **Deferred:** DNS route `book.altrudigitech.com/*` (studio CF account + D1 — D22)  
- [x] `noindex` (HTML) + `robots.txt` on book host  
- [x] Smoke test from phone: book + email + `/admin/` cancel  

---

## Deferred: `book.altrudigitech.com` (first real client)

Do **when you have a real scheduler client** (or want on-brand URL), not required for P0.

- [ ] Create D1 `altrudigitech-booking-pilot` on **studio** Cloudflare account (`b192fda0…`; zone owner)  
- [ ] Update `workers/booking/wrangler.toml`: `account_id`, `database_id`; `npm run booking:d1:migrate:remote`  
- [ ] Deploy with API token that has **Workers + D1** edit on studio account (or `wrangler login` as studio)  
- [ ] Uncomment `[[routes]]` `book.altrudigitech.com/*`; resolve precedence vs lead Worker `*.altrudigitech.com`  
- [ ] Turnstile hostname **`book.altrudigitech.com`**; smoke book + admin + email on LTE  
- [ ] Optional: export/copy appointment rows from personal-account D1 if needed  

Details: `workers/booking/README.md` — **Cloudflare accounts**.

---

## Day 9 — Pitch materials (private pilot) (4–6 h)

**Outcome:** Demo story without exposing live booking publicly.

- [x] **Deferred:** `salon-studio-demo` book CTA → pilot — keep **mock** in-template book UI for Reels/portfolio  
- [ ] Label strategy: Reels/site say **mock booking** / “concept”; live `book.*` URL **not** in public copy this sprint  
- [ ] Optional: short screen recording using **unlisted** workers.dev pilot URL (for you only)  
- [ ] Note in ROADMAP or DECISIONS when to wire salon CTA (`main` + owner approval)  

---

## Day 10 — Hardening + backlog (4–6 h)

**Outcome:** Known limits documented; backlog ordered.

- [ ] DST / Jan vs Jun spot check  
- [ ] Two-tab double-book attempt  
- [ ] Update [ROADMAP.md](./ROADMAP.md) changelog if needed  
- [ ] Ordered backlog: magic link, staff, Stripe, SMS, embed iframe  

---

## If behind — cut order

1. **Never cut:** Day 2 slots, Day 3 POST, Day 8 deploy  
2. **Cut first:** Day 7 admin config  
3. **Cut second:** Email HTML → plain text only  
4. **Cut third:** Salon polish → defer live CTA (already deferred for private pilot)  

## Daily rhythm (4–6 h)

1. **0:00–0:20** — merge `main` → feature; pick 3 checkboxes  
2. **0:20–3:00** — build one feature  
3. **3:00–3:30** — phone test + notes  
4. **3:30–4:00** — update this file Progress + one “tomorrow first task”  