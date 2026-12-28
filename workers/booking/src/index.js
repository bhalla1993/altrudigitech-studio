/**
 * Altru Scheduler pilot Worker.
 * @see docs/products/altru-scheduler/
 */

import { handleAdminApi } from './admin.js'
import { handleAdminUi } from './admin-ui.js'
import { handleTenantApi } from './handlers.js'
import { json } from './http.js'
import { handleBookUi } from './ui.js'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname

    if (path === '/health' && request.method === 'GET') {
      return json({
        ok: true,
        service: 'altrudigitech-booking-pilot',
        slice: 'day-7',
        timezone: env.DEFAULT_TIMEZONE || 'America/Toronto',
        d1: Boolean(env.DB),
        admin_configured: Boolean(env.ADMIN_PILOT_PASSWORD),
      })
    }

    const adminApi = await handleAdminApi(request, env, path)
    if (adminApi) return adminApi

    const adminUi = handleAdminUi(request, path)
    if (adminUi) return adminUi

    const tenantResponse = await handleTenantApi(request, env, path)
    if (tenantResponse) return tenantResponse

    const bookUi = await handleBookUi(request, env, path)
    if (bookUi) return bookUi

    if (env.ASSETS) {
      const asset = await env.ASSETS.fetch(request)
      if (asset.status !== 404) return asset
    }

    return json({ error: 'Not found' }, 404)
  },
}