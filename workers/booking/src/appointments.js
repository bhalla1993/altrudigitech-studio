import {
  getBusinessHoursForWeekday,
  getServiceForTenant,
  hasConfirmedOverlap,
  insertAppointment,
  listConfirmedAppointmentsOverlapping,
} from './db.js'
import { checkBookingRateLimits } from './rate-limit.js'
import { isDateWithinBookingHorizon, resolveBookingHorizonDays } from './booking-horizon.js'
import { findSameDayGuestBookingConflict } from './guest-booking-rules.js'
import { buildSlotsForDate, dayBoundsUtcIso } from './slots.js'
import { shouldVerifyTurnstile, verifyTurnstile } from './turnstile.js'
import { formatLocalDate, isValidDateString, weekdayForLocalDate } from './timezone.js'
import { json } from './http.js'
import { sendBookingNotifications } from './notify.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function parseAppointmentBody(raw) {
  let data
  try {
    data = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    return { error: 'invalid_json' }
  }
  if (!data || typeof data !== 'object') {
    return { error: 'invalid_json' }
  }

  const serviceId = String(data.service_id ?? '').trim()
  const startAt = String(data.start_at ?? '').trim()
  const guestName = String(data.guest_name ?? '').trim()
  const guestEmail = String(data.guest_email ?? '').trim()
  const guestPhone = String(data.guest_phone ?? '').trim() || null
  const turnstileToken = String(
    data.turnstile_token ?? data.turnstileToken ?? data['cf-turnstile-response'] ?? '',
  ).trim()

  if (!serviceId || !startAt || !guestName || !guestEmail) {
    return { error: 'missing_fields', message: 'service_id, start_at, guest_name, guest_email required' }
  }
  if (guestName.length > 120) {
    return { error: 'invalid_guest_name' }
  }
  if (!EMAIL_RE.test(guestEmail)) {
    return { error: 'invalid_email' }
  }
  if (guestPhone && guestPhone.length > 40) {
    return { error: 'invalid_phone' }
  }

  const startMs = Date.parse(startAt)
  if (Number.isNaN(startMs)) {
    return { error: 'invalid_start_at' }
  }

  return {
    serviceId,
    startAt: new Date(startMs).toISOString(),
    guestName,
    guestEmail,
    guestPhone,
    turnstileToken,
  }
}

export async function validateSlotBookable(db, tenant, service, startAtIso, nowMs = Date.now()) {
  const timeZone = tenant.timezone || 'America/Toronto'
  const startMs = Date.parse(startAtIso)
  const endMs = startMs + service.duration_minutes * 60 * 1000
  const endAtIso = new Date(endMs).toISOString()

  const dateStr = formatLocalDate(timeZone, startMs)
  if (!isValidDateString(dateStr)) {
    return { ok: false, error: 'invalid_slot', status: 400 }
  }

  const horizonDays = resolveBookingHorizonDays(tenant)
  if (!isDateWithinBookingHorizon(dateStr, timeZone, horizonDays, nowMs)) {
    return { ok: false, error: 'date_beyond_horizon', status: 400 }
  }

  const weekday = weekdayForLocalDate(dateStr, timeZone)
  if (weekday == null) {
    return { ok: false, error: 'invalid_slot', status: 400 }
  }

  const hours = await getBusinessHoursForWeekday(db, tenant.id, weekday)
  const bounds = dayBoundsUtcIso(dateStr, timeZone)
  if (!bounds) {
    return { ok: false, error: 'invalid_slot', status: 400 }
  }

  const appointments = await listConfirmedAppointmentsOverlapping(
    db,
    tenant.id,
    bounds.dayStartUtc,
    bounds.dayEndUtc,
  )

  const { slots } = buildSlotsForDate({
    dateStr,
    timeZone,
    durationMinutes: service.duration_minutes,
    hours,
    appointments,
    nowUtcMs: nowMs,
  })

  const allowed = slots.some((s) => s.start_at === startAtIso && s.end_at === endAtIso)
  if (!allowed) {
    return { ok: false, error: 'slot_unavailable', status: 409 }
  }

  return { ok: true, endAtIso, timeZone }
}

export async function handleCreateAppointment(request, env, tenant) {
  const raw = await request.text()
  const parsed = parseAppointmentBody(raw)
  if (parsed.error) {
    return json({ error: parsed.error, message: parsed.message }, 400)
  }

  const {
    serviceId,
    startAt,
    guestName,
    guestEmail,
    guestPhone,
    turnstileToken,
  } = parsed

  if (shouldVerifyTurnstile(request, env)) {
    const ip = request.headers.get('CF-Connecting-IP') || ''
    const ts = await verifyTurnstile(turnstileToken, env, ip)
    if (!ts.ok) {
      return json({ error: ts.error, detail: ts.detail }, 403)
    }
  }

  const rateIp = request.headers.get('CF-Connecting-IP') || 'local'
  const rate = await checkBookingRateLimits(env.DB, env, { ip: rateIp, email: guestEmail })
  if (!rate.ok) {
    return json({ error: 'rate_limited', retry_after: rate.retry_after }, 429)
  }

  const service = await getServiceForTenant(env.DB, tenant.id, serviceId)
  if (!service) {
    return json({ error: 'invalid_service' }, 400)
  }

  const slotCheck = await validateSlotBookable(env.DB, tenant, service, startAt)
  if (!slotCheck.ok) {
    return json({ error: slotCheck.error }, slotCheck.status)
  }

  const { endAtIso, timeZone } = slotCheck

  const sameDay = await findSameDayGuestBookingConflict(env.DB, tenant, startAt, {
    guestEmail,
    guestPhone,
  })
  if (sameDay) {
    return json(
      {
        error: 'guest_already_booked_today',
        message:
          'You already have an appointment that day. Contact the studio if you need to change it.',
        local_date: sameDay.local_date,
      },
      409,
    )
  }

  const overlap = await hasConfirmedOverlap(env.DB, tenant.id, startAt, endAtIso)
  if (overlap) {
    return json({ error: 'slot_taken' }, 409)
  }

  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()

  try {
    await insertAppointment(env.DB, {
      id,
      tenantId: tenant.id,
      serviceId: service.id,
      startAt,
      endAt: endAtIso,
      guestName,
      guestEmail,
      guestPhone,
      createdAt,
    })
  } catch (err) {
    const msg = String(err?.message ?? err)
    if (msg.includes('UNIQUE constraint failed') || msg.includes('idx_appointments_tenant_start_confirmed')) {
      return json({ error: 'slot_taken' }, 409)
    }
    throw err
  }

  const notify = await sendBookingNotifications(env, {
    tenant,
    service,
    appointmentId: id,
    startAt,
    endAt: endAtIso,
    timeZone,
    guestName,
    guestEmail,
    guestPhone,
  }).catch((err) => {
    console.error('[Altru Scheduler] Notification error:', err?.message ?? err, err?.detail)
    return { mode: 'error', ok: false }
  })

  return json(
    {
      id,
      confirmation: {
        tenant_slug: tenant.slug,
        service_id: service.id,
        service_name: service.name,
        start_at: startAt,
        end_at: endAtIso,
        timezone: timeZone,
        guest_name: guestName,
        guest_email: guestEmail,
      },
      notify: notify?.mode ? { mode: notify.mode, ok: notify.ok } : undefined,
    },
    201,
  )
}