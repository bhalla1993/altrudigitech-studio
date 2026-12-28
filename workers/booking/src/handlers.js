import { handleCreateAppointment } from './appointments.js'
import {
  getBusinessHoursForWeekday,
  getServiceForTenant,
  getTenantBySlug,
  listActiveServices,
  listClosedWeekdays,
  listConfirmedAppointmentsOverlapping,
} from './db.js'
import {
  bookingHorizonForTenant,
  isDateWithinBookingHorizon,
  resolveBookingHorizonDays,
} from './booking-horizon.js'
import { buildSlotsForDate, dayBoundsUtcIso } from './slots.js'
import { isValidDateString, weekdayForLocalDate } from './timezone.js'
import { json } from './http.js'

const TENANT_ROUTE = /^\/v1\/t\/([^/]+)\/(services|slots|appointments)$/

export async function handleTenantApi(request, env, path) {
  const match = path.match(TENANT_ROUTE)
  if (!match) return null

  const [, slug, resource] = match
  const tenant = await getTenantBySlug(env.DB, slug)
  if (!tenant) {
    return json({ error: 'tenant_not_found' }, 404)
  }

  if (resource === 'appointments' && request.method === 'POST') {
    return handleCreateAppointment(request, env, tenant)
  }

  if (request.method !== 'GET') {
    return json({ error: 'method_not_allowed' }, 405)
  }

  if (resource === 'services') {
    const [services, closedWeekdays] = await Promise.all([
      listActiveServices(env.DB, tenant.id),
      listClosedWeekdays(env.DB, tenant.id),
    ])
    const horizon = bookingHorizonForTenant(tenant)
    return json({
      services,
      timezone: horizon.timeZone,
      closed_weekdays: closedWeekdays,
      display_name: tenant.display_name,
      contact_email: tenant.owner_email || null,
      booking_horizon_days: horizon.booking_horizon_days,
      max_booking_date: horizon.max_booking_date,
    })
  }

  if (resource === 'slots') {
    return handleSlots(request, env, tenant)
  }

  return null
}

async function handleSlots(request, env, tenant) {
  const url = new URL(request.url)
  const dateStr = url.searchParams.get('date')
  const serviceId = url.searchParams.get('service_id')

  if (!dateStr || !serviceId) {
    return json({ error: 'missing_query', message: 'date and service_id required' }, 400)
  }
  if (!isValidDateString(dateStr)) {
    return json({ error: 'invalid_date' }, 400)
  }

  const service = await getServiceForTenant(env.DB, tenant.id, serviceId)
  if (!service) {
    return json({ error: 'invalid_service' }, 400)
  }

  const timeZone = tenant.timezone || env.DEFAULT_TIMEZONE || 'America/Toronto'
  const horizonDays = resolveBookingHorizonDays(tenant)
  if (!isDateWithinBookingHorizon(dateStr, timeZone, horizonDays)) {
    return json(
      {
        error: 'date_beyond_horizon',
        message: `Choose a date within the next ${horizonDays} days`,
        max_booking_date: bookingHorizonForTenant(tenant).max_booking_date,
      },
      400,
    )
  }

  const weekday = weekdayForLocalDate(dateStr, timeZone)
  if (weekday == null) {
    return json({ error: 'invalid_date' }, 400)
  }

  const hours = await getBusinessHoursForWeekday(env.DB, tenant.id, weekday)
  const bounds = dayBoundsUtcIso(dateStr, timeZone)
  if (!bounds) {
    return json({ error: 'invalid_date' }, 400)
  }

  const appointments = await listConfirmedAppointmentsOverlapping(
    env.DB,
    tenant.id,
    bounds.dayStartUtc,
    bounds.dayEndUtc,
  )

  const { slots, error } = buildSlotsForDate({
    dateStr,
    timeZone,
    durationMinutes: service.duration_minutes,
    hours,
    appointments,
  })

  if (error) {
    return json({ error }, 400)
  }

  return json({
    date: dateStr,
    timezone: timeZone,
    service_id: service.id,
    slots,
  })
}