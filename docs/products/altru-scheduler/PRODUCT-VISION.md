# Product vision — Altru Scheduler

**Last updated:** 2026-12-25

## Problem

AltruDigiTech **$99 Starter Hub** sites look professional and include a **book or contact** path via Square, Calendly, Cal.com, Tally, or the studio lead form. Templates such as **salon-studio-demo** include a **mock** scheduler for Reels—clients still rely on third-party tools for real holds.

**Altru Scheduler** is a future **hosted booking path** that matches the Starter aesthetic, lives on Altru infrastructure, and can be pitched as an upsell without replacing the Starter deliverable until we choose to productize it.

## Who it’s for (v0)

| Segment | v0 fit |
|---------|--------|
| Solo / micro salon (1 chair mental model) | **Primary** |
| Nail / brow studio, small trade with appointment slots | **Primary** |
| Multi-staff floor with per-person calendars | **Later** (ROADMAP P4) |
| Payroll, timesheets, HR | **Not this product** (separate vision) |

## Goals

### Pilot (current phase)

- Deploy on Cloudflare (Worker + D1) at **~$0** infra while self-testing.  
- **No public launch** — pitch “beta” screen-share only.  
- Replace or complement mock booking on **salon-studio-demo** with a real pilot URL when ready.  
- Prove: slot selection → DB row → guest + owner email → admin cancel.

### Post-pilot (not committed dates)

- 1–2 real businesses on beta with manual onboarding.  
- Pricing (e.g. monthly per location) **after** first happy pilot user.  
- Workers Paid ($5/mo) when traffic or reliability warrants it.

## Relation to $99 Starter Hub

| Starter ($99) | Altru Scheduler |
|---------------|-----------------|
| One-page site, subdomain hosting | Optional add-on / separate SKU later |
| Connect **client-owned** Square/Cal.com/etc. | **Altru-hosted** book flow |
| Documented in [siteData.js](../../../src/utils/siteData.js) `starterNotIncluded`: no ongoing calendar management | Scheduler **is** calendar product when sold |

Until Scheduler is launched and priced, **sales copy stays honest**: Starter includes wiring **their** tool; Scheduler is **preview / beta** only.

## Success metrics (pilot)

- [ ] Builder completes 10 test bookings on phone + desktop.  
- [ ] Double-book attempt fails cleanly on one slot.  
- [ ] One screen-recorded pitch flow (salon template → book → confirm email).  
- [ ] No regression to live client sites on `main` (shanaya, pracheenart, shivabhalla).

## Non-goals (vision guardrails)

- Competing with Square on payments in v0.  
- Building workforce / timesheet / payroll (different compliance surface).  
- Mobile native apps.  
- Marketplace “find any salon” discovery.

## Reference demo

- Template: `clients/salon-studio-demo/`  
- Pilot tenant slug: `altrudigitech-pilot` ([DECISIONS.md](./DECISIONS.md) D10)