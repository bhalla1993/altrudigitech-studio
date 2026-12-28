(function () {
  const body = document.body
  const slug = body.dataset.slug
  const turnstileSiteKey = body.dataset.turnstileSiteKey || ''
  const apiBase = `/v1/t/${slug}`

  const state = {
    step: 1,
    service: null,
    date: '',
    slot: null,
    timezone: 'America/Toronto',
    loading: false,
    displayName: '',
    contactEmail: '',
    servicesAvailable: true,
    maxBookingDate: '',
    bookingHorizonDays: 90,
  }

  const el = {
    steps: document.getElementById('steps'),
    alert: document.getElementById('alert'),
    panelService: document.getElementById('panel-service'),
    panelDate: document.getElementById('panel-date'),
    panelTime: document.getElementById('panel-time'),
    panelDetails: document.getElementById('panel-details'),
    panelDone: document.getElementById('panel-done'),
    serviceList: document.getElementById('service-list'),
    dateInput: document.getElementById('date-input'),
    dateClosedHint: document.getElementById('date-closed-hint'),
    dateHorizonHint: document.getElementById('date-horizon-hint'),
    slotGrid: document.getElementById('slot-grid'),
    slotHint: document.getElementById('slot-hint'),
    form: document.getElementById('details-form'),
    turnstile: document.getElementById('turnstile'),
    doneSummary: document.getElementById('done-summary'),
    btnBack: document.getElementById('btn-back'),
    btnNext: document.getElementById('btn-next'),
    btnSubmit: document.getElementById('btn-submit'),
    btnAnother: document.getElementById('btn-another'),
  }

  const panels = [el.panelService, el.panelDate, el.panelTime, el.panelDetails, el.panelDone]

  function showAlert(message, type) {
    if (!message) {
      el.alert.classList.add('hidden')
      el.alert.textContent = ''
      return
    }
    el.alert.textContent = message
    el.alert.className = `alert ${type === 'ok' ? 'ok' : 'error'}`
  }

  function setLoading(on) {
    state.loading = on
    document.querySelector('.card')?.classList.toggle('loading', on)
    el.btnNext.disabled = on
    el.btnSubmit.disabled = on
  }

  function errorMessage(code, fallback) {
    const map = {
      slot_unavailable: 'That time is no longer available. Pick another slot.',
      slot_taken: 'Someone just booked that time. Please choose another.',
      guest_already_booked_today:
        'You already have an appointment that day. Contact the studio if you need to change it.',
      rate_limited: 'Too many attempts. Wait a bit and try again.',
      invalid_email: 'Enter a valid email address.',
      invalid_service: 'That service is not available.',
      missing_fields: 'Fill in all required fields.',
      turnstile_failed: 'Complete the security check and try again.',
      turnstile_not_configured: 'Booking security is not configured.',
      invalid_start_at: 'Choose a time from the list.',
    }
    return map[code] || fallback || 'Something went wrong. Try again.'
  }

  async function apiGet(path) {
    const res = await fetch(path)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const err = new Error(errorMessage(data.error, data.message))
      err.code = data.error
      err.status = res.status
      throw err
    }
    return data
  }

  async function apiPost(path, payload) {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const err = new Error(errorMessage(data.error, data.message))
      err.code = data.error
      err.status = res.status
      throw err
    }
    return data
  }

  function updateSteps() {
    const dots = el.steps.querySelectorAll('span')
    const progress = state.step >= 5 ? 4 : state.step
    dots.forEach((d, i) => d.classList.toggle('on', i < progress))
  }

  function showStep(n) {
    state.step = n
    panels.forEach((p, i) => p.classList.toggle('hidden', i !== n - 1))
    updateSteps()
    showAlert('')
    el.btnBack.classList.toggle('hidden', n === 1 || n === 5)
    el.btnNext.classList.toggle('hidden', n === 4 || n === 5)
    el.btnSubmit.classList.toggle('hidden', n !== 4)
    el.btnAnother.classList.toggle('hidden', n !== 5)
    if (n !== 4) el.btnSubmit.disabled = false

    if (n === 4) renderTurnstile()
  }

  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  function torontoWeekday(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
    const short = new Intl.DateTimeFormat('en-US', { timeZone: state.timezone, weekday: 'short' })
      .format(dt)
      .slice(0, 3)
    const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
    return map[short] ?? 0
  }

  function addDays(dateStr, delta) {
    const [y, m, d] = dateStr.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d + delta, 12, 0, 0))
    return dt.toISOString().slice(0, 10)
  }

  function applyDateInputBounds() {
    const today = torontoToday()
    el.dateInput.min = today
    if (state.maxBookingDate) {
      el.dateInput.max = state.maxBookingDate
    }
  }

  function updateDateHorizonHint() {
    if (!el.dateHorizonHint) return
    const days = state.bookingHorizonDays || 90
    el.dateHorizonHint.textContent = `You can book up to ${days} days ahead.`
  }

  function nextOpenDate(fromDateStr) {
    const closed = state.closedWeekdays || []
    const max = state.maxBookingDate || addDays(fromDateStr, 90)
    let d = fromDateStr
    for (let i = 0; i < 120; i++) {
      if (d > max) return fromDateStr <= max ? fromDateStr : max
      if (!closed.includes(torontoWeekday(d))) return d
      d = addDays(d, 1)
    }
    return fromDateStr <= max ? fromDateStr : max
  }

  function updateDateClosedHint() {
    if (!el.dateClosedHint) return
    const closed = state.closedWeekdays || []
    if (!closed.length) {
      el.dateClosedHint.classList.add('hidden')
      return
    }
    const names = [...new Set(closed.map((w) => DAY_NAMES[w]))]
    el.dateClosedHint.textContent = `Closed ${names.join(' and ')}. Pick an open day.`
    el.dateClosedHint.classList.remove('hidden')
  }

  function torontoToday() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: state.timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(new Date())
      const get = (t) => parts.find((p) => p.type === t)?.value
      return `${get('year')}-${get('month')}-${get('day')}`
    } catch {
      return new Date().toISOString().slice(0, 10)
    }
  }

  function formatLocalTime(iso) {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: state.timezone,
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  }

  function formatLocalDateLong(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: state.timezone,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(dt)
  }

  function renderServices(services) {
    el.serviceList.innerHTML = ''
    const list = Array.isArray(services) ? services : []
    state.servicesAvailable = list.length > 0

    if (!list.length) {
      const store = state.displayName || slug
      const box = document.createElement('div')
      box.className = 'empty-services'
      box.setAttribute('role', 'status')

      const title = document.createElement('p')
      title.className = 'empty-services-title'
      title.textContent = 'Online booking is not available right now.'

      const body = document.createElement('p')
      body.className = 'empty-services-body'
      body.append(document.createTextNode(`${store} has no bookable services at the moment. `))

      if (state.contactEmail) {
        body.append(document.createTextNode('Please contact '))
        const link = document.createElement('a')
        link.href = `mailto:${state.contactEmail}`
        link.textContent = state.contactEmail
        body.append(link, document.createTextNode(' to arrange an appointment.'))
      } else {
        body.append(document.createTextNode('Please contact the studio directly.'))
      }

      box.append(title, body)
      el.serviceList.appendChild(box)
      state.service = null
      if (state.step === 1) {
        el.btnNext.disabled = true
        showAlert('No services are available to book online yet.', 'error')
      }
      return
    }

    showAlert('')
    list.forEach((svc) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'choice' + (state.service?.id === svc.id ? ' selected' : '')
      btn.dataset.serviceId = svc.id
      btn.innerHTML = `<strong>${escapeHtml(svc.name)}</strong><small>${svc.duration_minutes} min${svc.price_label ? ` · ${escapeHtml(svc.price_label)}` : ''}</small>`
      btn.addEventListener('click', () => {
        state.service = svc
        state.slot = null
        el.serviceList.querySelectorAll('.choice').forEach((node) => {
          node.classList.toggle('selected', node.dataset.serviceId === svc.id)
        })
        if (state.step === 1) el.btnNext.disabled = false
      })
      el.serviceList.appendChild(btn)
    })
    if (state.step === 1) el.btnNext.disabled = !state.service
  }

  async function loadServices() {
    const data = await apiGet(`${apiBase}/services`)
    state.servicesCache = data.services
    state.closedWeekdays = data.closed_weekdays || []
    state.timezone = data.timezone || state.timezone
    state.displayName = data.display_name || ''
    state.contactEmail = data.contact_email || ''
    renderServices(data.services)
    state.bookingHorizonDays = data.booking_horizon_days ?? 90
    state.maxBookingDate = data.max_booking_date || ''
    updateDateClosedHint()
    updateDateHorizonHint()
    const today = torontoToday()
    const openDefault = nextOpenDate(today)
    applyDateInputBounds()
    el.dateInput.value = openDefault
  }

  function renderSlots(slots) {
    el.slotGrid.innerHTML = ''
    if (!slots.length) {
      el.slotHint.textContent = 'No openings this day — try another date.'
      el.btnNext.disabled = true
      return
    }
    el.slotHint.textContent = 'Times shown in Toronto local time.'
    slots.forEach((slot) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'slot' + (state.slot?.start_at === slot.start_at ? ' selected' : '')
      btn.dataset.startAt = slot.start_at
      btn.textContent = formatLocalTime(slot.start_at)
      btn.addEventListener('click', () => {
        state.slot = slot
        el.slotGrid.querySelectorAll('.slot').forEach((node) => {
          node.classList.toggle('selected', node.dataset.startAt === slot.start_at)
        })
        el.btnNext.disabled = false
      })
      el.slotGrid.appendChild(btn)
    })
    el.btnNext.disabled = !state.slot
  }

  async function loadSlots() {
    if (!state.service || !state.date) return
    const cacheKey = `${state.service.id}:${state.date}`
    if (state.slotsCacheKey === cacheKey && state.slotsCache) {
      renderSlots(state.slotsCache)
      return
    }
    setLoading(true)
    el.slotHint.textContent = 'Loading times…'
    el.slotGrid.innerHTML = ''
    try {
      const q = new URLSearchParams({ date: state.date, service_id: state.service.id })
      const data = await apiGet(`${apiBase}/slots?${q}`)
      state.timezone = data.timezone || state.timezone
      state.slotsCacheKey = cacheKey
      state.slotsCache = data.slots
      renderSlots(data.slots)
    } catch (err) {
      showAlert(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  let turnstileWidgetId = null

  function renderTurnstile() {
    if (!turnstileSiteKey || !window.turnstile) return
    el.turnstile.innerHTML = ''
    turnstileWidgetId = window.turnstile.render(el.turnstile, {
      sitekey: turnstileSiteKey,
      theme: 'light',
    })
  }

  document.addEventListener('turnstile-loaded', () => {
    if (state.step === 4) renderTurnstile()
  })

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function getTurnstileToken() {
    if (!turnstileSiteKey || !window.turnstile || turnstileWidgetId == null) return ''
    return window.turnstile.getResponse(turnstileWidgetId) || ''
  }

  async function submitBooking(ev) {
    ev.preventDefault()
    showAlert('')
    const fd = new FormData(el.form)
    const guestName = String(fd.get('name') || '').trim()
    const guestEmail = String(fd.get('email') || '').trim()
    const guestPhone = String(fd.get('phone') || '').trim()

    if (!guestName || !guestEmail) {
      showAlert('Name and email are required.', 'error')
      return
    }
    if (!state.slot) {
      showAlert('Select a time first.', 'error')
      return
    }

    const payload = {
      service_id: state.service.id,
      start_at: state.slot.start_at,
      guest_name: guestName,
      guest_email: guestEmail,
      guest_phone: guestPhone || undefined,
    }

    const token = getTurnstileToken()
    if (turnstileSiteKey && token) payload.turnstile_token = token

    setLoading(true)
    try {
      const data = await apiPost(`${apiBase}/appointments`, payload)
      const c = data.confirmation
      el.doneSummary.innerHTML = `
        <dl>
          <div><dt>Service</dt><dd>${escapeHtml(c.service_name)}</dd></div>
          <div><dt>When</dt><dd>${escapeHtml(formatLocalDateLong(state.date))} · ${escapeHtml(formatLocalTime(c.start_at))}</dd></div>
          <div><dt>Name</dt><dd>${escapeHtml(c.guest_name)}</dd></div>
          <div><dt>Email</dt><dd>${escapeHtml(c.guest_email)}</dd></div>
        </dl>`
      showStep(5)
    } catch (err) {
      if (err.status === 409 && err.code === 'guest_already_booked_today') {
        showAlert(err.message, 'error')
      } else if (err.status === 409) {
        showAlert(err.message, 'error')
        state.slot = null
        state.slotsCacheKey = ''
        state.slotsCache = null
        showStep(3)
        await loadSlots()
      } else {
        showAlert(err.message, 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  el.btnNext.addEventListener('click', async () => {
    showAlert('')
    if (state.step === 1 && (!state.service || !state.servicesAvailable)) return
    if (state.step === 2) {
      state.date = el.dateInput.value
      if (!state.date) {
        showAlert('Pick a date.', 'error')
        return
      }
      state.slot = null
      state.slotsCacheKey = ''
      showStep(3)
      await loadSlots()
      return
    }
    if (state.step === 3 && !state.slot) {
      showAlert('Pick a time.', 'error')
      return
    }
    showStep(Math.min(5, state.step + 1))
  })

  el.btnBack.addEventListener('click', () => {
    showAlert('')
    showStep(Math.max(1, state.step - 1))
  })

  el.form.addEventListener('submit', submitBooking)

  el.btnAnother.addEventListener('click', () => {
    state.service = null
    state.date = ''
    state.slot = null
    state.slotsCacheKey = ''
    state.slotsCache = null
    el.form.reset()
    const today = torontoToday()
    applyDateInputBounds()
    el.dateInput.value = nextOpenDate(today)
    loadServices().catch((err) => showAlert(err.message, 'error'))
    showStep(1)
  })

  showStep(1)
  loadServices().catch((err) => showAlert(err.message, 'error'))
})()