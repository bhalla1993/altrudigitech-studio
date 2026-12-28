import { listConfirmedAppointmentsStartingOnLocalDay } from './db.js'
import { guestIdentityMatchesExisting } from './guest-identity.js'
import { dayBoundsUtcIso } from './slots.js'
import { formatLocalDate } from './timezone.js'

/**
 * D24: at most one confirmed booking per tenant per local calendar day per email
 * (and per phone when the new booking includes a phone).
 */
export async function findSameDayGuestBookingConflict(
  db,
  tenant,
  startAtIso,
  { guestEmail, guestPhone },
  nowMs = Date.now(),
) {
  const timeZone = tenant.timezone || 'America/Toronto'
  const startMs = Date.parse(startAtIso)
  const dateStr = formatLocalDate(timeZone, Number.isNaN(startMs) ? nowMs : startMs)
  const bounds = dayBoundsUtcIso(dateStr, timeZone)
  if (!bounds) return null

  const rows = await listConfirmedAppointmentsStartingOnLocalDay(
    db,
    tenant.id,
    bounds.dayStartUtc,
    bounds.dayEndUtc,
  )

  for (const row of rows) {
    const match = guestIdentityMatchesExisting({ guestEmail, guestPhone }, row)
    if (match) return { match, local_date: dateStr }
  }
  return null
}