export async function getTenantBySlug(db, slug) {
  return db
    .prepare(
      `SELECT id, slug, display_name, owner_email, timezone, booking_horizon_days
       FROM tenants WHERE slug = ?`,
    )
    .bind(slug)
    .first()
}

export async function listTenantsForAdmin(db) {
  const { results } = await db
    .prepare(
      `SELECT slug, display_name, timezone
       FROM tenants
       ORDER BY display_name ASC, slug ASC`,
    )
    .all()
  return results ?? []
}

export async function listActiveServices(db, tenantId) {
  const { results } = await db
    .prepare(
      `SELECT id, name, duration_minutes, price_label
       FROM services
       WHERE tenant_id = ? AND active = 1
       ORDER BY sort_order ASC, name ASC`,
    )
    .bind(tenantId)
    .all()
  return results ?? []
}

export async function getServiceForTenant(db, tenantId, serviceId) {
  return db
    .prepare(
      `SELECT id, name, duration_minutes, price_label
       FROM services
       WHERE tenant_id = ? AND id = ? AND active = 1`,
    )
    .bind(tenantId, serviceId)
    .first()
}

export async function listBusinessHoursForTenant(db, tenantId) {
  const { results } = await db
    .prepare(
      `SELECT weekday, open_time, close_time, is_closed
       FROM business_hours
       WHERE tenant_id = ?
       ORDER BY weekday ASC`,
    )
    .bind(tenantId)
    .all()
  return results ?? []
}

export async function listServicesForAdmin(db, tenantId) {
  const { results } = await db
    .prepare(
      `SELECT id, name, duration_minutes, price_label, sort_order, active
       FROM services
       WHERE tenant_id = ?
       ORDER BY sort_order ASC, name ASC`,
    )
    .bind(tenantId)
    .all()
  return (results ?? []).map((s) => ({
    ...s,
    active: Boolean(s.active),
  }))
}

export async function replaceBusinessHours(db, tenantId, rows) {
  const statements = rows.map((row) =>
    db
      .prepare(
        `UPDATE business_hours
         SET open_time = ?, close_time = ?, is_closed = ?
         WHERE tenant_id = ? AND weekday = ?`,
      )
      .bind(row.open_time, row.close_time, row.is_closed, tenantId, row.weekday),
  )
  await db.batch(statements)
}

export async function countServicesForTenant(db, tenantId) {
  const row = await db
    .prepare('SELECT COUNT(*) AS n FROM services WHERE tenant_id = ?')
    .bind(tenantId)
    .first()
  return Number(row?.n ?? 0)
}

export async function countAppointmentsForService(db, tenantId, serviceId) {
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS n FROM appointments WHERE tenant_id = ? AND service_id = ?`,
    )
    .bind(tenantId, serviceId)
    .first()
  return Number(row?.n ?? 0)
}

export async function deleteTenantService(db, tenantId, serviceId) {
  await db
    .prepare(`DELETE FROM services WHERE tenant_id = ? AND id = ?`)
    .bind(tenantId, serviceId)
    .run()
}

export async function renumberServiceSortOrders(db, tenantId) {
  const { results } = await db
    .prepare(
      `SELECT id FROM services WHERE tenant_id = ? ORDER BY sort_order ASC, name ASC`,
    )
    .bind(tenantId)
    .all()
  const ids = results ?? []
  const statements = ids.map((row, index) =>
    db
      .prepare(`UPDATE services SET sort_order = ? WHERE tenant_id = ? AND id = ?`)
      .bind(index + 1, tenantId, row.id),
  )
  if (statements.length) await db.batch(statements)
}

/** Make room at sort_order 1 for a new row (existing rows shift down). */
export async function bumpServiceSortOrdersForInsert(db, tenantId) {
  await db
    .prepare(`UPDATE services SET sort_order = sort_order + 1 WHERE tenant_id = ?`)
    .bind(tenantId)
    .run()
}

export async function insertTenantService(db, tenantId, service) {
  await db
    .prepare(
      `INSERT INTO services (id, tenant_id, name, duration_minutes, price_label, sort_order, active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      service.id,
      tenantId,
      service.name,
      service.duration_minutes,
      service.price_label,
      service.sort_order,
      service.active,
    )
    .run()
}

export async function updateTenantServices(db, tenantId, updates) {
  const statements = updates.map((s) =>
    db
      .prepare(
        `UPDATE services
         SET name = ?, duration_minutes = ?, price_label = ?, sort_order = ?, active = ?
         WHERE tenant_id = ? AND id = ?`,
      )
      .bind(s.name, s.duration_minutes, s.price_label, s.sort_order, s.active, tenantId, s.id),
  )
  await db.batch(statements)
}

export async function listClosedWeekdays(db, tenantId) {
  const { results } = await db
    .prepare(
      `SELECT weekday FROM business_hours WHERE tenant_id = ? AND is_closed = 1 ORDER BY weekday ASC`,
    )
    .bind(tenantId)
    .all()
  return (results ?? []).map((r) => r.weekday)
}

