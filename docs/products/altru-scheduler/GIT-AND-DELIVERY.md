# Git and delivery workflow

## Branches

| Branch | Purpose | Deploys |
|--------|---------|---------|
| **`main`** | Live studio marketing, `clients/*`, production static sites | Cloudflare Pages on push |
| **`feature/booking-pilot`** | Altru Scheduler code + docs + optional salon CTA before public merge | Booking Worker manual deploy only |

Create feature branch from latest `main`:

```bash
git checkout main
git pull origin main
git checkout feature/booking-pilot   # or create: git checkout -b feature/booking-pilot
```

## Two lanes (parallel work)

### Lane A — Client sites (shanaya, pracheenart, shivabhalla, …)

1. `git checkout main`  
2. Edit `clients/{slug}/` only (or shared fix if truly shared)  
3. Commit + `git push origin main`  
4. Wait Pages **Success**; verify subdomain  

**Do not** block client fixes because booking sprint is active.

### Lane B — Altru Scheduler

1. `git checkout feature/booking-pilot`  
2. `git merge main` (start of session if `main` moved)  
3. Work under `workers/booking/` + scheduler docs  
4. `npm run deploy:booking` when ready (does not require merging to `main`)

## Merge policy

| Change | Target branch |
|--------|----------------|
| Booking Worker, D1, `workers/booking/` | `feature/booking-pilot` |
| Client content fixes | `main` |
| `package.json` scripts (additive only) | Either; prefer feature first, merge to `main` before others need them |
| Salon book URL to production | Merge feature → `main` when pilot URL stable |

## Do-not-touch (booking sprint)

See [DECISIONS.md](./DECISIONS.md) D17:

- `clients/shanaya/`  
- `clients/pracheenart/`  
- Unrelated refactors in `workers/lead-form/`  

Exception: **production incident** on lead API or subdomain routing → fix on `main`, then merge into feature.

## Commits

- Small commits per day/outcome OK.  
- Reference `BUILD-PLAN.md` day in message when useful.  
- Docs-only commits on feature branch are welcome.

## When pilot is ready for visitors

1. Deploy booking Worker (feature or `main`).  
2. Merge salon CTA + any marketing mention via PR or merge to `main`.  
3. Single Pages deploy; verify [DEPLOY.md](../../DEPLOY.md) (no dual deploy).  
4. Keep `noindex` until P2 in [ROADMAP.md](./ROADMAP.md).

## Push feature branch

Optional: `git push -u origin feature/booking-pilot` for backup — **does not** deploy booking to custom domain until Wrangler deploy + DNS.