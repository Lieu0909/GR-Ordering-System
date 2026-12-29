SELECT id, token_hash, actor_type, employee_pk, platform_admin_id, company_id, expires_at
FROM auth_sessions
WHERE token_hash = $1 AND expires_at > NOW()
