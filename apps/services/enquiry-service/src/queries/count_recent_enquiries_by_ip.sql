SELECT COUNT(*)::int AS count
FROM enquiries
WHERE ip_address = $1
  AND created_at >= NOW() - ($2 || ' minutes')::interval
