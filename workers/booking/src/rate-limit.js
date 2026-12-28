const DEFAULT_IP_MAX = 30
const DEFAULT_IP_WINDOW_SEC = 3600
const DEFAULT_EMAIL_MAX = 10
const DEFAULT_EMAIL_WINDOW_SEC = 86400

function windowResetIso(nowMs, windowSec) {
  return new Date(nowMs + windowSec * 1000).toISOString()
}

function limitsFromEnv(env) {
  const num = (key, fallback) => {
    const v = env[key]
    if (v == null || v === '') return fallback
    const n = Number(v)
    return Number.isFinite(n) && n > 0 ? n : fallback
  }
  return {
    ipMax: num('BOOKING_RATE_LIMIT_IP_MAX', DEFAULT_IP_MAX),
    ipWindowSec: num('BOOKING_RATE_LIMIT_IP_WINDOW_SEC', DEFAULT_IP_WINDOW_SEC),
    emailMax: num('BOOKING_RATE_LIMIT_EMAIL_MAX', DEFAULT_EMAIL_MAX),
    emailWindowSec: num('BOOKING_RATE_LIMIT_EMAIL_WINDOW_SEC', DEFAULT_EMAIL_WINDOW_SEC),
  }
}

async function consumeBucket(db, bucket, max, windowSec, nowMs) {
  const nowIso = new Date(nowMs).toISOString()
  const row = await db.prepare('SELECT count, reset_at FROM rate_limits WHERE bucket = ?').bind(bucket).first()

  if (!row || row.reset_at <= nowIso) {
    await db
      .prepare(
        `INSERT INTO rate_limits (bucket, count, reset_at)
         VALUES (?, 1, ?)
         ON CONFLICT(bucket) DO UPDATE SET count = 1, reset_at = excluded.reset_at`,
      )
      .bind(bucket, windowResetIso(nowMs, windowSec))
      .run()
    return { ok: true }
  }

  if (row.count >= max) {
    return { ok: false, retry_after: row.reset_at }
  }

  await db.prepare('UPDATE rate_limits SET count = count + 1 WHERE bucket = ?').bind(bucket).run()
  return { ok: true }
}

/** @returns {{ ok: true } | { ok: false, retry_after?: string }} */
export async function checkBookingRateLimits(db, env, { ip, email }, nowMs = Date.now()) {
  const { ipMax, ipWindowSec, emailMax, emailWindowSec } = limitsFromEnv(env)

  if (ip) {
    const ipResult = await consumeBucket(db, `ip:${ip}`, ipMax, ipWindowSec, nowMs)
    if (!ipResult.ok) return ipResult
  }

  const normalizedEmail = String(email || '')
    .trim()
    .toLowerCase()
  if (normalizedEmail) {
    const emailResult = await consumeBucket(db, `email:${normalizedEmail}`, emailMax, emailWindowSec, nowMs)
    if (!emailResult.ok) return emailResult
  }

  return { ok: true }
}