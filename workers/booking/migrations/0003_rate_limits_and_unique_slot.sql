-- Day 3: prevent double-book same start + light rate-limit buckets

CREATE UNIQUE INDEX IF NOT EXISTS idx_appointments_tenant_start_confirmed
ON appointments(tenant_id, start_at)
WHERE status = 'confirmed';

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT PRIMARY KEY NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  reset_at TEXT NOT NULL
);