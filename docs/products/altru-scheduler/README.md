# Altru Scheduler (booking product)

**Internal product name:** Altru Scheduler  
**Code location (when built):** `workers/booking/`  
**Status:** Pilot — not sold publicly; not promised on $99 Starter until priced and launched  
**Work branch:** `feature/booking-pilot`  
**Production branch (studio + client sites):** `main` → Cloudflare Pages auto-deploy

## New chat / new agent — read in order

1. [AGENT-CONTEXT.md](./AGENT-CONTEXT.md) — paste prompt, paths, commands  
2. [DECISIONS.md](./DECISIONS.md) — locked; do not contradict without updating that file  
3. [MVP-SCOPE.md](./MVP-SCOPE.md) — in / out of v0  
4. [BUILD-PLAN.md](./BUILD-PLAN.md) — daily checkboxes; update progress at top  

Then skim [ARCHITECTURE.md](./ARCHITECTURE.md) and [API.md](./API.md) before coding.

## Parent repo docs

- [START_HERE.md](../../START_HERE.md) — clone, secrets, studio commands  
- [DEPLOY.md](../../DEPLOY.md) — **one deploy path per release** (avoid blank SPA)  
- [WORKER_ROUTES.md](../../WORKER_ROUTES.md) — existing lead Worker routes  

## One-liner

Multi-tenant appointment scheduling for AltruDigiTech clients: public book flow, email confirmations, simple admin — link/embed from templates (e.g. `salon-studio-demo`). **Pilot v0:** no Stripe, no SMS, no calendar sync.

## Owner

Solo build (agent-assisted). Task-level scope tweaks go in [BUILD-PLAN.md](./BUILD-PLAN.md) or [ROADMAP.md](./ROADMAP.md). Vision and locked constraints live in [DECISIONS.md](./DECISIONS.md).

## Doc index

| File | Purpose |
|------|---------|
| [PRODUCT-VISION.md](./PRODUCT-VISION.md) | Why, who, relation to Starter Hub |
| [DECISIONS.md](./DECISIONS.md) | Locked D1–D20 + open items |
| [MVP-SCOPE.md](./MVP-SCOPE.md) | Pilot definition of done |
| [ROADMAP.md](./ROADMAP.md) | Phases after MVP |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Workers, D1, domains, deploy |
| [DATA-MODEL.md](./DATA-MODEL.md) | Tables, time rules |
| [API.md](./API.md) | HTTP surface v0 |
| [BUILD-PLAN.md](./BUILD-PLAN.md) | 10-day sprint (4–6 h/day) |
| [GIT-AND-DELIVERY.md](./GIT-AND-DELIVERY.md) | `main` vs feature branch |
| [OPS-AND-COSTS.md](./OPS-AND-COSTS.md) | Cloudflare / Resend at pilot scale |