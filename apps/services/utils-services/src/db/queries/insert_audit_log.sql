INSERT INTO audit_logs (
  actor, action, entity_type, entity_id,
  before_data, after_data, ip_address, user_agent
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING id, actor, action, entity_type, entity_id, created_at
