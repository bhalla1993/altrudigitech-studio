# Roadmap — Altru Scheduler

**Pilot sprint:** [BUILD-PLAN.md](./BUILD-PLAN.md) (10 days × 4–6 h)

| Phase | Timing | Outcomes |
|-------|--------|----------|
| **P0 Pilot** | Current break (~10 days) | CF-deployed MVP; self-test; no public marketing launch |
| **P1 Pitch** | After P0 | Screen-share + 1–2 beta salons; manual tenant setup |
| **P2 Production hygiene** | First paying scheduler customer | Workers Paid if needed; privacy copy; remove `noindex`; uptime expectations |
| **P3 Admin UX** | +4–8 weeks optional | Magic-link admin; per-tenant password; audit log light |
| **P4 Scheduling depth** | Demand-driven | Multi-staff, buffers, blackout dates UI, iCal export |
| **P5 Money & reminders** | Demand-driven | Stripe deposits or SaaS billing; SMS optional |
| **P6 Workforce** | Separate product decision | Timesheet / employee — **not** Altru Scheduler v1 |

## P0 exit criteria → enter P1

- BUILD-PLAN north star complete ([MVP-SCOPE.md](./MVP-SCOPE.md))  
- README in `workers/booking/` with deploy steps  
- Owner recording ≤ 3 min demo for Reels/pitch  

## P1 exit criteria → enter P2

- At least one non-fake tenant configured  
- Written beta agreement (informal OK): support boundaries, data handling  
- Decision on monthly price (even if discounted beta)  

## Commercial placeholders (not locked)

| Idea | Notes |
|------|--------|
| **Bundled with Premium Hub** | TBD — do not promise in Starter $99 copy |
| **Standalone $/mo per location** | TBD after beta feedback |
| **Setup fee** | Could mirror Guided booking $35 for migration from Square |

## Dependencies on studio platform

| Need | Where |
|------|--------|
| Turnstile site/secret | `config/turnstile-site-key.mjs`, Worker secrets |
| Resend | Same as lead form |
| Template embed | `clients/*` on `main` when ready |
| Intake form | Optional later: “Want Altru Scheduler beta?” field |

## Changelog

| Date | Change |
|------|--------|
| 2026-12-25 | Initial roadmap with P0–P6 |