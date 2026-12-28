-- Generic pilot slug (no longer tied to salon-studio-demo tenant name).

UPDATE tenants
SET slug = 'altrudigitech-pilot'
WHERE slug = 'velvet-chair-demo';