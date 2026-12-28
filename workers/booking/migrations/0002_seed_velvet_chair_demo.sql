-- Pilot tenant (generic slug for AltruDigiTech scheduler testing)

INSERT OR REPLACE INTO tenants (id, slug, display_name, owner_email, timezone, created_at)
VALUES (
  'tenant-altrudigitech-pilot',
  'altrudigitech-pilot',
  'AltruDigiTech Scheduler (pilot)',
  'altrudigitech.studio@gmail.com',
  'America/Toronto',
  '2026-01-01T00:00:00.000Z'
);

INSERT OR REPLACE INTO services (id, tenant_id, name, duration_minutes, price_label, sort_order, active)
VALUES
  ('svc-gel-manicure', 'tenant-altrudigitech-pilot', 'Gel manicure', 50, '$52', 1, 1),
  ('svc-cut-finish', 'tenant-altrudigitech-pilot', 'Cut and finish', 75, 'from $68', 2, 1),
  ('svc-brow-tint', 'tenant-altrudigitech-pilot', 'Brow shape and tint', 30, '$38', 3, 1);

-- weekday: 0=Sun … 6=Sat (America/Toronto)
INSERT OR REPLACE INTO business_hours (id, tenant_id, weekday, open_time, close_time, is_closed)
VALUES
  ('bh-vc-0', 'tenant-altrudigitech-pilot', 0, NULL, NULL, 1),
  ('bh-vc-1', 'tenant-altrudigitech-pilot', 1, NULL, NULL, 1),
  ('bh-vc-2', 'tenant-altrudigitech-pilot', 2, '10:00', '19:00', 0),
  ('bh-vc-3', 'tenant-altrudigitech-pilot', 3, '10:00', '19:00', 0),
  ('bh-vc-4', 'tenant-altrudigitech-pilot', 4, '10:00', '19:00', 0),
  ('bh-vc-5', 'tenant-altrudigitech-pilot', 5, '10:00', '19:00', 0),
  ('bh-vc-6', 'tenant-altrudigitech-pilot', 6, '09:00', '17:00', 0);