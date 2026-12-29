(o.pickup_at AT TIME ZONE current_setting('TimeZone')) <= {{to_param}}::timestamp
