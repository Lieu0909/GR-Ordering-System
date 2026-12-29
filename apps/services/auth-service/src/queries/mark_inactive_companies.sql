UPDATE companies c
SET status = 'INACTIVE',
    updated_at = NOW()
WHERE c.status = 'ACTIVE'
  AND COALESCE(
    (SELECT MAX(e.last_login_at) FROM employees e WHERE e.company_id = c.id),
    c.created_at
  ) < NOW() - INTERVAL '60 days'
RETURNING c.id, c.code, c.name, c.status
