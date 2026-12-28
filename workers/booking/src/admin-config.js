import {
  bumpServiceSortOrdersForInsert,
  countAppointmentsForService,
  countServicesForTenant,
  deleteTenantService,
  getTenantBySlug,
  insertTenantService,
  listBusinessHoursForTenant,
  listServicesForAdmin,
  renumberServiceSortOrders,
  replaceBusinessHours,
  updateTenantServices,
} from './db.js'
import {
  MAX_SERVICES_PER_TENANT,
  SERVICE_DURATION_MAX,
  SERVICE_DURATION_MIN,
  SERVICE_NAME_MAX,
  SERVICE_PRICE_LABEL_MAX,
} from './pilot-limits.js'
import { json } from './http.js'

const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/
const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export async function handleAdminTenantConfig(request, env, path, method) {
  const match = path.match(/^\/admin\/tenants\/([^/]+)\/(hours|services)$/)
  if (!match) return null

  const slug = match[1]
  const resource = match[2]
  const tenant = await getTenantBySlug(env.DB, slug)
  if (!tenant) return json({ error: 'tenant_not_found' }, 404)

  if (method === 'GET' && resource === 'hours') {
    const hours = await listBusinessHoursForTenant(env.DB, tenant.id)
    return json({
      tenant_slug: slug,
      display_name: tenant.display_name,
      timezone: tenant.timezone,
      hours,
    })
  }

  if (method === 'GET' && resource === 'services') {
    const services = await listServicesForAdmin(env.DB, tenant.id)
    return json({
      tenant_slug: slug,
      display_name: tenant.display_name,
      services,
      max_services: MAX_SERVICES_PER_TENANT,
      service_count: services.length,
    })
  }

  if (method === 'PUT' && resource === 'hours') {
    return handlePutHours(request, env, tenant)
  }

  if (method === 'PUT' && resource === 'services') {
    return handlePutServices(request, env, tenant)
  }

  if (method === 'POST' && resource === 'services') {
    return handlePostService(request, env, tenant)
  }

  if (method === 'GET' || method === 'PUT' || method === 'POST') {
    return json({ error: 'method_not_allowed' }, 405)
  }

  return null
}

async function handlePutHours(request, env, tenant) {
  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'invalid_json' }, 400)
  }

  const raw = body?.hours
  if (!Array.isArray(raw) || raw.length !== 7) {
    return json({ error: 'invalid_hours', message: 'hours must be an array of 7 weekdays (0=Sun … 6=Sat)' }, 400)
  }

  const normalized = []
  const seen = new Set()
  for (const row of raw) {
    const weekday = Number(row.weekday)
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      return json({ error: 'invalid_weekday' }, 400)
    }
    if (seen.has(weekday)) return json({ error: 'duplicate_weekday' }, 400)
    seen.add(weekday)

    const isClosed = row.is_closed === true || row.is_closed === 1 || row.is_closed === '1'
    let openTime = null
    let closeTime = null

    if (!isClosed) {
      openTime = String(row.open_time ?? '').trim()
      closeTime = String(row.close_time ?? '').trim()
      if (!HHMM_RE.test(openTime) || !HHMM_RE.test(closeTime)) {
        return json(
          { error: 'invalid_time', message: `${WEEKDAY_LABELS[weekday]}: use HH:MM 24h format` },
          400,
        )
      }
      const [oh, om] = openTime.split(':').map(Number)
      const [ch, cm] = closeTime.split(':').map(Number)
      if (oh * 60 + om >= ch * 60 + cm) {
        return json({ error: 'invalid_hours', message: `${WEEKDAY_LABELS[weekday]}: open must be before close` }, 400)
      }
    }

    normalized.push({ weekday, is_closed: isClosed ? 1 : 0, open_time: openTime, close_time: closeTime })
  }

  for (let w = 0; w <= 6; w++) {
    if (!seen.has(w)) {
      return json({ error: 'missing_weekday', message: `Missing weekday ${w}` }, 400)
    }
  }

  await replaceBusinessHours(env.DB, tenant.id, normalized)
  const hours = await listBusinessHoursForTenant(env.DB, tenant.id)
  return json({ ok: true, tenant_slug: tenant.slug, hours })
}

