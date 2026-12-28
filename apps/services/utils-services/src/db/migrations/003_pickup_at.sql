-- Store pickup as a single UTC timestamptz. Existing DATE + TIME values are
-- interpreted in the database session timezone, then converted to UTC.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'pre_orders'
      AND column_name = 'pickup_at'
  ) THEN
    ALTER TABLE pre_orders ADD COLUMN pickup_at TIMESTAMPTZ;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'pre_orders'
      AND column_name = 'pickup_date'
  ) THEN
    UPDATE pre_orders
    SET pickup_at = ((pickup_date + pickup_time)::timestamp AT TIME ZONE current_setting('TimeZone'))
    WHERE pickup_at IS NULL;

    ALTER TABLE pre_orders DROP COLUMN pickup_date;
    ALTER TABLE pre_orders DROP COLUMN pickup_time;
  END IF;
END $$;

UPDATE pre_orders
SET pickup_at = NOW()
WHERE pickup_at IS NULL;

ALTER TABLE pre_orders
  ALTER COLUMN pickup_at SET NOT NULL;

DROP INDEX IF EXISTS pre_orders_pickup_idx;
CREATE INDEX pre_orders_pickup_idx ON pre_orders (pickup_at);
