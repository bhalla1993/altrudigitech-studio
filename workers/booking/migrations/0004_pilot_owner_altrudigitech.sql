-- Pilot testing: owner notifications → studio Gmail (same inbox as STUDIO_LEAD_EMAIL / lead form).

UPDATE tenants
SET
  display_name = 'AltruDigiTech Scheduler (pilot)',
  owner_email = 'altrudigitech.studio@gmail.com'
WHERE slug IN ('velvet-chair-demo', 'altrudigitech-pilot');