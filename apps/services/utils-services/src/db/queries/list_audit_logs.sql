SELECT id, actor, action, entity_type, entity_id, before_data, after_data,
       ip_address, user_agent, created_at
FROM audit_logs
WHERE company_id = $1
ORDER BY created_at DESC, id DESC
LIMIT $2 OFFSET $3
