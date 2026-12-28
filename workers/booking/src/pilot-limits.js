/** Pilot caps — booking Worker only. */
export const MAX_SERVICES_PER_TENANT = 12

/** Per-service fields (admin + book flow). */
export const SERVICE_NAME_MAX = 120
export const SERVICE_PRICE_LABEL_MAX = 40
export const SERVICE_DURATION_MIN = 15
export const SERVICE_DURATION_MAX = 480

/** Guest booking form (`POST` appointments). */
export const GUEST_NAME_MAX = 120
export const GUEST_EMAIL_MAX = 254
export const GUEST_PHONE_MAX = 40