export async function verifyTurnstile(token, env, remoteip) {
  const secret = env.TURNSTILE_SECRET_KEY
  if (!secret) {
    return { ok: false, error: 'turnstile_not_configured' }
  }
  if (!token) {
    return { ok: false, error: 'missing_turnstile_token' }
  }

  const body = new URLSearchParams()
  body.set('secret', secret)
  body.set('response', token)
  if (remoteip) body.set('remoteip', remoteip)

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const data = await res.json()
  if (!data.success) {
    return { ok: false, error: 'turnstile_failed', detail: data['error-codes'] }
  }
  return { ok: true }
}

export function devTurnstileSkipped(env) {
  return env.ALLOW_BOOKING_DEV_SKIP_TURNSTILE === 'true' || env.ALLOW_BOOKING_DEV_SKIP_TURNSTILE === '1'
}

/** Production always verifies when secret is set; local dev can POST without Turnstile. */
export function shouldVerifyTurnstile(request, env) {
  if (devTurnstileSkipped(env)) return false
  if (env.TURNSTILE_SECRET_KEY) return true
  try {
    const host = new URL(request.url).hostname
    if (host === '127.0.0.1' || host === 'localhost') return false
  } catch {
    /* require verify below */
  }
  return true
}