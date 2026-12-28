(o.pickup_at AT TIME ZONE current_setting('TimeZone'))::date <= {{to_param}}::date
