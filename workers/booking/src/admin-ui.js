const HTML_HEADERS = { 'Content-Type': 'text/html; charset=utf-8' }
const ADMIN_ROUTE = /^\/admin\/?$/

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function adminPageHtml({ defaultTenant }) {
  const tenant = escapeHtml(defaultTenant)
  return `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Altru Scheduler · Admin</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
  <link rel="stylesheet" href="/admin.css" />
</head>
<body data-default-tenant="${tenant}">
  <div class="admin-shell">
    <header class="admin-brand">
      <h1>Altru Scheduler</h1>
      <p>Pilot admin</p>
    </header>

    <section id="panel-login" class="card">
      <h2>Sign in</h2>
      <p class="hint">Local default in <code>workers/booking/.dev.vars</code>: <code>pilot-local-dev</code></p>
      <form id="login-form">
        <label for="login-password">Password</label>
        <input id="login-password" type="password" autocomplete="current-password" required />
        <button type="submit" class="primary">Sign in</button>
      </form>
    </section>

    <section id="panel-app" class="hidden">
      <div class="toolbar app-toolbar">
        <nav class="admin-tabs" aria-label="Admin sections">
          <button type="button" class="tab on" data-tab="appointments">Appointments</button>
          <button type="button" class="tab" data-tab="hours">Hours</button>
          <button type="button" class="tab" data-tab="services">Services</button>
        </nav>
        <button type="button" id="btn-logout" class="ghost sm">Sign out</button>
      </div>

      <div id="admin-alert" class="alert hidden" role="alert"></div>

      <div class="business-bar card" id="business-bar">
        <p class="business-bar-kicker">Business location</p>
        <select id="business-picker" class="business-picker" aria-label="Business location"></select>
        <p id="business-solo-name" class="business-solo-name hidden"></p>
        <p class="hint business-bar-hint">Bookings use this name on your public page. Changing the web address is handled by AltruDigiTech — not in this admin.</p>
      </div>

      <div id="tab-appointments" class="card tab-panel">
        <h2>Appointments</h2>
        <form id="filter-form" class="filters">
          <div class="filter-field">
            <label for="filter-from">From</label>
            <div class="date-field">
              <input id="filter-from" name="from" type="date" required />
            </div>
          </div>
          <div class="filter-field">
            <label for="filter-to">To</label>
            <div class="date-field">
              <input id="filter-to" name="to" type="date" required />
            </div>
          </div>
          <label class="filter-field filter-field--select">Status
            <select id="filter-status" name="status">
              <option value="all">All</option>
              <option value="confirmed" selected>Confirmed only</option>
              <option value="cancelled">Cancelled only</option>
            </select>
          </label>
          <button type="submit" class="primary">Load</button>
        </form>
        <div id="appt-list" class="appt-list"></div>
      </div>

      <div id="tab-hours" class="card tab-panel hidden">
        <h2>Weekly schedule</h2>
        <p id="hours-timezone-hint" class="hint">Set open and close times for each day. Closed days show no booking times.</p>
        <form id="hours-form">
          <div id="hours-grid" class="hours-grid"></div>
          <button type="submit" class="primary">Save schedule</button>
        </form>
      </div>

      <div id="tab-services" class="card tab-panel hidden">
        <h2>Services</h2>
        <p id="services-limit-hint" class="hint">Use <strong>Add service</strong> for a form at the top of the list. ↑↓ to reorder, then <strong>Save order</strong>.</p>
        <div id="services-toolbar" class="services-toolbar">
          <button type="button" id="btn-add-service" class="primary sm">Add service</button>
          <button type="button" id="btn-services-reload" class="ghost sm">Reload</button>
        </div>
        <div id="services-editor" class="services-list" aria-live="polite"></div>
        <div id="services-order-bar" class="services-order-bar hidden">
          <p class="hint order-bar-hint">Order changed — save once when you are done.</p>
          <div class="order-bar-actions">
            <button type="button" id="btn-discard-order" class="ghost sm">Discard</button>
            <button type="button" id="btn-save-order" class="primary">Save order</button>
          </div>
        </div>
      </div>
    </section>
  </div>
  <script src="/admin.js" defer></script>
</body>
</html>`
}

export function handleAdminUi(request, path) {
  if (!ADMIN_ROUTE.test(path) || request.method !== 'GET') return null
  const defaultTenant = 'altrudigitech-pilot'
  return new Response(adminPageHtml({ defaultTenant }), { status: 200, headers: HTML_HEADERS })
}