# Deploy to Cloudflare

Production: **`https://altrudigitech.com`** (Pages project **`altrudigitech-studio`**).

**Default path:** push to **`main`** — Git builds on Cloudflare Pages (`npm ci && npm run build`). Turnstile site key is in **`config/turnstile-site-key.mjs`** (no Pages env vars required).

**Related:** [PAGES_GIT.md](./PAGES_GIT.md) · [WORKER_ROUTES.md](./WORKER_ROUTES.md) · [EMAIL_ROUTING.md](./EMAIL_ROUTING.md)

---

## Marketing site (Pages)

| When | Command |
|------|---------|
| Normal release | `git push origin main` — wait until Pages shows **Success** |
| Emergency / skip Git queue | `npm run deploy:cf` (requires `.dev.vars` with `CLOUDFLARE_*`) |

**Do not** `git push` and `npm run deploy:cf` back-to-back on the same change. Two production uploads can briefly serve `index.html` that references removed `/assets/*.js` chunks → blank screen and console MIME errors. Pick **one** path per release.

### One-time Wrangler setup

```bash
npx wrangler login
```

Optional non-interactive deploy — `.dev.vars`:

```env
CLOUDFLARE_API_TOKEN=...
CLOUDFLARE_ACCOUNT_ID=...
```

First manual project create (if needed):

```bash
npx wrangler pages project create altrudigitech-studio --production-branch=main
```

`npm run deploy:cf` runs `npm run build` then `wrangler pages deploy dist` with **`--skip-caching`** so every `/assets/*` file is uploaded (avoids blank SPA from deduped Wrangler uploads).

### Blank screen / “Expected JavaScript module” after deploy

Usually **stale `index.html`** or **missing chunk** while SPA fallback served HTML for `/assets/*.js`. In-repo fix: `functions/[[path]].js` returns **404** for missing `/assets/*`; `public/_headers` sets **no-cache** on HTML. (`_redirects` cannot emit 404 on Pages — see Cloudflare redirects docs.)

| Step | Action |
|------|--------|
| 1 | Cloudflare → **altrudigitech-studio** → confirm latest deployment **Success** |
| 2 | **Caching** → **Purge Everything** (or purge `https://altrudigitech.com/`) once |
| 3 | Browser: private window, or clear site data for `altrudigitech.com` |
| 4 | Going forward: one deploy path per release (Git **or** `deploy:cf`, not both at once) |

### Verify after deploy

| URL | What |
|-----|------|
| `https://altrudigitech.com/pricing` | SPA deep link (**200**) |
| `https://altrudigitech.com/contact` | Intake form |
| `https://altrudigitech.com/live-projects` | Lazy-loaded route (must render, not white screen) |
| `https://altrudigitech.com/templates` | Lazy-loaded route |
| `https://altrudigitech.com/sites/shivabhalla/` | Portfolio via apex path |
| `https://shivabhalla.altrudigitech.com/` | Same site via Worker subdomain |

```bash
npm run build && npm run verify:pages-assets
npm run verify:subdomains
```

Optional: test a **preview** deployment before the custom domain updates:

```bash
npm run verify:pages-assets -- --origin https://<short-id>.altrudigitech-studio.pages.dev
```

---

## Incident playbook — blank SPA / missing `/assets/*.js`

**Why this doc exists:** On **2025-12-01** production briefly served a **white screen** on `/live-projects`, `/templates`, and other lazy-loaded routes after a release that included **thumbnails + portfolio** work. Clients saw a blank page while the console reported **404** on hashed chunks and **“Failed to fetch dynamically imported module.”** The marketing HTML shell loaded, but React never mounted.

### What users see

- Page stays **white** (header/footer from `index.html` may flash, then nothing).
- DevTools **Console:** `GET …/assets/<chunk>.js` **404** and `TypeError: Failed to fetch dynamically imported module` (often `Layout-….js`, `listItemTextClasses-….js`, `Stack-….js`, route chunks like `LiveProjectsPage-….js` / `TemplatesPage-….js`).
- **Network:** some `/assets/*.js` return **200** (CDN **HIT** on an older copy), others **404** `text/plain` **Not Found** — looks **random** across browsers or incognito vs normal.

### Root cause (what went wrong)

| Factor | What happened |
|--------|----------------|
| **Two deploy paths on one release** | `git push` (Cloudflare Git build) **and** one or more **`npm run deploy:cf`** (Wrangler) within **minutes** on the **same commit**. |
| **Multiple “production” deployments** | Several uploads landed back-to-back; production could reference **`index.html` + main bundle** from one deployment while **some chunks were not attached** to that deployment’s file manifest. |
| **Wrangler upload dedupe (pre-fix)** | Default deploy could log *“Uploaded 0 files (257 already uploaded)”* — blobs exist in storage, but the **new deployment** might not **link** every file `index.html` and Vite’s main bundle expect. **`scripts/deploy-cf.sh`** now passes **`--skip-caching`** so all files upload every Wrangler deploy. |
| **CDN caching** | `public/_headers` marks hashed assets **`immutable`** (long cache). A **cache HIT** can hide a missing chunk at origin; a **miss** → **404** → broken dynamic `import()`. |
| **In-repo mitigation** | `functions/[[path]].js` returns **404** for missing `/assets/*` instead of SPA HTML (avoids MIME “expected JavaScript” noise). HTML routes use **no-cache** so new chunk hashes can load after a good deploy. |

