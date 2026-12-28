import {
  BOOKING_HORIZON_MAX,
  BOOKING_HORIZON_MIN,
  DEFAULT_BOOKING_HORIZON_DAYS,
} from './pilot-limits.js'
import { formatLocalDate, isValidDateString } from './timezone.js'

export function addDaysToDateString(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0))
  return dt.toISOString().slice(0, 10)
}

/** Clamp tenant column or default (D23). */
export function resolveBookingHorizonDays(tenant) {
  const raw = tenant?.booking_horizon_days
  if (raw == null || raw === '') return DEFAULT_BOOKING_HORIZON_DAYS
  const n = Number(raw)
  if (!Number.isFinite(n)) return DEFAULT_BOOKING_HORIZON_DAYS
  return Math.min(BOOKING_HORIZON_MAX, Math.max(BOOKING_HORIZON_MIN, Math.floor(n)))
}

export function maxBookableDateStr(timeZone, horizonDays, nowMs = Date.now()) {
  const today = formatLocalDate(timeZone, nowMs)
  return addDaysToDateString(today, horizonDays)
}

export function bookingHorizonForTenant(tenant, nowMs = Date.now()) {
  const timeZone = tenant.timezone || 'America/Toronto'
  const booking_horizon_days = resolveBookingHorizonDays(tenant)
  const max_booking_date = maxBookableDateStr(timeZone, booking_horizon_days, nowMs)
  return { timeZone, booking_horizon_days, max_booking_date }
}

/** Local calendar date must be today .. max (inclusive). */
export function isDateWithinBookingHorizon(dateStr, timeZone, horizonDays, nowMs = Date.now()) {
  if (!isValidDateString(dateStr)) return false
  const today = formatLocalDate(timeZone, nowMs)
  const max = maxBookableDateStr(timeZone, horizonDays, nowMs)
  return dateStr >= today && dateStr <= max
}