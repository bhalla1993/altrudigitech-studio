import {
  formatLocalDate,
  isValidDateString,
  localWallClockToUtcIso,
  wallClockToUtcMs,
} from './timezone.js'

/** D7: 30-minute grid */
export const SLOT_STEP_MINUTES = 30

function hhmmToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map((n) => Number(n))
  return h * 60 + m
}

function minutesToHhmm(total) {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function intervalsOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB
}

/**
 * Slot starts (HH:MM local) from open→close such that start + duration ≤ close.
 */
export function generateLocalSlotStarts(openTime, closeTime, durationMinutes, stepMinutes = SLOT_STEP_MINUTES) {
  const openMin = hhmmToMinutes(openTime)
  const closeMin = hhmmToMinutes(closeTime)
  const starts = []
  for (let start = openMin; start + durationMinutes <= closeMin; start += stepMinutes) {
    starts.push(minutesToHhmm(start))
  }
  return starts
}

/**
 * @param {object} opts
 * @param {string} opts.dateStr - YYYY-MM-DD in tenant TZ
 * @param {string} opts.timeZone
 * @param {number} opts.durationMinutes
 * @param {{ is_closed: number, open_time: string|null, close_time: string|null }|null} opts.hours
 * @param {{ start_at: string, end_at: string }[]} opts.appointments
 * @param {number} [opts.nowUtcMs]
 * @returns {{ slots: { start_at: string, end_at: string }[], error?: string }}
 */
export function buildSlotsForDate({
  dateStr,
  timeZone,
  durationMinutes,
  hours,
  appointments,
  nowUtcMs = Date.now(),
}) {
  if (!isValidDateString(dateStr)) {
    return { slots: [], error: 'invalid_date' }
  }

  if (!hours || hours.is_closed) {
    return { slots: [] }
  }

  if (!hours.open_time || !hours.close_time) {
    return { slots: [] }
  }

  const localStarts = generateLocalSlotStarts(hours.open_time, hours.close_time, durationMinutes)
  const todayLocal = formatLocalDate(timeZone, nowUtcMs)
  const isToday = dateStr === todayLocal

  const slots = []
  for (const hhmm of localStarts) {
    const startMs = wallClockToUtcMs(dateStr, hhmm, timeZone)
    if (startMs == null) continue

    if (isToday && startMs <= nowUtcMs) continue

    const endMs = startMs + durationMinutes * 60 * 1000
    const startAt = new Date(startMs).toISOString()
    const endAt = new Date(endMs).toISOString()

    const blocked = appointments.some((a) =>
      intervalsOverlap(startMs, endMs, Date.parse(a.start_at), Date.parse(a.end_at)),
    )
    if (blocked) continue

    slots.push({ start_at: startAt, end_at: endAt })
  }

  return { slots }
}

export function dayBoundsUtcIso(dateStr, timeZone) {
  const dayStart = localWallClockToUtcIso(dateStr, '00:00', timeZone)
  const nextDate = addDaysToDateString(dateStr, 1)
  const nextDayStart = localWallClockToUtcIso(nextDate, '00:00', timeZone)
  if (!dayStart || !nextDayStart) return null
  return { dayStartUtc: dayStart, dayEndUtc: nextDayStart }
}

function addDaysToDateString(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}