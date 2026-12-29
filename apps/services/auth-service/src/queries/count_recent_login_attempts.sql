SELECT COUNT(*)::INT AS count
FROM login_attempts
WHERE ip_address = $1
  AND created_at > NOW() - ($2 || ' minutes')::interval
