(function () {
  const defaultTenant = document.body.dataset.defaultTenant || 'altrudigitech-pilot'
  const AUTH_KEY = 'booking_admin_token'

  function getStoredToken() {
    try {
      return sessionStorage.getItem(AUTH_KEY) || ''
    } catch {
      return ''
    }
  }

  function setStoredToken(token) {
    try {
      if (token) sessionStorage.setItem(AUTH_KEY, token)
      else sessionStorage.removeItem(AUTH_KEY)
    } catch {
      /* private mode */
    }
  }

  const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  let activeTab = 'appointments'

  const el = {
    loginPanel: document.getElementById('panel-login'),
    appPanel: document.getElementById('panel-app'),
    loginForm: document.getElementById('login-form'),
    password: document.getElementById('login-password'),
    filterForm: document.getElementById('filter-form'),
    businessPicker: document.getElementById('business-picker'),
    businessSoloName: document.getElementById('business-solo-name'),
    businessBar: document.getElementById('business-bar'),
    from: document.getElementById('filter-from'),
    to: document.getElementById('filter-to'),
    status: document.getElementById('filter-status'),
    list: document.getElementById('appt-list'),
    alert: document.getElementById('admin-alert'),
    logout: document.getElementById('btn-logout'),
    tabs: document.querySelectorAll('.admin-tabs .tab'),
    tabPanels: {
      appointments: document.getElementById('tab-appointments'),
      hours: document.getElementById('tab-hours'),
      services: document.getElementById('tab-services'),
    },
    hoursForm: document.getElementById('hours-form'),
    hoursGrid: document.getElementById('hours-grid'),
    hoursTimezoneHint: document.getElementById('hours-timezone-hint'),
    servicesEditor: document.getElementById('services-editor'),
    servicesToolbar: document.getElementById('services-toolbar'),
    servicesReload: document.getElementById('btn-services-reload'),
    addServiceBtn: document.getElementById('btn-add-service'),
    servicesLimitHint: document.getElementById('services-limit-hint'),
    servicesOrderBar: document.getElementById('services-order-bar'),
    saveOrderBtn: document.getElementById('btn-save-order'),
    discardOrderBtn: document.getElementById('btn-discard-order'),
  }

  let servicesCache = []
  let editingServiceId = null
  let servicesOrderDirty = false
  let maxServicesPerTenant = 12
  let tenantCatalog = []
  let highlightServiceId = null
  let addingService = false

  function getActiveSlug() {
    return (el.businessPicker?.value || defaultTenant).trim()
  }

  async function loadTenantCatalog() {
    const data = await api('/admin/tenants')
    tenantCatalog = data.tenants || []
    maxServicesPerTenant = data.max_services_per_tenant || 12
    const picker = el.businessPicker
    if (!picker) return

    picker.innerHTML = tenantCatalog
      .map((t) => {
        const label = t.display_name ? `${t.display_name}` : t.slug
        return `<option value="${escapeHtml(t.slug)}">${escapeHtml(label)}</option>`
      })
      .join('')

    const solo = tenantCatalog.length <= 1
    el.businessBar?.classList.toggle('business-bar--solo', solo)
    picker.classList.toggle('hidden', solo)
    if (el.businessSoloName) {
      const one = tenantCatalog[0]
      el.businessSoloName.textContent = one?.display_name || one?.slug || defaultTenant
      el.businessSoloName.classList.toggle('hidden', !solo)
    }
    if (!picker.value && tenantCatalog[0]) picker.value = tenantCatalog[0].slug
    else if (!picker.value) picker.value = defaultTenant
  }

  function updateServicesLimitHint(count) {
    if (!el.servicesLimitHint) return
    el.servicesLimitHint.innerHTML = `Guests only see <strong>Active</strong> services (${count} of ${maxServicesPerTenant} max). Use <strong>Add service</strong>, then Edit. Reorder with ↑↓ and <strong>Save order</strong>.`
    if (el.addServiceBtn) {
      el.addServiceBtn.disabled =
        count >= maxServicesPerTenant || Boolean(editingServiceId) || addingService
      el.addServiceBtn.title =
        count >= maxServicesPerTenant ? `Limit of ${maxServicesPerTenant} services reached` : ''
    }
  }

  function updateOrderBar() {
    const show = servicesOrderDirty && !editingServiceId && servicesCache.length > 0
    el.servicesOrderBar?.classList.toggle('hidden', !show)
  }

  function torontoToday() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Toronto',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date())
    const get = (t) => parts.find((p) => p.type === t)?.value
    return `${get('year')}-${get('month')}-${get('day')}`
  }

  function addDays(dateStr, days) {
    const [y, m, d] = dateStr.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0))
    return dt.toISOString().slice(0, 10)
  }

  function showAlert(msg, type) {
    if (!msg) {
      el.alert.classList.add('hidden')
      el.alert.textContent = ''
      return
    }
    el.alert.textContent = msg
    el.alert.className = `alert ${type === 'error' ? 'error' : 'ok'}`
  }

  function showApp(on) {
    el.loginPanel.classList.toggle('hidden', on)
    el.appPanel.classList.toggle('hidden', !on)
  }

  function formatWhen(iso, timeZone) {
    const dt = new Date(iso)
    const date = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(dt)
    const time = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
    }).format(dt)
    return `${date} · ${time}`
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  async function api(path, options = {}) {
    const token = getStoredToken()
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    }
    if (token) headers.Authorization = `Bearer ${token}`

    const res = await fetch(path, {
      credentials: 'same-origin',
      ...options,
      headers,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const err = new Error(data.message || data.error || 'Request failed')
      err.status = res.status
      err.code = data.error
      throw err
    }
    return data
  }

  function adminConfigHint() {
    showAlert(
      'This port is an old dev server without ADMIN_PILOT_PASSWORD (503). Stop it with: lsof -ti:8788 | xargs kill — then restart npm run dev:booking and open the Admin URL from the terminal.',
      'error',
    )
  }

  async function checkHealth() {
    try {
      const health = await fetch('/health').then((r) => r.json())
      if (health.slice && health.admin_configured === false) {
        adminConfigHint()
        return false
      }
      return true
    } catch {
      return true
    }
  }

  async function trySession() {
    setDefaultDates()
    await checkHealth()
    try {
      await loadTenantCatalog()
      await loadAppointments()
      showApp(true)
    } catch (err) {
      if (err.status === 401) {
        setStoredToken('')
        showApp(false)
        return
      }
      if (err.status === 503 && err.code === 'admin_not_configured') {
        showApp(false)
        adminConfigHint()
        return
      }
      showApp(true)
      showAlert(err.message, 'error')
    }
  }

  function setDefaultDates() {
    const today = torontoToday()
    el.from.value = today
    el.to.value = addDays(today, 13)
  }

  async function loadAppointments() {
    showAlert('')
    const q = new URLSearchParams({
      tenant_slug: getActiveSlug(),
      from: el.from.value,
      to: el.to.value,
      status: el.status.value,
    })
    const data = await api(`/admin/appointments?${q}`)
    renderList(data.appointments || [], data.timezone)
  }

  function renderList(rows, timeZone) {
    if (!rows.length) {
      el.list.innerHTML = '<p class="empty">No appointments in this range.</p>'
      return
    }

    el.list.innerHTML = rows
      .map((a) => {
        const cancelled = a.status === 'cancelled'
        return `<article class="appt-row${cancelled ? ' cancelled' : ''}" data-id="${escapeHtml(a.id)}">
          <header>
            <strong>${escapeHtml(a.service_name)}</strong>
            <span class="badge${cancelled ? ' cancelled' : ''}">${escapeHtml(a.status)}</span>
          </header>
          <p class="when">${escapeHtml(formatWhen(a.start_at, timeZone))}</p>
          <p class="guest">${escapeHtml(a.guest_name)} · ${escapeHtml(a.guest_email)}</p>
          <button type="button" class="danger" data-cancel="${escapeHtml(a.id)}" ${cancelled ? 'disabled' : ''}>
            ${cancelled ? 'Cancelled' : 'Cancel appointment'}
          </button>
        </article>`
      })
      .join('')

    el.list.querySelectorAll('[data-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => cancelAppointment(btn.dataset.cancel))
    })
  }

  async function cancelAppointment(id) {
    if (!id || !window.confirm('Cancel this appointment? The time slot will be available again.')) return
    showAlert('')
    try {
      await api(`/admin/appointments/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
      showAlert('Appointment cancelled.', 'ok')
      await loadAppointments()
    } catch (err) {
      showAlert(err.message, 'error')
    }
  }

  el.loginForm.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    showAlert('')
    try {
      const res = await fetch('/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: String(el.password.value).trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const err = new Error(data.message || data.error || 'Request failed')
        err.status = res.status
        err.code = data.error
        throw err
      }
      if (data.token) setStoredToken(data.token)
      el.password.value = ''
      showApp(true)
      await loadTenantCatalog()
      setDefaultDates()
      await loadAppointments()
    } catch (err) {
      if (err.status === 503 && err.code === 'admin_not_configured') {
        adminConfigHint()
        return
      }
      showAlert(err.status === 401 ? 'Wrong password.' : err.message, 'error')
    }
  })

  el.filterForm.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    try {
      await loadAppointments()
    } catch (err) {
      showAlert(err.message, 'error')
    }
  })

  el.businessPicker?.addEventListener('change', () => {
    servicesOrderDirty = false
    editingServiceId = null
    showAlert('')
    if (activeTab === 'appointments') loadAppointments().catch((err) => showAlert(err.message, 'error'))
    if (activeTab === 'hours') loadHours().catch((err) => showAlert(err.message, 'error'))
    if (activeTab === 'services') loadServices().catch((err) => showAlert(err.message, 'error'))
  })

  el.logout.addEventListener('click', async () => {
    setStoredToken('')
    try {
      await api('/admin/logout', { method: 'POST' })
    } catch {
      /* still clear UI */
    }
    showApp(false)
    showAlert('')
  })

  function switchTab(name) {
    activeTab = name
    el.tabs.forEach((btn) => btn.classList.toggle('on', btn.dataset.tab === name))
    Object.entries(el.tabPanels).forEach(([key, panel]) => {
      panel?.classList.toggle('hidden', key !== name)
    })
    showAlert('')
    if (name === 'hours') loadHours().catch((err) => showAlert(err.message, 'error'))
    if (name === 'services') loadServices().catch((err) => showAlert(err.message, 'error'))
  }

  el.tabs.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab))
  })

  function renderHoursGrid(hours) {
    const byDay = Object.fromEntries(hours.map((h) => [h.weekday, h]))
    let openDays = 0
    el.hoursGrid.innerHTML = DAY_LABELS.map((label, weekday) => {
      const row = byDay[weekday] || { is_closed: 1, open_time: '10:00', close_time: '17:00' }
      const closed = row.is_closed === 1 || row.is_closed === true
      if (!closed) openDays += 1
      const short = label.slice(0, 3)
      return `<fieldset class="hours-row${closed ? ' hours-row--closed' : ''}" data-weekday="${weekday}">
        <legend><span class="hours-day-full">${label}</span><span class="hours-day-short">${short}</span></legend>
        <label class="check hours-closed-label"><input type="checkbox" class="hours-closed" ${closed ? 'checked' : ''} /> Closed all day</label>
        <div class="hours-times">
          <label>Opens <input type="time" class="hours-open" value="${closed ? '10:00' : (row.open_time || '10:00')}" ${closed ? 'disabled' : ''} /></label>
          <label>Closes <input type="time" class="hours-close" value="${closed ? '17:00' : (row.close_time || '17:00')}" ${closed ? 'disabled' : ''} /></label>
        </div>
      </fieldset>`
    }).join('')

    el.hoursGrid.dataset.openDays = String(openDays)

    el.hoursGrid.querySelectorAll('.hours-closed').forEach((cb) => {
      const syncRow = () => {
        const field = cb.closest('.hours-row')
        const disabled = cb.checked
        field?.classList.toggle('hours-row--closed', disabled)
        field?.querySelectorAll('.hours-open, .hours-close').forEach((input) => {
          input.disabled = disabled
        })
      }
      cb.addEventListener('change', syncRow)
    })
  }

  async function loadHours() {
    const slug = getActiveSlug()
    const data = await api(`/admin/tenants/${encodeURIComponent(slug)}/hours`)
    const tz = data.timezone || 'America/Toronto'
    if (el.hoursTimezoneHint) {
      el.hoursTimezoneHint.textContent = `All times in ${tz.replace('_', ' ')}. Mark “Closed all day” or set open/close times.`
    }
    renderHoursGrid(data.hours || [])
  }

  function timeInputToHhmm(value) {
    const v = String(value || '').trim()
    if (!v) return ''
    return v.length === 5 ? v : v.slice(0, 5)
  }

  el.hoursForm.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const slug = getActiveSlug()
    if (!slug) return
    const hours = []
    el.hoursGrid.querySelectorAll('.hours-row').forEach((row) => {
      const weekday = Number(row.dataset.weekday)
      const closed = row.querySelector('.hours-closed').checked
      hours.push({
        weekday,
        is_closed: closed,
        open_time: timeInputToHhmm(row.querySelector('.hours-open').value),
        close_time: timeInputToHhmm(row.querySelector('.hours-close').value),
      })
    })
    try {
      await api(`/admin/tenants/${encodeURIComponent(slug)}/hours`, {
        method: 'PUT',
        body: JSON.stringify({ hours }),
      })
      showAlert('Schedule saved.', 'ok')
      await loadHours()
    } catch (err) {
      showAlert(err.message, 'error')
    }
  })

  function sortServicesDisplay(list) {
    return [...list].sort(
      (a, b) => (a.sort_order || 0) - (b.sort_order || 0) || String(a.name).localeCompare(String(b.name)),
    )
  }

  function renderServiceCard(s, index, total) {
    const price = s.price_label ? escapeHtml(s.price_label) : '—'
    const active = s.active === true || s.active === 1
    const highlight = highlightServiceId === s.id ? ' service-card--highlight' : ''
    return `<article class="service-card${highlight}" data-id="${escapeHtml(s.id)}">
      <header class="service-card-head">
        <strong class="service-card-name">${escapeHtml(s.name)}</strong>
        <span class="badge ${active ? '' : 'cancelled'}">${active ? 'Active' : 'Hidden'}</span>
      </header>
      <p class="service-meta">${s.duration_minutes} min · ${price}</p>
      <p class="service-meta subtle">Display order · #${index + 1} of ${total}</p>
      <div class="service-card-actions">
        <button type="button" class="ghost sm icon-btn btn-svc-up" aria-label="Move up" ${index === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="ghost sm icon-btn btn-svc-down" aria-label="Move down" ${index === total - 1 ? 'disabled' : ''}>↓</button>
        <span class="service-actions-spacer"></span>
        <button type="button" class="ghost sm btn-svc-edit">Edit</button>
        <button type="button" class="danger sm btn-svc-delete">Delete</button>
      </div>
    </article>`
  }

  function renderAddServiceForm() {
    return `<article class="service-card editing service-card--new" data-id="new">
      <header class="service-card-head">
        <strong>New service</strong>
        <span class="badge cancelled">Draft</span>
      </header>
      <label>Name
        <input type="text" class="svc-name" value="" maxlength="120" placeholder="e.g. Gel manicure" required />
      </label>
      <div class="field-pair">
        <label>Duration (minutes)
          <input type="text" class="svc-duration" inputmode="numeric" pattern="[0-9]*" value="30" maxlength="3" required />
        </label>
        <label>Price label
          <input type="text" class="svc-price" value="" placeholder="$52" maxlength="40" />
        </label>
      </div>
      <label class="check svc-active-row">
        <input type="checkbox" class="svc-active" checked />
        <span>Active</span>
      </label>
      <p class="hint svc-edit-hint">Active services appear on the book page. New items go at the <strong>top</strong>. Name up to 120 chars · Price up to 40.</p>
      <div class="service-card-actions">
        <button type="button" class="ghost sm btn-svc-cancel-add">Cancel</button>
        <span class="service-actions-spacer"></span>
        <button type="button" class="primary sm btn-svc-save-new">Add to list</button>
      </div>
    </article>`
  }

  function renderServiceEditForm(s) {
    const active = s.active === true || s.active === 1
    return `<article class="service-card editing" data-id="${escapeHtml(s.id)}">
      <header class="service-card-head">
        <strong>Edit service</strong>
      </header>
      <label>Name
        <input type="text" class="svc-name" value="${escapeHtml(s.name)}" maxlength="120" required />
      </label>
      <div class="field-pair">
        <label>Duration (minutes)
          <input type="text" class="svc-duration" inputmode="numeric" pattern="[0-9]*" value="${s.duration_minutes}" maxlength="3" required />
        </label>
        <label>Price label
          <input type="text" class="svc-price" value="${escapeHtml(s.price_label || '')}" placeholder="$52" maxlength="40" />
        </label>
      </div>
      <label class="check svc-active-row">
        <input type="checkbox" class="svc-active" ${active ? 'checked' : ''} />
        <span>Active</span>
      </label>
      <p class="hint svc-edit-hint">Name up to 120 characters · Price label up to 40 (e.g. <code>$52</code>) · Duration 15–480 minutes. Reorder with ↑↓, then <strong>Save order</strong>.</p>
      <div class="service-card-actions">
        <button type="button" class="ghost sm btn-svc-cancel">Cancel</button>
        <button type="button" class="danger sm btn-svc-delete">Delete</button>
        <span class="service-actions-spacer"></span>
        <button type="button" class="primary sm btn-svc-save">Save</button>
      </div>
    </article>`
  }

  function bindAddServiceForm(card) {
    card.querySelector('.btn-svc-cancel-add')?.addEventListener('click', () => {
      addingService = false
      renderServicesList()
    })
    card.querySelector('.btn-svc-save-new')?.addEventListener('click', () => submitNewService(card))
    card.querySelector('.svc-name')?.focus()
    el.servicesEditor?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function renderServicesList() {
    const sorted = sortServicesDisplay(servicesCache)
    const parts = []

    if (addingService) parts.push(renderAddServiceForm())

    if (!sorted.length && !addingService) {
      el.servicesEditor.innerHTML =
        '<p class="empty">No services yet. Tap <strong>Add service</strong> to open the form at the top of this list.</p>'
      updateServicesLimitHint(0)
      updateOrderBar()
      return
    }

    parts.push(
      ...sorted.map((s, index) =>
        editingServiceId === s.id ? renderServiceEditForm(s) : renderServiceCard(s, index, sorted.length),
      ),
    )

    el.servicesEditor.innerHTML = parts.join('')

    const newCard = el.servicesEditor.querySelector('[data-id="new"]')
    if (newCard) bindAddServiceForm(newCard)

    el.servicesEditor.querySelectorAll('.service-card:not([data-id="new"])').forEach((card) => {
      const id = card.dataset.id
      card.querySelector('.btn-svc-edit')?.addEventListener('click', () => {
        editingServiceId = id
        renderServicesList()
      })
      card.querySelector('.btn-svc-cancel')?.addEventListener('click', () => {
        editingServiceId = null
        renderServicesList()
      })
      card.querySelector('.btn-svc-save')?.addEventListener('click', () => saveServiceFromCard(card, id))
      card.querySelector('.btn-svc-delete')?.addEventListener('click', () => deleteService(id))
      card.querySelector('.btn-svc-up')?.addEventListener('click', () => moveServiceLocal(id, -1))
      card.querySelector('.btn-svc-down')?.addEventListener('click', () => moveServiceLocal(id, 1))
    })

    if (highlightServiceId) {
      const elCard = el.servicesEditor.querySelector(`[data-id="${CSS.escape(highlightServiceId)}"]`)
      elCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      const id = highlightServiceId
      highlightServiceId = null
      window.setTimeout(() => {
        el.servicesEditor.querySelector(`[data-id="${CSS.escape(id)}"]`)?.classList.remove('service-card--highlight')
      }, 2500)
    }

    updateOrderBar()
    updateServicesLimitHint(servicesCache.length)
  }

  function parseDurationInput(raw) {
    const n = Number.parseInt(String(raw).trim(), 10)
    if (!Number.isFinite(n) || n < 15 || n > 480) return null
    return n
  }

  function readServiceFromEditCard(card) {
    const name = card.querySelector('.svc-name')?.value.trim() || ''
    const duration = parseDurationInput(card.querySelector('.svc-duration')?.value)
    const price_label = card.querySelector('.svc-price')?.value.trim() || ''
    const active = card.querySelector('.svc-active')?.checked ?? false
    if (!name) return { error: 'Name is required.' }
    if (name.length > 120) return { error: 'Name must be 120 characters or fewer.' }
    if (price_label.length > 40) return { error: 'Price label must be 40 characters or fewer.' }
    if (duration === null) return { error: 'Duration must be 15–480 minutes.' }
    return { name, duration_minutes: duration, price_label, active }
  }

  function renumberSortOrders(list) {
    sortServicesDisplay(list).forEach((s, i) => {
      s.sort_order = i + 1
    })
  }

  async function persistServices(slug) {
    const payload = sortServicesDisplay(servicesCache).map((s) => ({
      id: s.id,
      name: s.name,
      duration_minutes: s.duration_minutes,
      price_label: s.price_label || '',
      sort_order: s.sort_order,
      active: s.active === true || s.active === 1,
    }))
    await api(`/admin/tenants/${encodeURIComponent(slug)}/services`, {
      method: 'PUT',
      body: JSON.stringify({ services: payload }),
    })
  }

  async function saveServiceFromCard(card, id) {
    const slug = getActiveSlug()
    if (!slug) return
    const parsed = readServiceFromEditCard(card)
    if (parsed.error) {
      showAlert(parsed.error, 'error')
      return
    }
    const idx = servicesCache.findIndex((s) => s.id === id)
    if (idx < 0) return
    servicesCache[idx] = {
      ...servicesCache[idx],
      ...parsed,
      active: parsed.active,
    }
    try {
      await persistServices(slug)
      editingServiceId = null
      showAlert('Service saved.', 'ok')
      await loadServices()
    } catch (err) {
      showAlert(err.message, 'error')
    }
  }

  function moveServiceLocal(id, delta) {
    if (editingServiceId) {
      showAlert('Finish or cancel the open edit before reordering.', 'error')
      return
    }
    const sorted = sortServicesDisplay(servicesCache)
    const index = sorted.findIndex((s) => s.id === id)
    const target = index + delta
    if (index < 0 || target < 0 || target >= sorted.length) return

    const [item] = sorted.splice(index, 1)
    sorted.splice(target, 0, item)
    sorted.forEach((s, i) => {
      s.sort_order = i + 1
    })
    servicesCache = sorted
    servicesOrderDirty = true
    renderServicesList()
  }

  async function saveServiceOrder() {
    const slug = getActiveSlug()
    if (!slug) return
    try {
      await persistServices(slug)
      servicesOrderDirty = false
      showAlert('Display order saved.', 'ok')
      await loadServices()
    } catch (err) {
      showAlert(err.message, 'error')
    }
  }

  async function loadServices() {
    const slug = getActiveSlug()
    const data = await api(`/admin/tenants/${encodeURIComponent(slug)}/services`)
    servicesCache = (data.services || []).map((s) => ({ ...s }))
    if (data.max_services) maxServicesPerTenant = data.max_services
    renumberSortOrders(servicesCache)
    editingServiceId = null
    addingService = false
    servicesOrderDirty = false
    updateServicesLimitHint(data.service_count ?? servicesCache.length)
    renderServicesList()
  }

  async function deleteService(id) {
    if (servicesOrderDirty) {
      showAlert('Save or discard order changes before deleting.', 'error')
      return
    }
    const row = servicesCache.find((s) => s.id === id)
    const label = row?.name || 'this service'
    if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return

    const slug = getActiveSlug()
    try {
      const data = await api(`/admin/tenants/${encodeURIComponent(slug)}/services/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      if (editingServiceId === id) editingServiceId = null
      servicesCache = (data.services || []).map((s) => ({ ...s }))
      servicesOrderDirty = false
      showAlert('Service deleted.', 'ok')
      updateServicesLimitHint(servicesCache.length)
      renderServicesList()
    } catch (err) {
      showAlert(err.message, 'error')
    }
  }

  function startAddService() {
    if (servicesOrderDirty) {
      showAlert('Save or discard order changes before adding a service.', 'error')
      return
    }
    if (editingServiceId) {
      showAlert('Finish or cancel the open edit first.', 'error')
      return
    }
    if (servicesCache.length >= maxServicesPerTenant) {
      showAlert(`You can have up to ${maxServicesPerTenant} services per location.`, 'error')
      return
    }
    addingService = true
    editingServiceId = null
    showAlert('')
    renderServicesList()
  }

  async function submitNewService(card) {
    const parsed = readServiceFromEditCard(card)
    if (parsed.error) {
      showAlert(parsed.error, 'error')
      return
    }
    const slug = getActiveSlug()
    try {
      const data = await api(`/admin/tenants/${encodeURIComponent(slug)}/services`, {
        method: 'POST',
        body: JSON.stringify({
          name: parsed.name,
          duration_minutes: parsed.duration_minutes,
          price_label: parsed.price_label,
          active: parsed.active,
        }),
      })
      addingService = false
      servicesCache = (data.services || []).map((s) => ({ ...s }))
      highlightServiceId = data.service_id || null
      servicesOrderDirty = false
      showAlert('Service added at the top of the list.', 'ok')
      updateServicesLimitHint(servicesCache.length)
      renderServicesList()
    } catch (err) {
      showAlert(err.message, 'error')
    }
  }

  el.addServiceBtn?.addEventListener('click', () => startAddService())

  el.servicesReload?.addEventListener('click', () => {
    if (servicesOrderDirty && !window.confirm('Discard unsaved order changes?')) return
    loadServices().catch((err) => showAlert(err.message, 'error'))
  })

  el.saveOrderBtn?.addEventListener('click', () => saveServiceOrder())
  el.discardOrderBtn?.addEventListener('click', () => {
    if (!servicesOrderDirty) return
    loadServices().catch((err) => showAlert(err.message, 'error'))
  })

  trySession()
})()