export async function getBusinessHoursForWeekday(db, tenantId, weekday) {
  return db
    .prepare(
      `SELECT weekday, open_time, close_time, is_closed
       FROM business_hours
       WHERE tenant_id = ? AND weekday = ?`,
    )
    .bind(tenantId, weekday)
    .first()
}

/** Confirmed appointments overlapping [dayStartUtc, dayEndUtc) ISO bounds */
export async function listConfirmedAppointmentsOverlapping(db, tenantId, dayStartUtc, dayEndUtc) {
  const { results } = await db
    .prepare(
      `SELECT start_at, end_at
       FROM appointments
       WHERE tenant_id = ?
         AND status = 'confirmed'
         AND start_at < ?
         AND end_at > ?`,
    )
    .bind(tenantId, dayEndUtc, dayStartUtc)
    .all()
  return results ?? []
}

/** Confirmed appointments whose start falls on the local calendar day (UTC bounds). */
export async function listConfirmedAppointmentsStartingOnLocalDay(
  db,
  tenantId,
  dayStartUtc,
  dayEndUtc,
) {
  const { results } = await db
    .prepare(
      `SELECT guest_email, guest_phone
       FROM appointments
       WHERE tenant_id = ?
         AND status = 'confirmed'
         AND start_at >= ?
         AND start_at < ?`,
    )
    .bind(tenantId, dayStartUtc, dayEndUtc)
    .all()
  return results ?? []
}

export async function hasConfirmedOverlap(db, tenantId, startAtIso, endAtIso) {
  const row = await db
    .prepare(
      `SELECT id FROM appointments
       WHERE tenant_id = ?
         AND status = 'confirmed'
         AND start_at < ?
         AND end_at > ?
       LIMIT 1`,
    )
    .bind(tenantId, endAtIso, startAtIso)
    .first()
  return Boolean(row)
}

export async function listAppointmentsInRange(
  db,
  { tenantId, rangeStartUtc, rangeEndUtc, statusFilter = 'all' },
) {
  let statusClause = ''
  if (statusFilter === 'confirmed' || statusFilter === 'cancelled') {
    statusClause = ' AND a.status = ?'
  }

  const stmt = db.prepare(
    `SELECT
       a.id,
       a.start_at,
       a.end_at,
       a.guest_name,
       a.guest_email,
       a.guest_phone,
       a.status,
       a.created_at,
       a.cancelled_at,
       s.name AS service_name
     FROM appointments a
     JOIN services s ON s.id = a.service_id
     WHERE a.tenant_id = ?
       AND a.start_at >= ?
       AND a.start_at < ?
       ${statusClause}
     ORDER BY a.start_at ASC`,
  )

  const bound =
    statusFilter === 'confirmed' || statusFilter === 'cancelled'
      ? stmt.bind(tenantId, rangeStartUtc, rangeEndUtc, statusFilter)
      : stmt.bind(tenantId, rangeStartUtc, rangeEndUtc)

  const { results } = await bound.all()
  return results ?? []
}

export async function getAppointmentForAdmin(db, appointmentId) {
  return db
    .prepare(
      `SELECT a.id, a.tenant_id, a.status, a.start_at, a.end_at
       FROM appointments a
       WHERE a.id = ?`,
    )
    .bind(appointmentId)
    .first()
}

/** Join tenant + service for cancel/booking notification payloads. */
export async function getAppointmentNotifyContext(db, appointmentId) {
  return db
    .prepare(
      `SELECT
         a.id,
         a.status,
         a.start_at,
         a.end_at,
         a.guest_name,
         a.guest_email,
         a.guest_phone,
         t.slug AS tenant_slug,
         t.display_name,
         t.owner_email,
         t.timezone,
         s.id AS service_id,
         s.name AS service_name
       FROM appointments a
       JOIN tenants t ON t.id = a.tenant_id
       JOIN services s ON s.id = a.service_id
       WHERE a.id = ?`,
    )
    .bind(appointmentId)
    .first()
}

export async function cancelAppointmentById(db, appointmentId, cancelledAtIso) {
  const result = await db
    .prepare(
      `UPDATE appointments
       SET status = 'cancelled', cancelled_at = ?
       WHERE id = ? AND status = 'confirmed'`,
    )
    .bind(cancelledAtIso, appointmentId)
    .run()
  return (result.meta?.changes ?? 0) > 0
}

export async function insertAppointment(
  db,
  { id, tenantId, serviceId, startAt, endAt, guestName, guestEmail, guestPhone, createdAt },
) {
  return db
    .prepare(
      `INSERT INTO appointments (
         id, tenant_id, service_id, start_at, end_at,
         guest_name, guest_email, guest_phone, status, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
    )
    .bind(id, tenantId, serviceId, startAt, endAt, guestName, guestEmail, guestPhone, createdAt)
    .run()
}