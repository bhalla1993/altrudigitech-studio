import { getTenantBySlug } from './db.js'

const BOOK_ROUTE = /^\/t\/([^/]+)\/?$/

const HTML_HEADERS = { 'Content-Type': 'text/html; charset=utf-8' }

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function devTurnstileSkipped(env) {
  return env.ALLOW_BOOKING_DEV_SKIP_TURNSTILE === 'true' || env.ALLOW_BOOKING_DEV_SKIP_TURNSTILE === '1'
}

function bookPageHtml({ slug, displayName, turnstileSiteKey }) {
  const title = displayName ? `Book · ${displayName}` : `Book · ${slug}`
  const turnstileScript = turnstileSiteKey
    ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer onload="document.dispatchEvent(new Event(\'turnstile-loaded\'))"></script>'
    : ''

  return `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="theme-color" content="#eae5df" />
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
  ${turnstileScript}
</head>
<body
  data-slug="${escapeHtml(slug)}"
  data-turnstile-site-key="${escapeHtml(turnstileSiteKey)}"
>
  <div class="shell">
    <header class="brand">
      <h1>${escapeHtml(displayName || slug)}</h1>
      <p>Book an appointment</p>
    </header>

    <nav id="steps" class="steps" aria-label="Progress">
      <span></span><span></span><span></span><span></span>
    </nav>

    <div id="alert" class="alert hidden" role="alert"></div>

    <main class="card">
      <section id="panel-service">
        <h2>Choose a service</h2>
        <p class="hint">Step 1 of 4</p>
        <div id="service-list" class="list"></div>
      </section>

      <section id="panel-date" class="hidden">
        <h2>Pick a date</h2>
        <p class="hint">Step 2 of 4 · Times are in Toronto</p>
        <p id="date-closed-hint" class="hint hidden"></p>
        <p id="date-horizon-hint" class="hint">You can book up to 90 days ahead.</p>
        <label for="date-input">Date</label>
        <div class="date-field">
          <input id="date-input" type="date" required />
        </div>
      </section>

      <section id="panel-time" class="hidden">
        <h2>Choose a time</h2>
        <p id="slot-hint" class="hint">Step 3 of 4</p>
        <div id="slot-grid" class="slot-grid"></div>
      </section>

      <section id="panel-details" class="hidden">
        <h2>Your details</h2>
        <p class="hint">Step 4 of 4</p>
        <form id="details-form">
          <label for="field-name">Name</label>
          <input id="field-name" name="name" type="text" autocomplete="name" required maxlength="120" />

          <label for="field-email">Email</label>
          <input id="field-email" name="email" type="email" autocomplete="email" required />

          <label for="field-phone">Phone <span class="hint">(optional)</span></label>
          <input id="field-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" />

          <div id="turnstile" class="turnstile"></div>
        </form>
      </section>

      <section id="panel-done" class="hidden done">
        <h2>You're booked</h2>
        <p class="hint">Confirmation details</p>
        <div id="done-summary"></div>
      </section>

      <div class="nav" id="nav-main">
        <button type="button" id="btn-back" class="ghost hidden">Back</button>
        <button type="button" id="btn-next" class="primary">Continue</button>
        <button type="submit" id="btn-submit" class="primary hidden" form="details-form">Confirm booking</button>
        <button type="button" id="btn-another" class="primary hidden">Book another</button>
      </div>
    </main>
  </div>
  <script src="/app.js" defer></script>
</body>
</html>`
}

export async function handleBookUi(request, env, path) {
  const match = path.match(BOOK_ROUTE)
  if (!match || request.method !== 'GET') return null

  const slug = match[1]
  const tenant = await getTenantBySlug(env.DB, slug)
  if (!tenant) {
    return new Response('Tenant not found', { status: 404, headers: HTML_HEADERS })
  }

  const showTurnstile = !devTurnstileSkipped(env)
  const turnstileSiteKey = showTurnstile ? env.TURNSTILE_SITE_KEY || '' : ''

  const html = bookPageHtml({
    slug,
    displayName: tenant.display_name,
    turnstileSiteKey,
  })

  return new Response(html, { status: 200, headers: HTML_HEADERS })
}