async function handlePostService(request, env, tenant) {
  let body
  try {
    body = await request.json()
  } catch {
    body = {}
  }

  const count = await countServicesForTenant(env.DB, tenant.id)
  if (count >= MAX_SERVICES_PER_TENANT) {
    return json(
      {
        error: 'service_limit_exceeded',
        message: `Maximum ${MAX_SERVICES_PER_TENANT} services per location.`,
      },
      400,
    )
  }

  const name = String(body?.name ?? '').trim()
  if (!name) {
    return json({ error: 'invalid_service_name', message: 'Name is required' }, 400)
  }
  if (name.length > SERVICE_NAME_MAX) {
    return json(
      { error: 'invalid_service_name', message: `Name must be ${SERVICE_NAME_MAX} characters or fewer` },
      400,
    )
  }

  const duration = body?.duration_minutes != null ? Number(body.duration_minutes) : 30
  if (!Number.isInteger(duration) || duration < SERVICE_DURATION_MIN || duration > SERVICE_DURATION_MAX) {
    return json({
      error: 'invalid_duration',
      message: `Duration must be ${SERVICE_DURATION_MIN}–${SERVICE_DURATION_MAX} minutes`,
    }, 400)
  }

  const priceLabelRaw = String(body?.price_label ?? '').trim()
  if (priceLabelRaw.length > SERVICE_PRICE_LABEL_MAX) {
    return json(
      {
        error: 'invalid_price_label',
        message: `Price label must be ${SERVICE_PRICE_LABEL_MAX} characters or fewer`,
      },
      400,
    )
  }
  const priceLabel = priceLabelRaw || null
  const active =
    body?.active === false || body?.active === 0 || body?.active === '0' ? 0 : 1

  const id = `svc-${crypto.randomUUID()}`
  await bumpServiceSortOrdersForInsert(env.DB, tenant.id)
  const sortOrder = 1

  await insertTenantService(env.DB, tenant.id, {
    id,
    name,
    duration_minutes: duration,
    price_label: priceLabel,
    sort_order: sortOrder,
    active,
  })

  const services = await listServicesForAdmin(env.DB, tenant.id)
  return json(
    {
      ok: true,
      tenant_slug: tenant.slug,
      service_id: id,
      services,
      max_services: MAX_SERVICES_PER_TENANT,
      service_count: services.length,
    },
    201,
  )
}

async function handlePutServices(request, env, tenant) {
  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'invalid_json' }, 400)
  }

  const raw = body?.services
  if (!Array.isArray(raw) || !raw.length) {
    return json({ error: 'invalid_services', message: 'services array required' }, 400)
  }

  const existing = await listServicesForAdmin(env.DB, tenant.id)
  const existingIds = new Set(existing.map((s) => s.id))
  const updates = []

  for (const row of raw) {
    const id = String(row.id ?? '').trim()
    if (!id || !existingIds.has(id)) {
      return json({ error: 'invalid_service', message: `Unknown service id: ${id || '(empty)'}` }, 400)
    }

    const name = String(row.name ?? '').trim()
    const duration = Number(row.duration_minutes)
    const priceLabel = String(row.price_label ?? '').trim() || null
    const sortOrder = Number(row.sort_order ?? 0)
    const active = row.active === true || row.active === 1 || row.active === '1' ? 1 : 0

    if (!name || name.length > SERVICE_NAME_MAX) {
      return json(
        { error: 'invalid_service_name', message: `Name must be ${SERVICE_NAME_MAX} characters or fewer` },
        400,
      )
    }
    if (
      !Number.isInteger(duration) ||
      duration < SERVICE_DURATION_MIN ||
      duration > SERVICE_DURATION_MAX
    ) {
      return json({
        error: 'invalid_duration',
        message: `Duration must be ${SERVICE_DURATION_MIN}–${SERVICE_DURATION_MAX} minutes`,
      }, 400)
    }
    if (priceLabel && priceLabel.length > SERVICE_PRICE_LABEL_MAX) {
      return json(
        {
          error: 'invalid_price_label',
          message: `Price label must be ${SERVICE_PRICE_LABEL_MAX} characters or fewer`,
        },
        400,
      )
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 1 || sortOrder > 999) {
      return json({ error: 'invalid_sort_order', message: 'sort order must be 1–999' }, 400)
    }

    updates.push({
      id,
      name,
      duration_minutes: duration,
      price_label: priceLabel,
      sort_order: sortOrder,
      active,
    })
  }

  updates.sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id))
  updates.forEach((row, index) => {
    row.sort_order = index + 1
  })

  if (updates.length !== existing.length) {
    return json(
      { error: 'invalid_services', message: 'Save must include every service — use Add service for new rows' },
      400,
    )
  }

  if (existing.length > MAX_SERVICES_PER_TENANT) {
    return json(
      {
        error: 'service_limit_exceeded',
        message: `This location has more than ${MAX_SERVICES_PER_TENANT} services — contact support.`,
      },
      400,
    )
  }

  await updateTenantServices(env.DB, tenant.id, updates)
  const services = await listServicesForAdmin(env.DB, tenant.id)
  return json({ ok: true, tenant_slug: tenant.slug, services })
}

export async function handleDeleteService(env, slug, serviceId) {
  const tenant = await getTenantBySlug(env.DB, slug)
  if (!tenant) return json({ error: 'tenant_not_found' }, 404)

  const id = String(serviceId ?? '').trim()
  if (!id) return json({ error: 'invalid_service' }, 400)

  const services = await listServicesForAdmin(env.DB, tenant.id)
  if (!services.some((s) => s.id === id)) {
    return json({ error: 'invalid_service', message: 'Service not found' }, 404)
  }

  const apptCount = await countAppointmentsForService(env.DB, tenant.id, id)
  if (apptCount > 0) {
    return json(
      {
        error: 'service_has_appointments',
        message: `Cannot delete — ${apptCount} booking(s) use this service. Hide it with Active off instead.`,
      },
      400,
    )
  }

  await deleteTenantService(env.DB, tenant.id, id)
  await renumberServiceSortOrders(env.DB, tenant.id)

  const next = await listServicesForAdmin(env.DB, tenant.id)
  return json({
    ok: true,
    tenant_slug: tenant.slug,
    services: next,
    max_services: MAX_SERVICES_PER_TENANT,
    service_count: next.length,
  })
}