INSERT INTO auth_sessions (
  token_hash, actor_type, employee_pk, platform_admin_id, company_id, expires_at
) VALUES ($1, $2, $3, $4, $5, NOW() + ($6 || ' seconds')::interval)
RETURNING id, actor_type, employee_pk, platform_admin_id, company_id, expires_at
