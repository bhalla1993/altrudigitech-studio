import {
  adminConfigured,
  adminSecret,
  adminSessionToken,
  clearSessionCookieHeader,
  isAdminRequest,
  sessionCookieHeader,
} from './admin-auth.js'
import {
  cancelAppointmentById,
  getAppointmentForAdmin,
  getAppointmentNotifyContext,
  listAppointmentsInRange,
  listTenantsForAdmin,
} from './db.js'
import { MAX_SERVICES_PER_TENANT } from './pilot-limits.js'
import { handleAdminTenantConfig, handleDeleteService } from './admin-config.js'
import { sendCancellationNotifications } from './notify.js'
import { dayBoundsUtcIso } from './slots.js'
import { isValidDateString } from './timezone.js'
import { json } from './http.js'

function unauthorized() {
  return json({ error: 'unauthorized' }, 401)
}

async function requireAdmin(request, env) {
  if (!adminConfigured(env)) {
    return { error: json({ error: 'admin_not_configured' }, 503) }
  }
  if (!(await isAdminRequest(request, env))) {
    return { error: unauthorized() }
  }
  return { ok: true }
}

export async function handleAdminApi(request, env, path) {
  if (path === '/admin/login' && request.method === 'POST') {
    return handleAdminLogin(request, env)
  }

  if (path === '/admin/logout' && request.method === 'POST') {
    const gate = await requireAdmin(request, env)
    if (gate.error) return gate.error
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Set-Cookie': clearSessionCookieHeader(request),
      },
    })
  }

  if (path === '/admin/tenants' && request.method === 'GET') {
    const gate = await requireAdmin(request, env)
    if (gate.error) return gate.error
    const tenants = await listTenantsForAdmin(env.DB)
    return json({
      tenants,
      max_services_per_tenant: MAX_SERVICES_PER_TENANT,
    })
  }

  if (path === '/admin/appointments' && request.method === 'GET') {
    const gate = await requireAdmin(request, env)
    if (gate.error) return gate.error
    return handleListAppointments(request, env)
  }

  const cancelMatch = path.match(/^\/admin\/appointments\/([^/]+)\/cancel$/)
  if (cancelMatch && request.method === 'POST') {
    const gate = await requireAdmin(request, env)
    if (gate.error) return gate.error
    return handleCancelAppointment(env, cancelMatch[1])
  }

  const deleteServiceMatch = path.match(/^\/admin\/tenants\/([^/]+)\/services\/([^/]+)$/)
  if (deleteServiceMatch && request.method === 'DELETE') {
    const gate = await requireAdmin(request, env)
    if (gate.error) return gate.error
    return handleDeleteService(env, deleteServiceMatch[1], deleteServiceMatch[2])
  }

  const tenantConfig = path.match(/^\/admin\/tenants\/[^/]+\/(hours|services)$/)
  if (tenantConfig) {
    const gate = await requireAdmin(request, env)
    if (gate.error) return gate.error
    const res = await handleAdminTenantConfig(request, env, path, request.method)
    if (res) return res
  }

  return null
}

async function handleAdminLogin(request, env) {
  if (!adminConfigured(env)) {
    return json({ error: 'admin_not_configured' }, 503)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'invalid_json' }, 400)
  }

  const password = String(body?.password ?? '').trim()
  const secret = adminSecret(env)
  if (!password || password !== secret) {
    return json({ error: 'unauthorized' }, 401)
  }

  const token = await adminSessionToken(env)
  return new Response(JSON.stringify({ ok: true, token }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': sessionCookieHeader(token, request),
    },
  })
}

async function handleListAppointments(request, env) {
  const url = new URL(request.url)
  const tenantSlug = url.searchParams.get('tenant_slug')?.trim()
  const fromDate = url.searchParams.get('from')?.trim()
  const toDate = url.searchParams.get('to')?.trim()
  const statusFilter = url.searchParams.get('status')?.trim() || 'all'

  if (!tenantSlug || !fromDate || !toDate) {
    return json({ error: 'missing_query', message: 'tenant_slug, from, and to required' }, 400)
  }
  if (!isValidDateString(fromDate) || !isValidDateString(toDate)) {
    return json({ error: 'invalid_date' }, 400)
  }
  if (fromDate > toDate) {
    return json({ error: 'invalid_range', message: 'from must be on or before to' }, 400)
  }

  const tenant = await env.DB.prepare(
    'SELECT id, slug, display_name, timezone FROM tenants WHERE slug = ?',
  )
    .bind(tenantSlug)
    .first()
  if (!tenant) {
    return json({ error: 'tenant_not_found' }, 404)
  }

  const timeZone = tenant.timezone || env.DEFAULT_TIMEZONE || 'America/Toronto'
  const fromBounds = dayBoundsUtcIso(fromDate, timeZone)
  const toBounds = dayBoundsUtcIso(toDate, timeZone)
  if (!fromBounds || !toBounds) {
    return json({ error: 'invalid_date' }, 400)
  }

  const appointments = await listAppointmentsInRange(env.DB, {
    tenantId: tenant.id,
    rangeStartUtc: fromBounds.dayStartUtc,
    rangeEndUtc: toBounds.dayEndUtc,
    statusFilter,
  })

  return json({
    tenant_slug: tenant.slug,
    timezone: timeZone,
    from: fromDate,
    to: toDate,
    appointments,
  })
}

async function handleCancelAppointment(env, appointmentId) {
  const ctx = await getAppointmentNotifyContext(env.DB, appointmentId)
  if (!ctx) {
    return json({ error: 'not_found' }, 404)
  }
  if (ctx.status === 'cancelled') {
    return json({ id: appointmentId, status: 'cancelled', already: true })
  }

  const cancelledAt = new Date().toISOString()
  const updated = await cancelAppointmentById(env.DB, appointmentId, cancelledAt)
  if (!updated) {
    return json({ error: 'not_found' }, 404)
  }

  const timeZone = ctx.timezone || env.DEFAULT_TIMEZONE || 'America/Toronto'
  const notify = await sendCancellationNotifications(env, {
    tenant: {
      slug: ctx.tenant_slug,
      display_name: ctx.display_name,
      owner_email: ctx.owner_email,
    },
    service: { name: ctx.service_name },
    appointmentId: ctx.id,
    startAt: ctx.start_at,
    endAt: ctx.end_at,
    timeZone,
    guestName: ctx.guest_name,
    guestEmail: ctx.guest_email,
    guestPhone: ctx.guest_phone,
  }).catch((err) => {
    console.error('[Altru Scheduler] Cancel notification error:', err?.message ?? err, err?.detail)
    return { mode: 'error', ok: false }
  })

  return json({
    id: appointmentId,
    status: 'cancelled',
    cancelled_at: cancelledAt,
    notify: notify?.mode ? { mode: notify.mode, ok: notify.ok } : undefined,
  })
}