This was **not** a bug in `/live-projects` or `/templates` page code — it was **hosting / deploy coherence**.

### Golden rules (do not repeat)

1. **One path per release:** either **`git push origin main`** **or** **`npm run deploy:cf`** — **never both** within the same few minutes for the same change.
2. **Wait:** after `git push`, wait until Cloudflare → **altrudigitech-studio** → **Deployments** shows **Success** before any manual Wrangler deploy.
3. **After `deploy:cf` only:** do not immediately `git push` the same tree unless you accept a **second** Git build; prefer **one** emergency Wrangler deploy, verify, then commit docs-only later.
4. **Always verify** before telling clients the site is live:

   ```bash
   npm run build && npm run verify:pages-assets
   ```

5. **If you used `deploy:cf`:** confirm Wrangler printed **`Uploaded N files`** with **N = full file count** (not *0 files uploaded* with everything “already uploaded”) unless you have already verified chunks on that deployment URL.

### Normal release checklist

1. `git push origin main`
2. Dashboard → deployment **Success** on branch **`main`**
3. `npm run build && npm run verify:pages-assets`
4. Spot-check in **incognito:** `/`, `/live-projects`, `/templates`, `/contact`
5. `npm run verify:subdomains` if you changed client sites or Worker routes

### Emergency release (`deploy:cf` only)

Use when Git queue is slow or you must restore production **now**.

1. **Do not** push to `main` in the same session unless you will **only** wait for Git (no Wrangler).
2. `npm run deploy:cf` (includes **`--skip-caching`**)
3. Note the preview URL Wrangler prints (`https://<short-id>.altrudigitech-studio.pages.dev`)
4. `npm run verify:pages-assets -- --origin https://<short-id>.altrudigitech-studio.pages.dev`
5. When that passes, `npm run verify:pages-assets` against **`https://altrudigitech.com`**
6. Purge cache (dashboard) if clients still see white screens on a good verify

### Recovery — site is blank right now

| Step | Action |
|------|--------|
| 1 | `npm run build && npm run verify:pages-assets` — note which chunks **FAIL** |
| 2 | Cloudflare → **Workers & Pages** → **altrudigitech-studio** → **Deployments** — find the last deployment where **all** checks passed (preview URL works in incognito) |
| 3 | **Rollback** to that deployment (⋯ menu → **Rollback to this deployment**) **or** run one clean **`npm run deploy:cf`** and re-verify (Wrangler only; no concurrent Git build) |
| 4 | **Caching** → **Purge Everything** (or purge `https://altrudigitech.com/`) once |
| 5 | Clients: **hard refresh** or **incognito** |
| 6 | Post-incident: confirm only **one** deploy path was used going forward |

**Rollback via API** (optional; needs `.dev.vars` `CLOUDFLARE_*`): deployment ID from the dashboard URL (`…/view/altrudigitech-studio/<uuid>`):

```bash
# Example — replace DEPLOYMENT_ID with a known-good deployment UUID
curl -s -X POST \
  "https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/pages/projects/altrudigitech-studio/deployments/DEPLOYMENT_ID/rollback" \
  -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
  -H "Content-Type: application/json"
```

If the API returns *“cannot rollback to the deployment that is currently in production”*, production is already on that build — focus on **cache purge** and **verify:pages-assets**.

### What we did wrong (2025-12-01) — memory hook

- Same release: **push + multiple `deploy:cf`** while iterating on thumbnails / live projects.
- Treated “curl shows 200” as “site is fine” while **module `import()`** still hit **404** on cache miss.
- Did not run a **chunk manifest check** before clients were sent to the site.

**Prevention committed in repo:** `scripts/deploy-cf.sh` → **`--skip-caching`**; this section + **`npm run verify:pages-assets`**.

---

## Worker (API + subdomain routing)

```bash
npm run deploy:worker   # hosts.json, /api/lead, routes
npm run dev:worker      # local :8787
npm run test:resend     # needs .dev.vars
```

Secrets sync from `.dev.vars` when set: `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `STUDIO_LEAD_EMAIL`.

---

## Do not use for production

- `npm run deploy` — legacy **gh-pages** to retired **`altruism`** repo.

## LocalTopSpot

**localtopspot.ca** is a separate project — not deployed from this repo.