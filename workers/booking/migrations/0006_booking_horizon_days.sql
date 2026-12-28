-- Per-tenant guest book-ahead window (D23). Days from local "today" through max date inclusive.

ALTER TABLE tenants ADD COLUMN booking_horizon_days INTEGER NOT NULL DEFAULT 90;

UPDATE tenants SET booking_horizon_days = 90;