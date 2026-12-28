import {
  buildGuestBookingEmail,
  buildGuestCancellationEmail,
  buildOwnerBookingEmail,
  buildOwnerCancellationEmail,
  formatWhenLocal,
} from './email-format.js'

/**
 * Booking Worker only — does not affect lead form / studio templates.
 * | `off` / `none` | No emails (pilot load testing) |
 * | `log` | Print bodies in wrangler log |
 * | `resend` | Send via Resend |
 */
export function resolveNotifyMode(env) {
  const raw = String(env.BOOKING_NOTIFY_MODE ?? '').trim().toLowerCase()
  if (raw === 'off' || raw === 'none' || raw === 'disabled' || raw === 'skip') return 'off'
  if (raw === 'log' || raw === 'stdout') return 'log'
  if (raw === 'resend' || raw === 'send') return 'resend'
  return env.RESEND_API_KEY ? 'resend' : 'log'
}

function logNotification(kind, messages) {
  const block = [
    '',
    `========== Altru Scheduler · ${kind} email (log mode) ==========`,
    ...messages.flatMap((m) => [
      '',
      `[${m.role}] To: ${m.to}`,
      `Subject: ${m.subject}`,
      '---',
      m.text,
      '---',
    ]),
    '',
    '================================================================',
    '',
  ].join('\n')
  console.log(block)
}

async function sendViaResend(env, { to, subject, text, replyTo }) {
  const apiKey = env.RESEND_API_KEY
  if (!apiKey) {
    throw new Error('RESEND_API_KEY not configured')
  }
  const from = env.RESEND_FROM || 'AltruDigiTech <hello@altrudigitech.com>'

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo || undefined,
      subject,
      text,
    }),
  })

  const raw = await res.text()
  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    parsed = { raw }
  }
  if (!res.ok) {
    const err = new Error('Resend send failed')
    err.detail = parsed
    err.status = res.status
    throw err
  }
  return parsed
}

/**
 * Guest + owner notifications after a confirmed booking.
 * Does not throw — logs failures so the appointment still returns 201.
 */
export async function sendBookingNotifications(env, payload) {
  const {
    tenant,
    service,
    appointmentId,
    startAt,
    endAt,
    timeZone,
    guestName,
    guestEmail,
    guestPhone,
  } = payload

  const when = formatWhenLocal(startAt, endAt, timeZone)
  const guest = buildGuestBookingEmail({
    displayName: tenant.display_name,
    serviceName: service.name,
    when,
    guestName,
    appointmentId,
  })
  const owner = buildOwnerBookingEmail({
    displayName: tenant.display_name,
    serviceName: service.name,
    when,
    guestName,
    guestEmail,
    guestPhone,
    appointmentId,
    tenantSlug: tenant.slug,
  })

  const ownerTo =
    tenant.owner_email || env.BOOKING_OWNER_FALLBACK || env.STUDIO_LEAD_EMAIL || ''
  const messages = [
    { role: 'GUEST', to: guestEmail, subject: guest.subject, text: guest.text },
    { role: 'OWNER', to: ownerTo || '(no owner_email)', subject: owner.subject, text: owner.text },
  ]

  return deliverGuestOwnerMessages(env, {
    kind: 'booking',
    messages,
    guestEmail,
    ownerTo,
    guest,
    owner,
  })
}

/**
 * Guest + owner notifications after admin cancel.
 * Does not throw — failures are logged; cancel still returns 200.
 */
export async function sendCancellationNotifications(env, payload) {
  const {
    tenant,
    service,
    appointmentId,
    startAt,
    endAt,
    timeZone,
    guestName,
    guestEmail,
    guestPhone,
  } = payload

  const when = formatWhenLocal(startAt, endAt, timeZone)
  const guest = buildGuestCancellationEmail({
    displayName: tenant.display_name,
    serviceName: service.name,
    when,
    guestName,
    appointmentId,
  })
  const owner = buildOwnerCancellationEmail({
    displayName: tenant.display_name,
    serviceName: service.name,
    when,
    guestName,
    guestEmail,
    guestPhone,
    appointmentId,
    tenantSlug: tenant.slug,
  })

  const ownerTo =
    tenant.owner_email || env.BOOKING_OWNER_FALLBACK || env.STUDIO_LEAD_EMAIL || ''
  const messages = [
    { role: 'GUEST', to: guestEmail, subject: guest.subject, text: guest.text },
    { role: 'OWNER', to: ownerTo || '(no owner_email)', subject: owner.subject, text: owner.text },
  ]

  return deliverGuestOwnerMessages(env, {
    kind: 'cancellation',
    messages,
    guestEmail,
    ownerTo,
    guest,
    owner,
  })
}

async function deliverGuestOwnerMessages(
  env,
  { kind, messages, guestEmail, ownerTo, guest, owner },
) {
  const mode = resolveNotifyMode(env)

  if (mode === 'off') {
    console.log(
      `[Altru Scheduler] Notifications skipped (BOOKING_NOTIFY_MODE=off) — ${kind}; guest=${guestEmail}; owner=${ownerTo || 'n/a'}`,
    )
    return { mode: 'off', ok: true }
  }

  if (mode === 'log') {
    logNotification(kind, messages.filter((m) => m.role === 'GUEST' || ownerTo))
    if (!ownerTo) {
      console.log('[Altru Scheduler] Skipped owner email — no tenant.owner_email')
    }
    return { mode: 'log', ok: true }
  }

  await sendViaResend(env, {
    to: guestEmail,
    subject: guest.subject,
    text: guest.text,
    replyTo: ownerTo || undefined,
  })

  if (ownerTo) {
    await sendViaResend(env, {
      to: ownerTo,
      subject: owner.subject,
      text: owner.text,
      replyTo: guestEmail,
    })
  } else {
    console.warn('[Altru Scheduler] Owner notification skipped — no owner_email')
  }

  return { mode: 'resend', ok: true }
}