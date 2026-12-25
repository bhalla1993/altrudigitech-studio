# Build plan — 10-day pilot sprint

**Capacity:** 10 days × **4–6 hours** focused work  
**Branch:** `feature/booking-pilot`  
**Owner:** Shiva (solo, agent-assisted)

## Progress (update every session)

| Field | Value |
|-------|--------|
| **Current day** | — |
| **Last completed** | Docs + branch (2026-12-25) |
| **Blocked** | — |
| **Notes** | |

## North star (end of Day 10)

- [ ] Deployed pilot: service → date → time → submit → confirmation  
- [ ] D1 row + Resend (guest + owner)  
- [ ] Admin list + cancel  
- [ ] Salon demo can link to pilot URL (merge to `main` when approved)  
- [ ] 5 phone tests + 1 failed double-book  

**Not in 10 days:** Stripe, SMS, GCal, multi-staff.

---

## Before Day 1 (30–60 min)

- [x] Docs + `feature/booking-pilot` branch  
- [ ] Confirm O1/O2 in [DECISIONS.md](./DECISIONS.md) if deviating from defaults  

---

## Day 1 — Skeleton + schema (4–6 h)

**Outcome:** `wrangler dev` health; D1 migration v1; seed.

- [ ] `workers/booking/` scaffold (mirror lead-form layout)  
- [ ] `wrangler.toml` + `GET /health`  
- [ ] D1 create (local + remote pilot)  
- [ ] Migration: tenants, services, business_hours, appointments  
- [ ] Seed `velvet-chair-demo`  
- [ ] `workers/booking/README.md` — run + migrate commands  
- [ ] `package.json` scripts: `dev:booking`, `deploy:booking` (names ok)

---

## Day 2 — Read APIs + slots (4–6 h)

**Outcome:** `curl` returns slots for a date.

- [ ] `GET /v1/t/{slug}/services`  
- [ ] Slot generator (30 min, hours, overlaps)  
- [ ] Manual tests: closed day; booked slot removed  
- [ ] UTC storage + Toronto date input documented in code comments  

---

## Day 3 — POST + conflicts (4–6 h)

**Outcome:** Create appointment; reject double book.

- [ ] `POST /v1/t/{slug}/appointments`  
- [ ] Turnstile verify  
- [ ] Rate limit (IP or email)  
- [ ] 409 when slot taken  

---

## Day 4 — Public UI (4–6 h)

**Outcome:** Mobile HTML book flow end-to-end locally.

- [ ] Pages: service → date → time → details → done  
- [ ] Error UX for 409/400  
- [ ] Match salon palette loosely (optional)  

---

## Day 5 — Email + local E2E (4–6 h)

**Outcome:** Emails on book; 3 manual bookings.

- [ ] Resend guest + owner templates (text OK)  
- [ ] `.dev.vars` secrets wired  
- [ ] Fix top 3 bugs from testing  

---

## Day 6 — Admin read/cancel (4–6 h)

**Outcome:** See and cancel appointments.

- [ ] `ADMIN_PILOT_PASSWORD` gate  
- [ ] List by date range  
- [ ] Cancel → status + freed slot  

---

## Day 7 — Admin config (4–6 h) — *cut if behind*

**Outcome:** Edit hours/services without SQL.

- [ ] Minimal hours editor  
- [ ] Minimal services editor  
- **OR** defer: seed/SQL only (note in Progress)  

---

## Day 8 — Deploy pilot CF (4–6 h)

**Outcome:** Live on `book.altrudigitech.com`.

- [ ] Deploy Worker + D1 bindings  
- [ ] Production secrets  
- [ ] DNS route  
- [ ] `noindex` / robots  
- [ ] Smoke test from phone (LTE)  

---

## Day 9 — Salon hook + polish (4–6 h)

**Outcome:** Pitch-ready path from demo template.

- [ ] `salon-studio-demo` book CTA → pilot (on feature branch)  
- [ ] Decide mock vs live label for Reels  
- [ ] Short screen recording for yourself  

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
4. **Cut third:** Salon polish → plain link only  

## Daily rhythm (4–6 h)

1. **0:00–0:20** — merge `main` → feature; pick 3 checkboxes  
2. **0:20–3:00** — build one feature  
3. **3:00–3:30** — phone test + notes  
4. **3:30–4:00** — update this file Progress + one “tomorrow first task”  