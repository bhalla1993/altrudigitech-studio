export function formatWhenLocal(startAtIso, endAtIso, timeZone) {
  const start = new Date(startAtIso)
  const end = new Date(endAtIso)
  const dateFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  const timeFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
  })
  return {
    dateLine: dateFmt.format(start),
    timeLine: `${timeFmt.format(start)} – ${timeFmt.format(end)} (${timeZone})`,
  }
}

export function buildGuestBookingEmail({
  displayName,
  serviceName,
  when,
  guestName,
  appointmentId,
}) {
  const subject = `Confirmed · ${serviceName} at ${displayName}`
  const text = [
    `Hi ${guestName},`,
    '',
    `You're booked at ${displayName}.`,
    '',
    `Service: ${serviceName}`,
    `When: ${when.dateLine}`,
    `Time: ${when.timeLine}`,
    '',
    `Reference: ${appointmentId}`,
    '',
    'If you need to change or cancel, reply to this email or contact the studio.',
    '',
    displayName,
  ].join('\n')
  return { subject, text }
}

export function buildOwnerBookingEmail({
  displayName,
  serviceName,
  when,
  guestName,
  guestEmail,
  guestPhone,
  appointmentId,
  tenantSlug,
}) {
  const subject = `New booking · ${guestName} · ${serviceName}`
  const phoneLine = guestPhone ? `Phone: ${guestPhone}` : 'Phone: (not provided)'
  const text = [
    `New appointment at ${displayName} (${tenantSlug})`,
    '',
    `Service: ${serviceName}`,
    `When: ${when.dateLine}`,
    `Time: ${when.timeLine}`,
    '',
    `Guest: ${guestName}`,
    `Email: ${guestEmail}`,
    phoneLine,
    '',
    `Reference: ${appointmentId}`,
  ].join('\n')
  return { subject, text }
}

export function buildGuestCancellationEmail({
  displayName,
  serviceName,
  when,
  guestName,
  appointmentId,
}) {
  const subject = `Cancelled · ${serviceName} at ${displayName}`
  const text = [
    `Hi ${guestName},`,
    '',
    `Your appointment at ${displayName} has been cancelled.`,
    '',
    `Service: ${serviceName}`,
    `Was scheduled: ${when.dateLine}`,
    `Time: ${when.timeLine}`,
    '',
    `Reference: ${appointmentId}`,
    '',
    'To book again, use the studio booking link.',
    '',
    displayName,
  ].join('\n')
  return { subject, text }
}

export function buildOwnerCancellationEmail({
  displayName,
  serviceName,
  when,
  guestName,
  guestEmail,
  guestPhone,
  appointmentId,
  tenantSlug,
}) {
  const subject = `Booking cancelled · ${guestName} · ${serviceName}`
  const phoneLine = guestPhone ? `Phone: ${guestPhone}` : 'Phone: (not provided)'
  const text = [
    `Appointment cancelled at ${displayName} (${tenantSlug})`,
    '',
    `Service: ${serviceName}`,
    `Was scheduled: ${when.dateLine}`,
    `Time: ${when.timeLine}`,
    '',
    `Guest: ${guestName}`,
    `Email: ${guestEmail}`,
    phoneLine,
    '',
    `Reference: ${appointmentId}`,
    '',
    'Cancelled via admin. The time slot is available to book again.',
  ].join('\n')
  return { subject, text }
}