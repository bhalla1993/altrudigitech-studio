const SESSION_COOKIE = 'booking_admin'
const SESSION_SALT = 'altru-scheduler-admin-v1'

function parseCookies(header) {
  const out = {}
  if (!header) return out
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    out[key] = decodeURIComponent(val)
  }
  return out
}

async function hmacSha256Base64Url(secret, message) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  const bytes = new Uint8Array(sig)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function adminSecret(env) {
  const raw = env.ADMIN_PILOT_PASSWORD
  return raw ? String(raw).trim() : ''
}

export async function adminSessionToken(env) {
  const secret = adminSecret(env)
  if (!secret) return null
  return hmacSha256Base64Url(secret, SESSION_SALT)
}

export function adminConfigured(env) {
  return Boolean(adminSecret(env))
}

export async function isAdminRequest(request, env) {
  const secret = adminSecret(env)
  if (!secret) return false

  const auth = request.headers.get('Authorization')
  if (auth?.startsWith('Bearer ')) {
    const bearer = auth.slice(7).trim()
    if (bearer === secret) return true
    const expected = await adminSessionToken(env)
    if (expected && bearer === expected) return true
    return false
  }

  const expected = await adminSessionToken(env)
  if (!expected) return false
  const cookies = parseCookies(request.headers.get('Cookie'))
  return cookies[SESSION_COOKIE] === expected
}

export function sessionCookieHeader(token, request) {
  const secure = new URL(request.url).protocol === 'https:'
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=86400',
  ]
  if (secure) parts.push('Secure')
  return parts.join('; ')
}

export function clearSessionCookieHeader(request) {
  const secure = new URL(request.url).protocol === 'https:'
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0']
  if (secure) parts.push('Secure')
  return parts.join('; ')
}