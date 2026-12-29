SELECT id, actor, action, entity_type, entity_id, before_data, after_data,
       ip_address, user_agent, created_at
FROM audit_logs
ORDER BY created_at DESC, id DESC
LIMIT $1 OFFSET $2
