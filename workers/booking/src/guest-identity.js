/** Normalize guest email for duplicate-day checks (D24). */
export function normalizeGuestEmail(email) {
  return String(email || '')
    .trim()
    .toLowerCase()
}

/** Digits-only phone; empty if fewer than 7 digits (ignore junk). */
export function normalizeGuestPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  if (digits.length < 7) return ''
  return digits
}

/** Whether an existing row matches the guest booking identity for same-day rule. */
export function guestIdentityMatchesExisting({ guestEmail, guestPhone }, row) {
  if (normalizeGuestEmail(row.guest_email) === normalizeGuestEmail(guestEmail)) {
    return 'email'
  }
  const newPhone = normalizeGuestPhone(guestPhone)
  if (newPhone && row.guest_phone && normalizeGuestPhone(row.guest_phone) === newPhone) {
    return 'phone'
  }
  return null
}