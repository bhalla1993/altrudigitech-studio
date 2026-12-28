/**
 * Toronto-local calendar dates for availability (D6: display TZ America/Toronto, store UTC).
 * Query param `date=YYYY-MM-DD` is always that calendar day in the tenant timezone, not UTC midnight.
 */

const WEEKDAY_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

const formatterCache = new Map()

function zonedPartsFormatter(timeZone) {
  if (!formatterCache.has(timeZone)) {
    formatterCache.set(
      timeZone,
      new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }),
    )
  }
  return formatterCache.get(timeZone)
}

export function isValidDateString(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !Number.isNaN(Date.parse(`${dateStr}T12:00:00.000Z`))
}

export function getZonedParts(utcMs, timeZone) {
  const parts = zonedPartsFormatter(timeZone).formatToParts(new Date(utcMs))
  const pick = (type) => parts.find((p) => p.type === type)?.value
  return {
    year: Number(pick('year')),
    month: Number(pick('month')),
    day: Number(pick('day')),
    hour: Number(pick('hour')),
    minute: Number(pick('minute')),
    second: Number(pick('second')),
  }
}

export function formatLocalDate(timeZone, utcMs = Date.now()) {
  const p = getZonedParts(utcMs, timeZone)
  const mm = String(p.month).padStart(2, '0')
  const dd = String(p.day).padStart(2, '0')
  return `${p.year}-${mm}-${dd}`
}

/**
 * UTC ms for wall-clock `HH:MM` on `dateStr` in `timeZone` (DST-safe).
 */
function localDateStringFromParts(p) {
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

function localMinutesFromParts(p) {
  return p.hour * 60 + p.minute
}

export function wallClockToUtcMs(dateStr, hhmm, timeZone) {
  const [wantH, wantM] = hhmm.split(':').map((n) => Number(n))
  const wantMinutes = wantH * 60 + wantM
  const anchor = Date.parse(`${dateStr}T12:00:00.000Z`)
  let lo = anchor - 36 * 60 * 60 * 1000
  let hi = anchor + 36 * 60 * 60 * 1000

  for (let i = 0; i < 48; i++) {
    const mid = Math.floor((lo + hi) / 2 / 60_000) * 60_000
    const p = getZonedParts(mid, timeZone)
    const ds = localDateStringFromParts(p)
    const mins = localMinutesFromParts(p)
    const cmp =
      ds < dateStr ? -1 : ds > dateStr ? 1 : mins < wantMinutes ? -1 : mins > wantMinutes ? 1 : 0
    if (cmp < 0) lo = mid + 60_000
    else hi = mid
  }

  const base = Math.floor(lo / 60_000) * 60_000
  for (let t = base - 2 * 60_000; t <= base + 2 * 60_000; t += 1000) {
    const p = getZonedParts(t, timeZone)
    if (
      localDateStringFromParts(p) === dateStr &&
      localMinutesFromParts(p) === wantMinutes &&
      p.second === 0
    ) {
      return t
    }
  }
  return null
}

/** weekday 0=Sun … 6=Sat for calendar date in tenant timezone */
export function weekdayForLocalDate(dateStr, timeZone) {
  const noonUtc = wallClockToUtcMs(dateStr, '12:00', timeZone)
  if (noonUtc == null) return null
  const short = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' })
    .format(new Date(noonUtc))
    .slice(0, 3)
  return WEEKDAY_MAP[short] ?? null
}

export function localWallClockToUtcIso(dateStr, hhmm, timeZone) {
  const ms = wallClockToUtcMs(dateStr, hhmm, timeZone)
  if (ms == null) return null
  return new Date(ms).toISOString()
}